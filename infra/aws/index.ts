import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();
const region = new pulumi.Config("aws").require("region");
const imageTag = config.get("imageTag") ?? "bootstrap";
const deployServices = config.getBoolean("deployServices") ?? false;

const vpc = aws.ec2.getVpcOutput({ default: true });
const subnets = aws.ec2
  .getSubnetsOutput({
    filters: [
      { name: "vpc-id", values: [vpc.id] },
      { name: "default-for-az", values: ["true"] },
    ],
  })
  .apply(({ ids }) => ids);

const frontendRepository = new aws.ecr.Repository("frontend-repository", {
  name: "science-tracker-frontend",
});

const backendRepository = new aws.ecr.Repository("backend-repository", {
  name: "science-tracker-backend",
});

let applicationUrl: pulumi.Output<string> | undefined;
let frontendServiceName: pulumi.Output<string> | undefined;
let backendServiceName: pulumi.Output<string> | undefined;

if (deployServices) {
  const cluster = new aws.ecs.Cluster("science-tracker-cluster", {
    name: "science-tracker",
  });

  const executionRole = new aws.iam.Role("ecs-execution-role", {
    assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
      Service: "ecs-tasks.amazonaws.com",
    }),
  });

  const executionPolicy = new aws.iam.RolePolicyAttachment("ecs-execution-policy", {
    role: executionRole.name,
    policyArn: "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy",
  });

  const albSecurityGroup = new aws.ec2.SecurityGroup("alb-security-group", {
    vpcId: vpc.id,
    ingress: [
      {
        protocol: "tcp",
        fromPort: 80,
        toPort: 80,
        cidrBlocks: ["0.0.0.0/0"],
      },
    ],
    egress: [
      {
        protocol: "-1",
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ["0.0.0.0/0"],
      },
    ],
  });

  const taskSecurityGroup = new aws.ec2.SecurityGroup("task-security-group", {
    vpcId: vpc.id,
    ingress: [
      {
        protocol: "tcp",
        fromPort: 8080,
        toPort: 8080,
        securityGroups: [albSecurityGroup.id],
      },
      {
        protocol: "tcp",
        fromPort: 3000,
        toPort: 3000,
        securityGroups: [albSecurityGroup.id],
      },
    ],
    egress: [
      {
        protocol: "-1",
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ["0.0.0.0/0"],
      },
    ],
  });

  const loadBalancer = new aws.lb.LoadBalancer("application-load-balancer", {
    name: "science-tracker",
    internal: false,
    loadBalancerType: "application",
    securityGroups: [albSecurityGroup.id],
    subnets,
  });

  const frontendTarget = new aws.lb.TargetGroup("frontend-target", {
    port: 8080,
    protocol: "HTTP",
    targetType: "ip",
    vpcId: vpc.id,
    healthCheck: { path: "/healthz" },
  });

  const backendTarget = new aws.lb.TargetGroup("backend-target", {
    port: 3000,
    protocol: "HTTP",
    targetType: "ip",
    vpcId: vpc.id,
    healthCheck: { path: "/healthz" },
  });

  const listener = new aws.lb.Listener("http-listener", {
    loadBalancerArn: loadBalancer.arn,
    port: 80,
    protocol: "HTTP",
    defaultActions: [{ type: "forward", targetGroupArn: frontendTarget.arn }],
  });

  const apiRule = new aws.lb.ListenerRule("api-rule", {
    listenerArn: listener.arn,
    priority: 10,
    conditions: [{ pathPattern: { values: ["/api", "/api/*"] } }],
    actions: [{ type: "forward", targetGroupArn: backendTarget.arn }],
  });

  const logs = new aws.cloudwatch.LogGroup("application-logs", {
    name: "/ecs/science-tracker",
    retentionInDays: 7,
  });

  function createTask(name: "frontend" | "backend", port: number, repository: aws.ecr.Repository) {
    return new aws.ecs.TaskDefinition(
      `${name}-task`,
      {
        family: `science-tracker-${name}`,
        requiresCompatibilities: ["FARGATE"],
        networkMode: "awsvpc",
        cpu: "256",
        memory: "512",
        executionRoleArn: executionRole.arn,
        containerDefinitions: pulumi
          .all([repository.repositoryUrl, logs.name])
          .apply(([repositoryUrl, logGroup]) =>
            JSON.stringify([
              {
                name,
                image: `${repositoryUrl}:${imageTag}`,
                essential: true,
                portMappings: [{ containerPort: port, protocol: "tcp" }],
                ...(name === "backend" ? { environment: [{ name: "PORT", value: "3000" }] } : {}),
                logConfiguration: {
                  logDriver: "awslogs",
                  options: {
                    "awslogs-group": logGroup,
                    "awslogs-region": region,
                    "awslogs-stream-prefix": name,
                  },
                },
              },
            ]),
          ),
      },
      { dependsOn: [executionPolicy] },
    );
  }

  function createService(
    name: "frontend" | "backend",
    task: aws.ecs.TaskDefinition,
    target: aws.lb.TargetGroup,
    port: number,
    listenerDependency: pulumi.Resource,
  ) {
    const options: pulumi.CustomResourceOptions = {
      dependsOn: [listenerDependency],
    };

    if (name === "backend") {
      options.ignoreChanges = ["desiredCount"];
    }

    return new aws.ecs.Service(
      `${name}-service`,
      {
        name: `science-tracker-${name}`,
        cluster: cluster.arn,
        taskDefinition: task.arn,
        launchType: "FARGATE",
        desiredCount: 1,
        networkConfiguration: {
          subnets,
          securityGroups: [taskSecurityGroup.id],
          assignPublicIp: true,
        },
        loadBalancers: [
          {
            targetGroupArn: target.arn,
            containerName: name,
            containerPort: port,
          },
        ],
      },
      options,
    );
  }

  const frontendTask = createTask("frontend", 8080, frontendRepository);
  const backendTask = createTask("backend", 3000, backendRepository);

  const frontendService = createService("frontend", frontendTask, frontendTarget, 8080, listener);
  const backendService = createService("backend", backendTask, backendTarget, 3000, apiRule);

  const backendScalingTarget = new aws.appautoscaling.Target("backend-scaling-target", {
    maxCapacity: 2,
    minCapacity: 1,
    resourceId: pulumi.interpolate`service/${cluster.name}/${backendService.name}`,
    scalableDimension: "ecs:service:DesiredCount",
    serviceNamespace: "ecs",
  });

  new aws.appautoscaling.Policy(
    "backend-scaling-policy",
    {
      policyType: "TargetTrackingScaling",
      resourceId: backendScalingTarget.resourceId,
      scalableDimension: backendScalingTarget.scalableDimension,
      serviceNamespace: backendScalingTarget.serviceNamespace,
      targetTrackingScalingPolicyConfiguration: {
        targetValue: 50,
        predefinedMetricSpecification: {
          predefinedMetricType: "ECSServiceAverageCPUUtilization",
        },
      },
    },
    { dependsOn: [backendScalingTarget] },
  );

  applicationUrl = pulumi.interpolate`http://${loadBalancer.dnsName}`;
  frontendServiceName = frontendService.name;
  backendServiceName = backendService.name;
}

export const frontendRepositoryUrl = frontendRepository.repositoryUrl;
export const backendRepositoryUrl = backendRepository.repositoryUrl;
export const loadBalancerUrl = applicationUrl;
export { frontendServiceName, backendServiceName };

import * as pulumi from "@pulumi/pulumi";
import { beforeAll, describe, expect, it } from "vitest";

const registrations: pulumi.runtime.MockResourceArgs[] = [];
let scalingPolicyRegistration!: Promise<pulumi.runtime.MockResourceArgs>;

function getResource(name: string): pulumi.runtime.MockResourceArgs {
  const resource = registrations.find((registration) => registration.name === name);

  if (!resource) {
    throw new Error(`Pulumi resource "${name}" was not registered.`);
  }

  return resource;
}

beforeAll(async () => {
  let resolveScalingPolicy!: (args: pulumi.runtime.MockResourceArgs) => void;

  scalingPolicyRegistration = new Promise((resolve) => {
    resolveScalingPolicy = resolve;
  });

  await pulumi.runtime.setMocks(
    {
      newResource(args) {
        registrations.push(args);

        if (args.name === "backend-scaling-policy") {
          resolveScalingPolicy(args);
        }

        return {
          id: `${args.name}-id`,
          state: {
            ...args.inputs,
            name: args.inputs.name ?? args.name,
          },
        };
      },
      call(args) {
        if (args.token === "aws:ec2/getVpc:getVpc") {
          return { ...args.inputs, id: "vpc-default" };
        }

        if (args.token === "aws:ec2/getSubnets:getSubnets") {
          return { ...args.inputs, ids: ["subnet-b", "subnet-a"] };
        }

        return args.inputs;
      },
    },
    "science-tracker-aws",
    "test",
    true,
  );

  pulumi.runtime.setAllConfig({
    "aws:region": "eu-north-1",
    "science-tracker-aws:deployServices": "true",
    "science-tracker-aws:imageTag": "test-sha",
  });

  await import("../index.js");
  await scalingPolicyRegistration;
});

describe("AWS ECS deployment", () => {
  it("creates ECR repositories for both images", () => {
    expect(getResource("frontend-repository").inputs.name).toBe("science-tracker-frontend");
    expect(getResource("backend-repository").inputs.name).toBe("science-tracker-backend");
  });

  it("routes API requests to the backend and other requests to the frontend", () => {
    expect(getResource("http-listener").inputs.defaultActions).toEqual([
      expect.objectContaining({
        type: "forward",
        targetGroupArn: expect.anything(),
      }),
    ]);

    expect(getResource("api-rule").inputs.conditions).toEqual([
      expect.objectContaining({
        pathPattern: { values: ["/api", "/api/*"] },
      }),
    ]);
  });

  it("runs one Fargate task for each service", () => {
    for (const serviceName of ["frontend-service", "backend-service"]) {
      expect(getResource(serviceName).inputs).toMatchObject({
        launchType: "FARGATE",
        desiredCount: 1,
        networkConfiguration: { assignPublicIp: true },
      });
    }
  });

  it("scales the backend between one and two tasks", () => {
    expect(getResource("backend-scaling-target").inputs).toMatchObject({
      minCapacity: 1,
      maxCapacity: 2,
      serviceNamespace: "ecs",
      scalableDimension: "ecs:service:DesiredCount",
    });

    expect(getResource("backend-scaling-policy").inputs).toMatchObject({
      policyType: "TargetTrackingScaling",
      targetTrackingScalingPolicyConfiguration: {
        targetValue: 50,
        predefinedMetricSpecification: {
          predefinedMetricType: "ECSServiceAverageCPUUtilization",
        },
      },
    });
  });
});

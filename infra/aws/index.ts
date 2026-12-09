import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();

const instanceType = config.get("instanceType") ?? "t3.small";
const projectTags = {
  Project: "science-innovation-tracker",
  ManagedBy: "Pulumi",
};

const defaultVpc = aws.ec2.getVpcOutput({ default: true });

const defaultSubnetIds = aws.ec2
  .getSubnetsOutput({
    filters: [
      { name: "vpc-id", values: [defaultVpc.id] },
      { name: "default-for-az", values: ["true"] },
    ],
  })
  .apply(({ ids }) => {
    if (ids.length === 0) {
      throw new Error("No default subnet found in the default VPC.");
    }

    return [...ids].sort();
  });

const instanceRole = new aws.iam.Role("science-tracker-instance-role", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
    Service: "ec2.amazonaws.com",
  }),
  tags: projectTags,
});

new aws.iam.RolePolicyAttachment("science-tracker-ssm-policy", {
  role: instanceRole.name,
  policyArn: "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore",
});

const instanceProfile = new aws.iam.InstanceProfile("science-tracker-instance-profile", {
  role: instanceRole.name,
  tags: projectTags,
});

const securityGroup = new aws.ec2.SecurityGroup("science-tracker-instance-security-group", {
  description: "Allow public HTTP traffic to the demo application",
  vpcId: defaultVpc.id,
  ingress: [
    {
      description: "HTTP application traffic",
      protocol: "tcp",
      fromPort: 80,
      toPort: 80,
      cidrBlocks: ["0.0.0.0/0"],
    },
  ],
  egress: [
    {
      description: "Allow outbound traffic for SSM and K3s",
      protocol: "-1",
      fromPort: 0,
      toPort: 0,
      cidrBlocks: ["0.0.0.0/0"],
    },
  ],
  tags: {
    ...projectTags,
    Name: "science-tracker-instance-security-group",
  },
});

const instance = new aws.ec2.Instance(
  "science-tracker-k3s-instance",
  {
    ami: "resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64",
    instanceType,
    subnetId: defaultSubnetIds.apply((ids) => ids[0]),
    associatePublicIpAddress: true,
    vpcSecurityGroupIds: [securityGroup.id],
    iamInstanceProfile: instanceProfile.name,
    userData: [
      "#!/bin/bash",
      "set -euxo pipefail",
      "dnf install -y curl",
      "curl -sfL https://get.k3s.io | INSTALL_K3S_CHANNEL=stable sh -",
      "",
    ].join("\n"),
    metadataOptions: {
      httpTokens: "required",
    },
    tags: {
      ...projectTags,
      Name: "science-tracker-k3s-instance",
    },
  },
  {
    dependsOn: [instanceProfile],
  },
);

export const instanceId = instance.id;
export const publicIp = instance.publicIp;

import * as pulumi from "@pulumi/pulumi";
import { beforeAll, describe, expect, it } from "vitest";

const registrations: pulumi.runtime.MockResourceArgs[] = [];
let instanceRegistration!: Promise<pulumi.runtime.MockResourceArgs>;

function getResource(name: string): pulumi.runtime.MockResourceArgs {
  const resource = registrations.find((registration) => registration.name === name);

  if (!resource) {
    throw new Error(`Pulumi resource "${name}" was not registered.`);
  }

  return resource;
}

beforeAll(async () => {
  let resolveInstanceRegistration!: (args: pulumi.runtime.MockResourceArgs) => void;

  instanceRegistration = new Promise((resolve) => {
    resolveInstanceRegistration = resolve;
  });

  await pulumi.runtime.setMocks(
    {
      newResource(args) {
        registrations.push(args);

        if (args.name === "science-tracker-k3s-instance") {
          resolveInstanceRegistration(args);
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
    "science-tracker-aws:instanceType": "t3.small",
  });

  await import("../index.js");
  await instanceRegistration;
});

describe("AWS single-node K3s instance", () => {
  it("uses a default subnet and installs K3s on one EC2 instance", async () => {
    const instance = await instanceRegistration;

    expect(instance.type).toBe("aws:ec2/instance:Instance");
    expect(instance.inputs).toMatchObject({
      ami: "resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64",
      instanceType: "t3.small",
      subnetId: "subnet-a",
      associatePublicIpAddress: true,
      metadataOptions: { httpTokens: "required" },
      userData: expect.stringContaining(
        "curl -sfL https://get.k3s.io | INSTALL_K3S_CHANNEL=stable sh -",
      ),
    });
  });

  it("allows HTTP but not public SSH ingress", () => {
    const securityGroup = getResource("science-tracker-instance-security-group");

    expect(securityGroup.inputs.ingress).toEqual([
      expect.objectContaining({
        protocol: "tcp",
        fromPort: 80,
        toPort: 80,
        cidrBlocks: ["0.0.0.0/0"],
      }),
    ]);
  });

  it("attaches the Systems Manager access policy to the instance role", () => {
    const attachment = getResource("science-tracker-ssm-policy");

    expect(attachment.inputs).toMatchObject({
      policyArn: "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore",
    });
  });
});

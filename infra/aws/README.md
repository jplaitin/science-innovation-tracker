# AWS infrastructure

The target is a short-lived demo on one EC2 instance running single-node K3s in `eu-north-1`
(Europe/Stockholm). It runs two frontend pods and one backend pod. No project infrastructure has
been deployed to AWS.

## Design

- Use the existing default VPC and one of its public subnets.
- K3s runs on the EC2 instance and provides the Traefik Ingress controller.
- Traefik routes `/` to the frontend and `/api` to the backend.
- The security group allows public HTTP on port 80. Systems Manager is used for administration; SSH
  is not opened.
- GitHub Actions builds both container images on pull requests and publishes SHA-tagged images to
  GHCR on `main`, after checks pass.
- AWS deployment remains manual; CI does not provision AWS resources.

Both pods share one EC2 instance. This demonstrates pod replicas, not multi-machine scaling or high
availability.

## Status

- The AWS Pulumi program describes one EC2 instance, its security group and Systems Manager role,
  and K3s installation.
- Read-only AWS checks confirmed the default VPC has three public default subnets and a route to an
  Internet Gateway.
- The AWS TypeScript build and three Pulumi mock tests passed. No AWS resources were created by
  these checks.
- The Kubernetes program defaults to two frontend replicas, one backend replica, and Traefik. The
  local Kind stack overrides this to one replica each and NGINX.
- The Kubernetes TypeScript check passed. The local Pulumi preview showed seven resources to create;
  it was not applied.
- The CI workflow is configured to build and publish GHCR images, but it has not yet been validated
  by a GitHub Actions run. The workflow has not yet published these images. After first publication,
  make the packages public so EC2 can pull them.

## Cost and safety

The USD 10 AWS Budget is an alert threshold, not a spending limit. Credits and alerts cannot
guarantee charges stay below USD 10. The EC2 instance, disk, public IPv4 address, and data transfer
can incur costs. Start the demo only for the planned short run and remove its resources afterwards.

The earlier EKS, ALB, and NAT estimates do not apply. An exact cost estimate for this design has not
been verified.

Do not deploy until the Pulumi preview has been reviewed and deployment explicitly approved. Keep
credentials, kubeconfig files, and other secrets out of the repository.

## Remaining work

1. Validate the GitHub Actions workflow and publish the images; set their GHCR visibility to public.
2. Configure the AWS Kubernetes stack to use the published SHA-tagged images, then review the AWS
   Pulumi preview.
3. Deploy only after explicit approval; verify the app and pod counts, then remove the resources and
   check for anything left behind.

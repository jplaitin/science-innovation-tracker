# AWS deployment with ECS Fargate

This guide deploys the Science & Innovation Tracker to AWS. The application runs on AWS Fargate, so
it does not depend on your computer or a server you maintain. Your computer is only needed when you
choose to manage the infrastructure with Pulumi.

## Architecture

- **Amazon ECR** stores separate frontend and backend container images.
- **Amazon ECS on Fargate** runs the frontend and backend services without EC2 hosts.
- **An Application Load Balancer (ALB)** sends `/` to the frontend and `/api` requests to the
  backend.
- The frontend service runs one task. The backend starts at one task and can scale to two based on
  CPU utilization.
- **CloudWatch Logs** receives container logs in `/ecs/science-tracker`.
- **Pulumi** manages AWS resources. GitHub Actions builds images and publishes them to ECR after
  changes are merged to `main`; Pulumi deployment remains a separate, manually reviewed step.

The current ALB serves HTTP, not HTTPS. The backend retrieves news from Algolia and does not persist
application data.

## Prerequisites

- An AWS account in `eu-north-1` (Europe/Stockholm).
- AWS credentials with permission to manage the resources in this guide. Use your organization's
  approved login method; do not commit AWS credentials.
- Node.js 24, npm, and the Pulumi CLI.
- A Pulumi Cloud account for storing the stack state.
- A default VPC with default subnets in the selected region. The Pulumi program uses the default VPC
  and its default subnets.
- GitHub repository admin access to configure Actions variables and review workflow runs.

AWS resources such as Fargate tasks, the ALB, public IPv4 addresses, ECR storage, and CloudWatch
logs can incur charges. A budget alert is not a spending limit.

## 1. Configure Pulumi and create the ECR repositories

Use Pulumi Cloud for stack state. Log in and select the `dev` stack, or initialize it if this is a
genuinely new installation:

```powershell
cd infra/aws
npm ci
npm run check
pulumi login

# For a stack that already exists:
pulumi stack select dev

# Only for a new stack that does not exist yet:
# pulumi stack init dev

pulumi config set aws:region eu-north-1
```

For the first deployment only, create the ECR repositories without starting services. The program
defaults to `deployServices=false`; set it explicitly so the intent is clear:

```powershell
pulumi config set deployServices false
pulumi config set imageTag bootstrap
pulumi preview
pulumi up
```

Review the preview before approving `pulumi up`. This step creates the two ECR repositories. **Do
not set `deployServices=false` on an existing live stack**: changing that setting can remove
application resources.

If the ECR repositories already exist, skip this bootstrap step.

## 2. Configure GitHub Actions access to AWS

GitHub Actions uses OpenID Connect (OIDC) to assume an AWS role. This avoids storing long-lived AWS
access keys in GitHub.

### Add the GitHub OIDC provider

In the AWS Console, open **IAM → Identity providers**. If the provider does not already exist, add
an OpenID Connect provider with:

- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

### Create the GitHub Actions role

Create an IAM role for web identity using that provider. Restrict its trust policy to this
repository's `main` branch. Do not allow arbitrary repositories or branches.

This repository's GitHub OIDC subject includes immutable organization and repository IDs. Use the
exact `sub` value observed for this repository rather than assuming the usual `repo:OWNER/REPO:...`
format. If needed, inspect the denied role-assumption event in CloudTrail to find the subject GitHub
used. The trust policy must also allow `sts:TagSession`, which the credentials action uses.

Trust policy structure (replace both placeholders with your AWS account ID and the exact subject for
this repository):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": ["sts:AssumeRoleWithWebIdentity", "sts:TagSession"],
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "<EXACT_MAIN_BRANCH_SUBJECT>"
        }
      }
    }
  ]
}
```

Attach a permissions policy that allows ECR login and pushing images to these two repositories.
Replace `<ACCOUNT_ID>` before saving the policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:BatchCheckLayerAvailability",
        "ecr:BatchGetImage",
        "ecr:CompleteLayerUpload",
        "ecr:InitiateLayerUpload",
        "ecr:PutImage",
        "ecr:UploadLayerPart"
      ],
      "Resource": "arn:aws:ecr:eu-north-1:<ACCOUNT_ID>:repository/science-tracker-*"
    }
  ]
}
```

`ecr:BatchGetImage` is needed in addition to the usual image-push actions. Without it, the workflow
may fail while checking an image manifest.

In **GitHub → Settings → Secrets and variables → Actions → Variables**, add:

- `AWS_ROLE_ARN`: the ARN of the role you created.
- `AWS_REGION`: `eu-north-1`.

Do not add AWS access keys. The workflow requests an OIDC token and assumes the role.

## 3. Publish images to ECR

The workflow in `.github/workflows/ci.yml` builds both images for pull requests. It publishes them
to ECR only after a push to `main`, and only after the verification and image-build jobs succeed.

Merge the application change to `main`, then check the GitHub Actions run. It should publish both
images with the tag:

```text
sha-<full-commit-sha>
```

The frontend and backend can use the same tag because they are in separate ECR repositories:

- `science-tracker-frontend`
- `science-tracker-backend`

Use the exact tag produced by the successful workflow. Do not include angle brackets or other
placeholder text in the tag.

## 4. Deploy the ECS services with Pulumi

After both images are in ECR, select the existing stack and set its image tag and service setting:

```powershell
cd infra/aws
pulumi stack select dev
pulumi config set imageTag sha-REPLACE_WITH_FULL_COMMIT_SHA
pulumi config set deployServices true
pulumi preview
```

Replace `sha-REPLACE_WITH_FULL_COMMIT_SHA` with the exact tag from the successful workflow run.
Review the preview to confirm it uses the intended ECR images and AWS resources. Then apply it:

```powershell
pulumi up
```

Pulumi creates or updates the ECS cluster, task definitions, Fargate services, target groups, ALB,
logging, and backend autoscaling. Review every preview before approving an update. Pulumi is not run
automatically by the image-publishing workflow.

For later application changes, merge to `main`, wait for the workflow to publish the new SHA-tagged
images, update `imageTag`, then preview and apply the Pulumi update.

## 5. Verify the deployment

In the AWS Console, open **ECS → Clusters → science-tracker**. Confirm that:

- `science-tracker-frontend` has one running task.
- `science-tracker-backend` has at least one running task.
- The services report a completed deployment.
- The ALB target groups show healthy targets.

The backend autoscaling target is configured for one to two tasks, based on average CPU utilization.
The frontend remains at one task.

Get the URL from Pulumi:

```powershell
pulumi stack output loadBalancerUrl
```

Open the URL in a browser. You can also check the frontend and API from PowerShell:

```powershell
$baseUrl = (pulumi stack output loadBalancerUrl).Trim()
Invoke-WebRequest "$baseUrl/"
Invoke-RestMethod "$baseUrl/api/news"
```

For container logs, open CloudWatch Logs and inspect the `/ecs/science-tracker` log group. ECS
service events and stopped-task details are also useful when a task does not start.

## Deployment fixes and troubleshooting

- **Invalid image name or `Container.image contains invalid characters`:** check the Pulumi
  `imageTag`. It must be the exact `sha-...` tag from ECR, not a literal placeholder.
- **Frontend exits with `host not found in upstream "backend"`:** Nginx must not resolve the Compose
  service name while starting. The frontend Nginx configuration uses a Docker DNS resolver
  (`127.0.0.11`) and variable-based `proxy_pass` so name resolution is deferred until a request. In
  ECS, the ALB routes `/api` directly to the backend.
- **ALB name exceeds AWS's limit:** the Pulumi program sets the ALB name to `science-tracker`,
  avoiding an overlong generated name.
- **Tasks are pending or stop:** inspect ECS service events, the stopped-task reason, and the
  container's CloudWatch logs. Confirm that the image tag exists in ECR and that the task execution
  role can pull images and write logs.
- **Tasks run but the site is unavailable:** check ALB target health, security groups, and the
  service deployment status. The ALB accepts public HTTP on port 80.

## Costs and teardown

This setup has AWS resources that can continue to incur charges while deployed, especially the ALB
and Fargate tasks. Stop or remove resources when they are no longer needed, and review the AWS
Console after teardown.

To remove Pulumi-managed resources, first review the stack and the planned destruction. ECR
repositories containing images may need those images deleted before AWS allows the repositories to
be removed:

```powershell
cd infra/aws
pulumi stack select dev
pulumi preview --destroy
pulumi destroy
```

Do not run teardown commands unless you intend to remove the deployment.

# AWS Account Setup

This document records the AWS account security, billing safeguards, IAM identity, and local AWS CLI
profile for the Science Innovation Tracker project.

Account-side settings below are based on the account owner's report; they have not been
independently queried from AWS.

## Account and region

- AWS account: Created and activated using the Free account signup option.
- Region: `eu-north-1` (Europe/Stockholm).
- AWS CLI profile: `science-innovation-tracker`.

Free-plan eligibility, service availability, promotional credits, and terms can change. Do not treat
credits or the account plan as a spending cap. Check AWS's current
[Free Tier information](https://aws.amazon.com/free/) before using services.

## Root account security

- Root-user MFA is enabled using Microsoft Authenticator on Android.
- Use the root user only for account-level tasks that require it.
- Do not use root credentials for the AWS CLI, Pulumi, or GitHub Actions.
- Keep MFA recovery information outside this repository. Maintain a recovery method before replacing
  the authenticator device.

See AWS guidance on
[protecting the root user](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html).

## Billing budget

An AWS monthly recurring Cost Budget is reported as configured:

| Setting          | Value                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Name             | `science-innovation-tracker-EKS-Budget`                               |
| Start month      | December 2026                                                         |
| Amount           | USD 10                                                                |
| Scope            | All AWS services                                                      |
| Cost aggregation | Unblended costs                                                       |
| Notifications    | Actual costs at 50% (USD 5), 80% (USD 8), and 100% (USD 10), by email |
| Budget actions   | None                                                                  |

Budget alerts notify; they do not automatically stop resources or prevent further charges. AWS says
budget data and notifications can be delayed, so costs may exceed a threshold before an alert
arrives. See
[Managing costs with AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html).

## IAM identity for local CLI use

The following existing IAM setup is reported:

- IAM user: `science-innovation-tracker-aws`
- Console access: Disabled
- IAM group: `science-innovation-tracker-admin-temporary`
- Attached policy: AWS-managed `AdministratorAccess`
- The IAM user belongs to that group.
- An access key exists for local CLI use.

`AdministratorAccess` is broad and is temporary, not a recommended least-privilege end state. Do not
create another IAM user or group for this setup. Do not share, print, or commit access keys. AWS
recommends temporary credentials over long-lived access keys where supported; review a migration to
a temporary-credential method before continued or production use.

See
[IAM security best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html).

## Local AWS CLI profile

The Windows AWS CLI v2 installation and named profile are reported as configured:

| Setting     | Value                        |
| ----------- | ---------------------------- |
| CLI version | `aws-cli/2.43.4`             |
| Profile     | `science-innovation-tracker` |
| Region      | `eu-north-1`                 |
| Output      | `json`                       |

AWS CLI profile and credential files are stored under the Windows user profile, normally:

- `%USERPROFILE%\.aws\config`
- `%USERPROFILE%\.aws\credentials`

These files may contain credentials. Do not copy them into the repository, share their contents, or
include their output in screenshots or logs.

The following non-provisioning checks can verify the local CLI configuration:

```powershell
aws --version
aws configure list-profiles
aws configure get region --profile science-innovation-tracker
aws sts get-caller-identity --profile science-innovation-tracker
```

The identity check should show the expected IAM user ARN ending in
`user/science-innovation-tracker-aws`. Do not publish the command output: it includes account and
identity details. Do not rerun `aws configure` if the existing profile is already working.

## Setup status

The following status reflects the account owner's report and local verification described above:

| Item                                            | Reported status       |
| ----------------------------------------------- | --------------------- |
| AWS account and Free account signup             | Created and activated |
| Region                                          | `eu-north-1`          |
| Root MFA                                        | Enabled               |
| Monthly cost budget and email alerts            | Configured            |
| IAM user, temporary admin group, and access key | Created               |
| AWS CLI v2 and named profile                    | Configured            |
| `aws sts get-caller-identity`                   | Successfully verified |

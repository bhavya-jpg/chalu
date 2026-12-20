# AWS access for the Chalu release

The team deployer uses the existing IAM Identity Center permission set in Mumbai. No long-lived access keys, administrator policy, user creation or billing access is needed. The project uses Amazon API Gateway HTTP API, AWS Lambda, CloudWatch Logs and Amplify Hosting. The selected Sarvam integration requires no AWS speech permissions.

## Direct upload path

The deployer can send three small ZIP packages directly to Lambda and a static ZIP to Amplify. This avoids the need for S3 bucket or CloudFormation stack administration. Scope access to this team's project and remove the deployment grant after review.

| Resource | Required operations |
|---|---|
| Amplify Hosting app chalu-winter and main branch | amplify:CreateApp, GetApp, CreateBranch, GetBranch, CreateDeployment, StartDeployment, GetJob. Add ListApps for discovery and TagResource only if tagging. |
| API Gateway v2 Mumbai HTTP API | apigateway:POST on /apis and the project's routes, integrations and stages. apigateway:GET and apigateway:PATCH for this API and children. |
| Lambda chalu-winter-evaluate, chalu-winter-recognize, chalu-winter-speak | lambda:CreateFunction, GetFunctionConfiguration, UpdateFunctionCode, UpdateFunctionConfiguration, AddPermission, GetPolicy and InvokeFunction. Restrict invocations by API Gateway to the project's exact source ARN, route and method. |
| Three log groups under /aws/lambda/chalu-winter- | logs:CreateLogGroup and logs:PutRetentionPolicy for three-day retention. |
| Three same-named, dedicated Lambda roles | Prefer team admin-created roles trusted by lambda.amazonaws.com. Limit each role to logs:CreateLogStream and logs:PutLogEvents on its own group. Allow the deployer iam:GetRole and iam:PassRole limited to these roles with iam:PassedToService = lambda.amazonaws.com. If delegate creation is required, allow only scoped iam:CreateRole and iam:PutRolePolicy with a team-controlled permissions boundary. |

Do not add CloudFormation or S3 write grants just to use the direct path. If using SAM deployment instead, the team needs scoped stack, change set and private artifact bucket permissions plus permissions for the resources in template.yaml. Template validation alone does not create a stack. Resource-level scoping on create calls varies by service. Have the account owner review policies.

## Status

On 20 December the team granted the direct path permissions. The original SSO session worked without another sign-in. The direct ZIP release succeeded in Mumbai with no CloudFormation stack or team-managed artifact bucket. The release also used amplify:ListJobs and amplify:StopJob to clear unfinished upload jobs, logs:DescribeLogGroups to confirm retention and logs:FilterLogEvents to verify successful request IDs. No additional access is needed for the live review. Remove temporary deployment access after review according to team policy.

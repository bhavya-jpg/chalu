# Chalu release runbook

## Current release

[Production site](https://main.d1manq7sst6xy7.amplifyapp.com) · [Health endpoint](https://9o4drf2ay3.execute-api.ap-south-1.amazonaws.com/api/health) · ap-south-1

The team deployed **chalu-winter** directly, via Amplify manual job 3 and Lambda ZIPs. The API uses the default stage. SSO access was sufficient after the team updated permissions. The direct deployment has no CloudFormation stack or team artifact bucket. See [permissions](AWS_ACCESS.md) and [production evidence](TEST_RESULTS.md). Do not run a second deployment from SAM over these resources.

For updates, select the existing app, main branch, HTTP API and three chalu-winter functions. Preserve their identities, IAM roles, environment settings, CORS and throttles. Back up the previous build artifacts before updating code. Keep speech behind the temporary code. Set these public variables for the build and tests.

```sh
export API_ID=9o4drf2ay3
export AMPLIFY_ORIGIN=https://main.d1manq7sst6xy7.amplifyapp.com
```

The following instructions also cover first-time provisioning in an authorized account. Skip all creation steps when updating the existing deployment.

## Preflight

Use a temporary AWS profile and confirm that the intended account is active locally. Renew SSO only if the session expired. Never send a password, session token or secret in chat.

```sh
export AWS_PROFILE=chalu AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1
aws sts get-caller-identity --query 'length(Account)' --output text
aws lambda get-account-settings --query 'AccountLimit.[ConcurrentExecutions,UnreservedConcurrentExecutions]'
npm ci
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
sam validate --lint
sam build
node --env-file-if-exists=.env scripts/package-release.mjs
```

The three deployable Lambda ZIPs are in ignored `captures/release/zip`. The offline `web-local.zip` targets /api and cannot communicate with an independent HTTP API on Amplify. The final frontend build needs the deployed API base.

## Backend and hosting

1. Create the team’s chalu-winter static Amplify app with main branch in Mumbai or select the team-provided project. Record its exact HTTPS origin without a trailing slash. Use [manual deployment](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html) for an unpublished repository.
2. **Direct route** with the project permissions in AWS_ACCESS.md. Create three dedicated roles and three log groups with three-day retention. Upload evaluate.zip, recognize.zip and speak.zip to their corresponding chalu-winter functions. Each ZIP has index.js at the root. Use nodejs22.x arm64, index.handler, no reserved or provisioned concurrency, 256 MB and 5 seconds for evaluate, 512 MB and 20 seconds for speech. The Sarvam path needs only its own log stream permissions and outbound HTTPS.
3. Set VOICE_PROVIDER=sarvam and VOICE_ENABLED=false on all three initially. Create the team's HTTP API with the auto-deploy default stage. Use payload format 2.0 Lambda proxy integrations. Route GET /api/health and POST /api/evaluate to evaluate, POST /api/recognize to recognize and POST /api/speak to speak. Grant apigateway.amazonaws.com InvokeFunction only from the exact API, stage, method and route for each function. Restrict CORS to the recorded Amplify origin. Allow GET, POST and OPTIONS, Content-Type, X-Demo-Code and X-Voice-Provider. Expose X-Request-Id. Match template.yaml route settings.
4. **SAM alternative** when stack and private artifact bucket permissions are available. In place of steps 2–3, use `sam deploy --guided --region ap-south-1` with the exact FrontendOrigin, voice disabled and no secrets. Inspect the change set and named resources. Do not save secrets in SAM configuration. Keep ApiBase ending in /api once.
5. For either path, build with the real public API URL. Only this URL goes into the frontend. Upload the contents of amplify.zip with index.html at the root and verify the deployment job succeeded. The Git-based alternative uses amplify.yml, the repository root and the same public build variable.

```sh
export VITE_API_BASE="https://${API_ID}.execute-api.ap-south-1.amazonaws.com/api"
npm run build -w web
node --env-file-if-exists=.env scripts/package-release.mjs
API_BASE="$VITE_API_BASE" npm run smoke:api
TEST_ORIGIN="$AMPLIFY_ORIGIN" npm run test:e2e
```

## Voice activation and security

- Use the approved private deployment workflow for SARVAM_API_KEY and a random, temporary DEMO_CODE of 16–80 URL-safe characters. Only the recognition and speech Lambdas receive these two values. Set SARVAM_SPEAKER=simran_hi_conversation on speak. The evaluator receives SARVAM_CONFIGURED=true and DEMO_CONFIGURED=true only. Set VOICE_ENABLED=true on speech first, then evaluate. The SAM equivalent uses NoEcho SarvamApiKey and DemoCode parameters, VoiceProvider=sarvam, SarvamSpeaker and VoiceEnabled. Keep secrets out of command arguments, shell history, frontend variables, recordings, logs and Git. Limit permission to read or modify [Lambda environment settings](https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html). Consider Secrets Manager before wider use.
- Check the code input appears at consent and test a missing and invalid code. Neither should reach Sarvam. Confirm a valid code with a fictional answer and a consenting tester. A local Node server has a loopback-only development exception. Never expose or tunnel it.
- From the real Amplify origin verify the CORS preflight, GET health mode lambda and two POST evaluate responses. Match short request IDs to CloudWatch records. Confirm a different origin receives no allow-origin grant. Repeat the six groups, correction, undo, reset and audio tests on desktop and a physical phone. Record only redacted evidence. Test cases with intercepted provider calls cannot substitute for this check.

## Cost controls and cleanup

The shared limit measured 10 in Mumbai. Avoid reserving concurrency. The [Lambda requirement](https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html) would leave too few unreserved slots. Configure the default stage for 5 requests/s with burst 10 and each speech route for 1 request/s with burst 2. [API Gateway throttling](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html) is best effort. Five-second input, a ten-second Sarvam timeout, allowlisted prompts and a private code reduce usage. CORS does not authenticate callers. No public budget cap has been provisioned.

Monitor AWS and provider balances during judging. Keep to the approved testing budget, use existing Sarvam credits only, and stop before any paid top-up. Disable the speech functions first at the end of the review window. Remove both secrets, clear configuration flags and invalidate the demo code. Confirm that voice is unavailable and touch still works. After the team approves teardown, remove only this project's stack or direct API, functions, roles, logs and Amplify app. Check residual artifact versions and expenses. Preserve shared resources.

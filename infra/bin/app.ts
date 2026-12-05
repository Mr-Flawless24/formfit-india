import * as cdk from "aws-cdk-lib";
import { FormFitStack } from "../lib/formfit-stack";

const app = new cdk.App();

new FormFitStack(app, "FormFitIndiaStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT || "000000000000",
    region: process.env.CDK_DEPLOY_REGION || process.env.AWS_REGION || "ap-south-1", // Mumbai default
  },
  description:
    "FormFit India static site (S3 + CloudFront), first-party analytics (API GW + Lambda + DynamoDB TTL + CloudWatch), budget alert, and GitHub OIDC role.",
});

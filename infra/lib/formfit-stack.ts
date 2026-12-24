import * as path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigwv2Integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as budgets from "aws-cdk-lib/aws-budgets";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

export interface FormFitStackProps extends cdk.StackProps {
  githubRepo?: string;
  monthlyBudgetUsd?: number;
  alertEmail?: string;
  domainName?: string;
  certificateArn?: string;
}

export class FormFitStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FormFitStackProps = {}) {
    super(scope, id, props);

    const githubRepo =
      props.githubRepo ||
      (this.node.tryGetContext("githubRepo") as string | undefined) ||
      "Mr-Flawless24/formfit-india";
    const monthlyBudgetUsd =
      props.monthlyBudgetUsd ??
      Number(this.node.tryGetContext("monthlyBudgetUsd") ?? 10);
    const alertEmail =
      props.alertEmail ||
      (this.node.tryGetContext("alertEmail") as string | undefined) ||
      "alerts@formfitindia.in";
    const domainName =
      props.domainName ||
      (this.node.tryGetContext("domainName") as string | undefined);
    const certificateArn =
      props.certificateArn ||
      (this.node.tryGetContext("certificateArn") as string | undefined);

    // 1. Private S3 bucket for Next.js static export (out/)
    const siteBucket = new s3.Bucket(this, "SiteBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      versioned: false,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // CloudFront Function: canonicalize to trailing slash (301) and serve <route>/index.html
    const rewriteFn = new cloudfront.Function(this, "StaticPathRewriteFn", {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri === "/index.html") {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: { value: "/" }
      }
    };
  } else if (uri.endsWith("/index.html")) {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: { value: uri.slice(0, -10) }
      }
    };
  } else if (uri === "/") {
    request.uri = "/index.html";
  } else if (uri.endsWith("/")) {
    request.uri = uri + "index.html";
  } else if (!uri.includes(".")) {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: { value: uri + "/" }
      }
    };
  }
  return request;
}
`),
    });

    const securityHeaders = new cloudfront.ResponseHeadersPolicy(
      this,
      "SecurityHeadersPolicy",
      {
        securityHeadersBehavior: {
          contentTypeOptions: { override: true },
          frameOptions: {
            frameOption: cloudfront.HeadersFrameOption.DENY,
            override: true,
          },
          referrerPolicy: {
            referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
            override: true,
          },
          strictTransportSecurity: {
            accessControlMaxAge: cdk.Duration.days(365),
            includeSubdomains: true,
            override: true,
          },
        },
      }
    );

    const distribution = new cloudfront.Distribution(this, "SiteDistribution", {
      defaultRootObject: "index.html",
      priceClass: cloudfront.PriceClass.PRICE_CLASS_200,
      ...(domainName && certificateArn
        ? {
            domainNames: [domainName],
            certificate: acm.Certificate.fromCertificateArn(
              this,
              "CustomDomainCert",
              certificateArn
            ),
          }
        : {}),
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        compress: true,
        responseHeadersPolicy: securityHeaders,
        functionAssociations: [
          {
            function: rewriteFn,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          },
        ],
      },
      errorResponses: [
        {
          httpStatus: 404,
          responseHttpStatus: 404,
          responsePagePath: "/404.html",
          ttl: cdk.Duration.minutes(5),
        },
      ],
    });

    // 2. DynamoDB TTL deduplication table for first-party analytics
    const dedupTable = new dynamodb.Table(this, "AnalyticsDedupTable", {
      tableName: "FormFitEventsDedup",
      partitionKey: { name: "eventKey", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: "ttl",
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: false },
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // 3. Lambda ingest handler emitting CloudWatch EMF metrics
    const ingestLogGroup = new logs.LogGroup(this, "AnalyticsIngestLogs", {
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const ingestFn = new lambda.Function(this, "AnalyticsIngestFn", {
      runtime: new lambda.Runtime("nodejs24.x", lambda.RuntimeFamily.NODEJS),
      handler: "ingest.handler",
      code: lambda.Code.fromAsset(path.resolve(__dirname, "../../lambda-dist")),
      memorySize: 128,
      timeout: cdk.Duration.seconds(5),
      logGroup: ingestLogGroup,
      environment: {
        DEDUP_TABLE_NAME: dedupTable.tableName,
        METRIC_NAMESPACE: "FormFitIndia/Production",
      },
    });
    dedupTable.grantWriteData(ingestFn);

    // 3b. MiniMax M3.1 Flash AI Assistant Lambda proxy (keeps NVIDIA_API_KEY server-side)
    const aiLogGroup = new logs.LogGroup(this, "AiAssistantLogs", {
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const aiAssistantFn = new lambda.Function(this, "AiAssistantFn", {
      runtime: new lambda.Runtime("nodejs24.x", lambda.RuntimeFamily.NODEJS),
      handler: "ai-chat.handler",
      code: lambda.Code.fromAsset(path.resolve(__dirname, "../../lambda-dist")),
      memorySize: 256,
      timeout: cdk.Duration.seconds(60),
      logGroup: aiLogGroup,
      environment: {
        MILIONSEEK_API_KEY:
          (this.node.tryGetContext("milionseekApiKey") as string | undefined) ||
          process.env.MILIONSEEK_API_KEY ||
          "",
        NVIDIA_API_KEY:
          (this.node.tryGetContext("nvidiaApiKey") as string | undefined) ||
          process.env.NVIDIA_API_KEY ||
          "",
      },
    });

    // 4. API Gateway HTTP API with CORS & throttling
    const httpApi = new apigwv2.HttpApi(this, "AnalyticsHttpApi", {
      apiName: "formfit-india-analytics-api",
      corsPreflight: {
        allowOrigins: ["*"],
        allowMethods: [apigwv2.CorsHttpMethod.POST, apigwv2.CorsHttpMethod.OPTIONS],
        allowHeaders: ["Content-Type"],
        maxAge: cdk.Duration.days(1),
      },
    });

    httpApi.addRoutes({
      path: "/v1/events",
      methods: [apigwv2.HttpMethod.POST],
      integration: new apigwv2Integrations.HttpLambdaIntegration(
        "AnalyticsIngestIntegration",
        ingestFn
      ),
    });

    httpApi.addRoutes({
      path: "/v1/ai",
      methods: [apigwv2.HttpMethod.POST],
      integration: new apigwv2Integrations.HttpLambdaIntegration(
        "AiAssistantIntegration",
        aiAssistantFn
      ),
    });

    const defaultStage = httpApi.defaultStage?.node.defaultChild as
      | apigwv2.CfnStage
      | undefined;
    if (defaultStage) {
      defaultStage.defaultRouteSettings = {
        throttlingRateLimit: 50,
        throttlingBurstLimit: 100,
      };
    }

    // 5. CloudWatch Dashboard: FormFitIndia-Production
    const dashboard = new cloudwatch.Dashboard(this, "ProductionDashboard", {
      dashboardName: "FormFitIndia-Production",
    });

    const metricNamespace = "FormFitIndia/Production";
    dashboard.addWidgets(
      new cloudwatch.GraphWidget({
        title: "First-Party Analytics Events (Daily-Rotated Anonymous)",
        width: 12,
        left: [
          new cloudwatch.Metric({
            namespace: metricNamespace,
            metricName: "EventsAccepted",
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
          new cloudwatch.Metric({
            namespace: metricNamespace,
            metricName: "DownloadCount",
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
          new cloudwatch.Metric({
            namespace: metricNamespace,
            metricName: "EventsDeduplicated",
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
        ],
      }),
      new cloudwatch.GraphWidget({
        title: "Ingest Lambda Health & Latency",
        width: 12,
        left: [
          ingestFn.metricInvocations({ period: cdk.Duration.minutes(5) }),
          ingestFn.metricErrors({ period: cdk.Duration.minutes(5) }),
        ],
        right: [
          ingestFn.metricDuration({
            statistic: "p95",
            period: cdk.Duration.minutes(5),
          }),
        ],
      }),
      new cloudwatch.GraphWidget({
        title: "API Gateway Requests & 4xx/5xx",
        width: 12,
        left: [
          new cloudwatch.Metric({
            namespace: "AWS/ApiGateway",
            metricName: "Count",
            dimensionsMap: { ApiId: httpApi.apiId },
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
          new cloudwatch.Metric({
            namespace: "AWS/ApiGateway",
            metricName: "4xx",
            dimensionsMap: { ApiId: httpApi.apiId },
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
          new cloudwatch.Metric({
            namespace: "AWS/ApiGateway",
            metricName: "5xx",
            dimensionsMap: { ApiId: httpApi.apiId },
            statistic: "Sum",
            period: cdk.Duration.minutes(5),
          }),
        ],
      }),
      new cloudwatch.GraphWidget({
        title: "DynamoDB Dedup Write Capacity",
        width: 12,
        left: [
          dedupTable.metricConsumedWriteCapacityUnits({
            period: cdk.Duration.minutes(5),
          }),
        ],
      })
    );

    // 6. Monthly AWS Cost Budget Alert
    new budgets.CfnBudget(this, "MonthlyCostBudget", {
      budget: {
        budgetName: "FormFitIndia-Monthly-Budget",
        budgetType: "COST",
        timeUnit: "MONTHLY",
        budgetLimit: {
          amount: monthlyBudgetUsd,
          unit: "USD",
        },
      },
      notificationsWithSubscribers: [
        {
          notification: {
            notificationType: "ACTUAL",
            comparisonOperator: "GREATER_THAN",
            threshold: 80,
            thresholdType: "PERCENTAGE",
          },
          subscribers: [{ subscriptionType: "EMAIL", address: alertEmail }],
        },
        {
          notification: {
            notificationType: "FORECASTED",
            comparisonOperator: "GREATER_THAN",
            threshold: 100,
            thresholdType: "PERCENTAGE",
          },
          subscribers: [{ subscriptionType: "EMAIL", address: alertEmail }],
        },
      ],
    });

    // 7. GitHub Actions OIDC Provider + Least-Privilege Deploy Role
    const githubProvider = new iam.OpenIdConnectProvider(this, "GitHubOidcProvider", {
      url: "https://token.actions.githubusercontent.com",
      clientIds: ["sts.amazonaws.com"],
    });

    const deployRole = new iam.Role(this, "GitHubActionsDeployRole", {
      roleName: "FormFitIndia-GitHubActions-Deploy",
      assumedBy: new iam.WebIdentityPrincipal(githubProvider.openIdConnectProviderArn, {
        StringEquals: {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        },
        StringLike: {
          "token.actions.githubusercontent.com:sub": `repo:${githubRepo}:ref:refs/heads/main`,
        },
      }),
    });

    siteBucket.grantReadWrite(deployRole);
    siteBucket.grantDelete(deployRole);
    deployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["cloudfront:CreateInvalidation"],
        resources: [
          `arn:aws:cloudfront::${this.account}:distribution/${distribution.distributionId}`,
        ],
      })
    );

    // Stack outputs
    const publicBaseUrl = domainName
      ? `https://${domainName}`
      : `https://${distribution.distributionDomainName}`;

    new cdk.CfnOutput(this, "SiteBucketName", { value: siteBucket.bucketName });
    new cdk.CfnOutput(this, "DistributionId", { value: distribution.distributionId });
    new cdk.CfnOutput(this, "CloudFrontUrl", {
      value: `https://${distribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, "SitemapUrl", {
      value: `${publicBaseUrl}/sitemap.xml`,
    });
    new cdk.CfnOutput(this, "RobotsUrl", {
      value: `${publicBaseUrl}/robots.txt`,
    });
    new cdk.CfnOutput(this, "AnalyticsEndpoint", {
      value: `${httpApi.apiEndpoint}/v1/events`,
    });
    new cdk.CfnOutput(this, "AiEndpoint", {
      value: `${httpApi.apiEndpoint}/v1/ai`,
    });
    new cdk.CfnOutput(this, "GitHubDeployRoleArn", { value: deployRole.roleArn });
  }
}

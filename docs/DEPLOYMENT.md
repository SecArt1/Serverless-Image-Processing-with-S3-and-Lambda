# Deployment Guide

## Prerequisites

Before deploying the Serverless Image Processing application, ensure you have:

### Required Tools

1. **AWS CLI v2+**
2. **Node.js 18+**
3. **npm or yarn**
4. **AWS CDK v2+**
5. **TypeScript**

### AWS Account Setup

1. **IAM Permissions**: Your AWS user needs the following permissions:
   - CloudFormation full access
   - S3 full access
   - Lambda full access
   - API Gateway full access
   - DynamoDB full access
   - IAM role creation and management

2. **AWS CLI Configuration**:

```bash
aws configure
```

## Installation

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd serverless-image-processing

# Install main dependencies
npm install

# Install Lambda function dependencies
cd lambda/api-handler
npm install
cd ../image-processor
npm install
cd ../..
```

### 2. Install AWS CDK

```bash
# Install CDK globally
npm install -g aws-cdk

# Verify installation
cdk --version
```

## Environment Setup

### 1. Bootstrap CDK

CDK bootstrap creates the necessary S3 bucket and IAM roles for CDK deployments.

```bash
# Bootstrap for default region
cdk bootstrap

# Bootstrap for specific region
cdk bootstrap aws://ACCOUNT-NUMBER/REGION
```

### 2. Environment Variables

Set optional environment variables:

```bash
# Set target AWS region
export CDK_DEFAULT_REGION=us-west-2

# Set AWS account ID (optional)
export CDK_DEFAULT_ACCOUNT=123456789012
```

## Deployment Steps

### 1. Build the Project

```bash
# Compile TypeScript
npm run build

# Or use watch mode during development
npm run watch
```

### 2. Validate Infrastructure

```bash
# Generate CloudFormation template
npm run synth

# Check for differences
npm run diff
```

### 3. Deploy to AWS

```bash
# Deploy all stacks
npm run deploy

# Deploy with confirmation
cdk deploy --require-approval never

# Deploy to specific environment
cdk deploy --context environment=production
```

### 4. Verify Deployment

After deployment, CDK will output important information:

```
Outputs:
ServerlessImageProcessingStack.ApiEndpoint = https://abc123.execute-api.us-east-1.amazonaws.com/prod
ServerlessImageProcessingStack.OriginalBucket = original-images-bucket-abc123
ServerlessImageProcessingStack.ProcessedBucket = processed-images-bucket-abc123
```

## Environment-Specific Deployments

### Development Environment

```bash
# Deploy to development
cdk deploy --context environment=dev

# Use development-specific settings
export NODE_ENV=development
npm run deploy
```

### Production Environment

```bash
# Deploy to production
cdk deploy --context environment=prod

# Use production-specific settings
export NODE_ENV=production
npm run deploy
```

## Configuration Options

### CDK Context

Customize deployment in `cdk.json`:

```json
{
  "context": {
    "environment": "dev",
    "enableXRay": true,
    "enableWatermark": true,
    "maxImageSize": "10MB",
    "allowedOrigins": ["https://myapp.com"],
    "retentionDays": 30
  }
}
```

### Environment-Specific Configuration

Create environment-specific configuration files:

```typescript
// config/dev.ts
export const devConfig = {
  lambdaMemory: 512,
  apiThrottling: {
    rateLimit: 100,
    burstLimit: 200,
  },
  monitoring: {
    enableXRay: false,
    logLevel: 'DEBUG',
  },
};

// config/prod.ts
export const prodConfig = {
  lambdaMemory: 1024,
  apiThrottling: {
    rateLimit: 1000,
    burstLimit: 2000,
  },
  monitoring: {
    enableXRay: true,
    logLevel: 'INFO',
  },
};
```

## Post-Deployment Configuration

### 1. API Gateway Custom Domain

```bash
# Create custom domain
aws apigateway create-domain-name \
  --domain-name api.yourapp.com \
  --certificate-arn arn:aws:acm:region:account:certificate/cert-id

# Map to API
aws apigateway create-base-path-mapping \
  --domain-name api.yourapp.com \
  --rest-api-id <api-id> \
  --stage prod
```

### 2. CloudFront Distribution

```typescript
// Add to your CDK stack
const distribution = new CloudFrontWebDistribution(this, 'Distribution', {
  originConfigs: [
    {
      s3OriginSource: {
        s3BucketSource: processedBucket,
      },
      behaviors: [
        {
          isDefaultBehavior: true,
        },
      ],
    },
  ],
});
```

### 3. Monitoring Setup

```bash
# Create CloudWatch dashboard
aws cloudwatch put-dashboard \
  --dashboard-name "ImageProcessing" \
  --dashboard-body file://dashboard.json

# Set up alerts
aws cloudwatch put-metric-alarm \
  --alarm-name "HighErrorRate" \
  --alarm-description "Alert when error rate is high" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold
```

## Troubleshooting

### Common Deployment Issues

1. **Insufficient Permissions**:

```bash
# Check current permissions
aws sts get-caller-identity
aws iam get-user
```

2. **CDK Bootstrap Issues**:

```bash
# Re-bootstrap if needed
cdk bootstrap --force
```

3. **Lambda Package Size**:

```bash
# Check package sizes
du -sh lambda/*/node_modules

# Use Lambda layers for large dependencies
```

4. **API Gateway Limits**:

```bash
# Check service quotas
aws service-quotas get-service-quota \
  --service-code apigateway \
  --quota-code L-01FBC863
```

### Deployment Rollback

```bash
# Rollback to previous version
cdk deploy --rollback

# Delete stack if needed
cdk destroy
```

## CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to AWS
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Deploy
        run: npm run deploy
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

### AWS CodePipeline

```typescript
const pipeline = new CodePipeline(this, 'Pipeline', {
  stages: [
    {
      stageName: 'Source',
      actions: [sourceAction],
    },
    {
      stageName: 'Build',
      actions: [buildAction],
    },
    {
      stageName: 'Deploy',
      actions: [deployAction],
    },
  ],
});
```

## Security Considerations

### 1. IAM Policies

Review and customize IAM policies:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::image-bucket/*"
    }
  ]
}
```

### 2. S3 Bucket Policies

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyInsecureConnections",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::bucket-name", "arn:aws:s3:::bucket-name/*"],
      "Condition": {
        "Bool": {
          "aws:SecureTransport": "false"
        }
      }
    }
  ]
}
```

### 3. API Gateway Security

```typescript
// Add API key requirement
const apiKey = new ApiKey(this, 'ApiKey');
const usagePlan = new UsagePlan(this, 'UsagePlan', {
  apiKey,
  throttle: {
    rateLimit: 1000,
    burstLimit: 2000,
  },
});
```

## Cost Optimization

### 1. Lambda Configuration

```typescript
// Optimize memory allocation
const lambda = new Function(this, 'Function', {
  memorySize: 1024, // Adjust based on profiling
  timeout: Duration.minutes(1), // Reduce timeout
});
```

### 2. S3 Lifecycle Policies

```typescript
bucket.addLifecycleRule({
  id: 'DeleteOldImages',
  expiration: Duration.days(365),
  transitions: [
    {
      storageClass: StorageClass.INFREQUENT_ACCESS,
      transitionAfter: Duration.days(30),
    },
  ],
});
```

### 3. DynamoDB Optimization

```typescript
const table = new Table(this, 'Table', {
  billingMode: BillingMode.ON_DEMAND, // Pay per request
  pointInTimeRecovery: false, // Disable if not needed
});
```

## Monitoring and Maintenance

### 1. CloudWatch Logs

```bash
# View recent logs
aws logs describe-log-groups
aws logs get-log-events \
  --log-group-name "/aws/lambda/function-name" \
  --log-stream-name "latest"
```

### 2. Performance Monitoring

```typescript
// Add X-Ray tracing
const lambda = new Function(this, 'Function', {
  tracing: Tracing.ACTIVE,
});
```

### 3. Cost Monitoring

```bash
# Set up billing alerts
aws budgets create-budget \
  --account-id 123456789012 \
  --budget file://budget.json
```

## Backup and Recovery

### 1. DynamoDB Backup

```typescript
const table = new Table(this, 'Table', {
  pointInTimeRecovery: true,
  backupSchedule: BackupSchedule.daily(),
});
```

### 2. S3 Cross-Region Replication

```typescript
bucket.addCorsRule({
  allowedMethods: [HttpMethods.GET, HttpMethods.PUT],
  allowedOrigins: ['*'],
  allowedHeaders: ['*'],
});
```

This deployment guide provides comprehensive instructions for deploying and managing the Serverless Image Processing application across different environments and scenarios.

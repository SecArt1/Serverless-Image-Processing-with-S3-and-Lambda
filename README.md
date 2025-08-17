# Serverless Image Processing with AWS CDK

A complete serverless image processing application built with AWS CDK, featuring automatic image resizing, watermarking, and metadata storage using AWS Lambda, S3, API Gateway, and DynamoDB.

## 🏗️ Architecture Overview

This project implements a serverless, event-driven architecture for processing images uploaded to Amazon S3. The system automatically processes images and provides a REST API for managing uploads and retrieving processed images.

### Key Components

- **Amazon S3**: Stores original and processed images
- **AWS Lambda**: Executes image processing and API handling
- **Amazon API Gateway**: Provides REST API endpoints
- **Amazon DynamoDB**: Stores image metadata and processing status
- **AWS IAM**: Manages security and permissions
- **AWS CDK**: Infrastructure as Code using TypeScript

### Architecture Diagram

![Serverless Image Processing Architecture](digram.jpeg)

*Comprehensive architecture diagram showing the complete serverless image processing workflow with AWS services integration.*

## 🚀 Features

- **Automatic Image Processing**: Triggered by S3 upload events
- **Multiple Resize Options**: Thumbnail, medium, and large sizes
- **Watermarking Support**: Optional watermark overlay
- **Metadata Storage**: Track processing status and image information
- **REST API**: Upload management and image retrieval
- **Serverless Architecture**: Auto-scaling and cost-effective
- **Infrastructure as Code**: Reproducible deployments with AWS CDK
- **Security Best Practices**: Least privilege IAM policies

## 📋 Prerequisites

Before deploying this application, ensure you have:

- **AWS Account**: With appropriate permissions
- **AWS CLI**: Configured with your credentials
- **Node.js**: Version 18.x or later
- **TypeScript**: For development
- **AWS CDK**: Installed globally

### Installation

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS CLI
aws configure

# Install Node.js dependencies
npm install

# Install AWS CDK globally
npm install -g aws-cdk

# Bootstrap CDK (first time only)
cdk bootstrap
```

## 🛠️ Project Structure

```
serverless-image-processing/
├── bin/
│   └── serverless-image-processing.ts    # CDK app entry point
├── lib/
│   └── serverless-image-processing-stack.ts  # Infrastructure definition
├── lambda/
│   ├── api-handler/
│   │   ├── index.ts                      # API Gateway handler
│   │   └── package.json                  # API handler dependencies
│   └── image-processor/
│       ├── index.ts                      # S3 event handler
│       └── package.json                  # Image processor dependencies
├── test/
│   └── serverless-image-processing.test.ts   # Unit tests
├── docs/
│   ├── DEPLOYMENT.md                     # Deployment guide
│   ├── API.md                           # API documentation
│   └── DEVELOPMENT.md                    # Development guide
├── .github/
│   └── copilot-instructions.md          # GitHub Copilot instructions
├── cdk.json                             # CDK configuration
├── package.json                         # Project dependencies
├── tsconfig.json                        # TypeScript configuration
├── jest.config.js                       # Test configuration
└── README.md                           # This file
```

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd serverless-image-processing

# Install dependencies
npm install

# Install Lambda function dependencies
cd lambda/api-handler && npm install && cd ../..
cd lambda/image-processor && npm install && cd ../..
```

### 2. Configure Environment

```bash
# Set your AWS region (optional, defaults to us-east-1)
export CDK_DEFAULT_REGION=us-west-2

# Set your AWS account ID (optional, CDK will auto-detect)
export CDK_DEFAULT_ACCOUNT=123456789012
```

### 3. Deploy Infrastructure

```bash
# Build the project
npm run build

# Review infrastructure changes
npm run diff

# Deploy to AWS
npm run deploy
```

### 4. Test the Application

```bash
# Run unit tests
npm test

# Test API endpoints (after deployment)
curl -X GET https://<api-gateway-url>/images
```

## 📚 Detailed Documentation

### API Endpoints

| Method | Endpoint     | Description                             |
| ------ | ------------ | --------------------------------------- |
| POST   | /upload      | Generate presigned URL for image upload |
| GET    | /images      | List all processed images               |
| GET    | /images/{id} | Get specific image metadata             |

### Environment Variables

| Variable         | Description                    | Default        |
| ---------------- | ------------------------------ | -------------- |
| ORIGINAL_BUCKET  | S3 bucket for original images  | Auto-generated |
| PROCESSED_BUCKET | S3 bucket for processed images | Auto-generated |
| METADATA_TABLE   | DynamoDB table name            | Auto-generated |

### Image Processing Features

- **Resize Options**: 150x150 (thumbnail), 500x500 (medium), 1200x1200 (large)
- **Supported Formats**: JPEG, PNG, WebP
- **Watermark**: Optional logo overlay
- **Metadata**: Size, format, processing timestamp

## 🔒 Security Features

- **IAM Roles**: Least privilege access for Lambda functions
- **S3 Encryption**: Server-side encryption enabled
- **API Security**: CORS configuration for web access
- **VPC**: Optional VPC deployment for enhanced security

## 📊 Monitoring and Logging

- **CloudWatch Logs**: Automatic log collection from Lambda functions
- **CloudWatch Metrics**: Function duration, error rates, invocation counts
- **X-Ray Tracing**: Optional distributed tracing
- **Custom Metrics**: Image processing statistics

## 💰 Cost Optimization

- **Lambda**: Pay per request, automatic scaling
- **S3**: Intelligent tiering for cost optimization
- **DynamoDB**: On-demand billing
- **API Gateway**: Pay per API call

## 🛠️ Development

### Building and Testing

```bash
# Build TypeScript
npm run build

# Watch mode for development
npm run watch

# Run tests
npm test

# Lint code
npm run lint
```

### Local Development

```bash
# Start local development environment
npm run dev

# Test Lambda functions locally
sam local start-api
```

## 🚀 Deployment

### Environment-Specific Deployments

```bash
# Development environment
cdk deploy --context environment=dev

# Production environment
cdk deploy --context environment=prod
```

### CI/CD Pipeline

The project includes GitHub Actions workflows for:

- Automated testing
- Infrastructure validation
- Multi-environment deployments

## 🔧 Configuration

### CDK Context

Configure deployment settings in `cdk.json`:

```json
{
  "context": {
    "environment": "dev",
    "enableXRay": true,
    "enableWatermark": true,
    "thumbnailSize": 150
  }
}
```

### Lambda Configuration

Customize function settings:

```typescript
// Memory allocation
memorySize: 1024,

// Timeout
timeout: Duration.minutes(5),

// Environment variables
environment: {
  WATERMARK_ENABLED: 'true',
  MAX_IMAGE_SIZE: '10MB'
}
```

## 🔍 Troubleshooting

### Common Issues

1. **Permission Denied**: Ensure AWS credentials are configured
2. **Build Failures**: Check TypeScript compilation errors
3. **Deployment Errors**: Verify CDK bootstrap status
4. **Runtime Errors**: Check CloudWatch logs

### Debug Commands

```bash
# Check CDK version
cdk --version

# Validate CDK app
cdk synth

# View CloudFormation template
cdk synth --json

# Check IAM policies
aws iam list-attached-role-policies --role-name <role-name>
```

## 📈 Performance Optimization

### Lambda Optimization

- **Memory Allocation**: Adjust based on image size requirements
- **Provisioned Concurrency**: For consistent performance
- **Lambda Layers**: Share common dependencies

### S3 Optimization

- **Transfer Acceleration**: For global uploads
- **Multipart Upload**: For large images
- **CloudFront**: Content delivery network

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Style

- Use TypeScript strict mode
- Follow AWS CDK best practices
- Include JSDoc comments
- Write unit tests

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` directory
- **Issues**: Report bugs and feature requests
- **Discussions**: Community support and questions

## 🔗 Related Resources

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)
- [AWS Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
- [S3 Event Notifications](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-how-to.html)
- [API Gateway Documentation](https://docs.aws.amazon.com/apigateway/)

---

**Built with ❤️ using AWS CDK and TypeScript**

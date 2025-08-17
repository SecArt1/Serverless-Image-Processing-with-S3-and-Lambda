import * as cdk from 'aws-cdk-lib';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as s3 from 'aws-cdk-lib/aws-s3';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as lambda from 'aws-cdk-lib/aws-lambda';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as iam from 'aws-cdk-lib/aws-iam';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import { Construct } from 'constructs';

export class ServerlessImageProcessingStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // TODO: Create S3 buckets for original and processed images

    // TODO: Create DynamoDB table for image metadata

    // TODO: Create Lambda function for image processing

    // TODO: Create Lambda function for API handling

    // TODO: Create API Gateway

    // TODO: Set up S3 event notifications

    // TODO: Configure IAM roles and policies

    // TODO: Add CloudFormation outputs
  }
}

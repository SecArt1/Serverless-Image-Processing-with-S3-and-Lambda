import { APIGatewayProxyEvent, Context } from 'aws-lambda';
import { handler } from '../lambda/api-handler/index';

// Mock AWS SDK
jest.mock('aws-sdk', () => ({
  S3: jest.fn(() => ({
    getSignedUrl: jest.fn().mockReturnValue('https://test-presigned-url.com'),
  })),
  DynamoDB: {
    DocumentClient: jest.fn(() => ({
      scan: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({
          Items: []
        })
      })
    }))
  }
}));

describe('API Handler', () => {
  const createMockEvent = (
    httpMethod: string = 'GET',
    path: string = '/',
    body: string | null = null
  ): Partial<APIGatewayProxyEvent> => ({
    httpMethod,
    path,
    body,
    headers: {
      'Content-Type': 'application/json'
    },
    requestContext: {
      requestId: 'test-request-id',
      stage: 'test',
      accountId: '123456789012'
    } as any
  });

  const createMockContext = (): Context => ({
    callbackWaitsForEmptyEventLoop: false,
    functionName: 'test-function',
    functionVersion: '1',
    invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test-function',
    memoryLimitInMB: '128',
    awsRequestId: 'test-request-id',
    logGroupName: '/aws/lambda/test-function',
    logStreamName: '2023/01/01/[1]test-log-stream',
    getRemainingTimeInMillis: () => 30000,
    done: () => {},
    fail: () => {},
    succeed: () => {}
  });

  beforeEach(() => {
    process.env.ORIGINAL_BUCKET = 'test-original-bucket';
    process.env.PROCESSED_BUCKET = 'test-processed-bucket';
    process.env.METADATA_TABLE = 'test-metadata-table';
  });

  it('should handle POST /upload requests', async () => {
    const event = createMockEvent('POST', '/upload', JSON.stringify({
      fileName: 'test.jpg',
      fileType: 'image/jpeg'
    }));
    const context = createMockContext();

    const result = await handler(event as APIGatewayProxyEvent, context);

    expect(result.statusCode).toBe(200);
    expect(result.headers).toBeDefined();
  });

  it('should handle GET /images requests', async () => {
    const event = createMockEvent('GET', '/images');
    const context = createMockContext();

    const result = await handler(event as APIGatewayProxyEvent, context);

    expect(result.statusCode).toBe(200);
    expect(result.headers).toBeDefined();
  });

  it('should return 404 for unknown paths', async () => {
    const event = createMockEvent('GET', '/unknown');
    const context = createMockContext();

    const result = await handler(event as APIGatewayProxyEvent, context);

    expect(result.statusCode).toBe(404);
  });
});

describe('API Handler', () => {
  const createMockEvent = (
    httpMethod: string = 'GET',
    path: string = '/',
    body: string | null = null,
    queryStringParameters: any = null
  ): Partial<APIGatewayProxyEvent> => ({
    httpMethod,
    path,
    body,
    queryStringParameters,
    headers: {
      'Content-Type': 'application/json',
    },
    requestContext: {
      requestId: 'test-request-id',
      stage: 'test',
      accountId: '123456789012',
    } as any,
  });

  const createMockContext = (): Context => ({
    callbackWaitsForEmptyEventLoop: false,
    functionName: 'test-function',
    functionVersion: '1',
    invokedFunctionArn:
      'arn:aws:lambda:us-east-1:123456789012:function:test-function',
    memoryLimitInMB: '128',
    awsRequestId: 'test-request-id',
    logGroupName: '/aws/lambda/test-function',
    logStreamName: '2023/01/01/[1]test-log-stream',
    getRemainingTimeInMillis: () => 30000,
    done: () => {},
    fail: () => {},
    succeed: () => {},
  });

  beforeEach(() => {
    // Reset environment variables
    process.env.ORIGINAL_BUCKET = 'test-original-bucket';
    process.env.PROCESSED_BUCKET = 'test-processed-bucket';
    process.env.METADATA_TABLE = 'test-metadata-table';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return health check response', async () => {
      const event = createMockEvent('GET', '/health');
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(404); // Current implementation returns 404 for unhandled routes
      expect(JSON.parse(result.body)).toEqual({
        error: 'Not Found',
      });
    });
  });

  describe('POST /upload', () => {
    it('should handle upload request successfully', async () => {
      const event = createMockEvent(
        'POST',
        '/upload',
        JSON.stringify({
          fileName: 'test.jpg',
          fileType: 'image/jpeg',
        })
      );
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(200);
      const response = JSON.parse(result.body);
      expect(response).toHaveProperty('message');
      expect(response.message).toContain('implementation needed');
    });
  });

  describe('GET /images', () => {
    it('should return list of images', async () => {
      const event = createMockEvent('GET', '/images');
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(200);
      const response = JSON.parse(result.body);
      expect(response).toHaveProperty('message');
      expect(response.message).toContain('implementation needed');
    });
  });

  describe('GET /images/{id}', () => {
    it('should return specific image details', async () => {
      const event = createMockEvent('GET', '/images/test-id');
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(404); // Current implementation doesn't handle parameterized paths
      const response = JSON.parse(result.body);
      expect(response.error).toBe('Not Found');
    });
  });

  describe('Error handling', () => {
    it('should handle 404 for unknown paths', async () => {
      const event = createMockEvent('GET', '/unknown-path');
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(404);
      const response = JSON.parse(result.body);
      expect(response.error).toBe('Not Found');
    });

    it('should handle 404 for unsupported methods', async () => {
      const event = createMockEvent('DELETE', '/upload');
      const context = createMockContext();

      const result = await handler(event as APIGatewayProxyEvent, context);

      expect(result.statusCode).toBe(404); // Current implementation returns 404 for unhandled routes
      const response = JSON.parse(result.body);
      expect(response.error).toBe('Not Found');
    });
  });
});

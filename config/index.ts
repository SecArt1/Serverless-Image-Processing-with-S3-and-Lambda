export interface Config {
  aws: {
    region: string;
    originalBucket: string;
    processedBucket: string;
    metadataTable: string;
  };
  image: {
    maxSize: number;
    allowedFormats: string[];
    resizeOptions: {
      width: number;
      height: number;
      quality: number;
    };
  };
  api: {
    corsOrigins: string[];
    maxRequestSize: number;
  };
}

export const config: Config = {
  aws: {
    region: process.env.AWS_REGION || 'us-east-1',
    originalBucket: process.env.ORIGINAL_BUCKET || '',
    processedBucket: process.env.PROCESSED_BUCKET || '',
    metadataTable: process.env.METADATA_TABLE || '',
  },
  image: {
    maxSize: parseInt(process.env.MAX_IMAGE_SIZE || '10485760'), // 10MB
    allowedFormats: ['jpeg', 'jpg', 'png', 'webp'],
    resizeOptions: {
      width: parseInt(process.env.RESIZE_WIDTH || '800'),
      height: parseInt(process.env.RESIZE_HEIGHT || '600'),
      quality: parseInt(process.env.JPEG_QUALITY || '80'),
    },
  },
  api: {
    corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['*'],
    maxRequestSize: parseInt(process.env.MAX_REQUEST_SIZE || '6291456'), // 6MB
  },
};

export const validateConfig = (): void => {
  const requiredEnvVars = [
    'ORIGINAL_BUCKET',
    'PROCESSED_BUCKET',
    'METADATA_TABLE',
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    );
  }
};

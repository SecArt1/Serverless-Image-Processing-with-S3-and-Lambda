# API Documentation

## Overview

The Serverless Image Processing API provides endpoints for managing image uploads and retrieving processed images.

## Base URL

```
https://<api-gateway-id>.execute-api.<region>.amazonaws.com/prod
```

## Authentication

Currently, the API uses AWS IAM for authentication. Future versions may include API keys or OAuth2.

## Endpoints

### Upload Image

Generate a presigned URL for uploading images to S3.

```http
POST /upload
```

**Request Body:**

```json
{
  "fileName": "image.jpg",
  "fileType": "image/jpeg",
  "fileSize": 1024000
}
```

**Response:**

```json
{
  "uploadUrl": "https://s3.amazonaws.com/bucket/signed-url",
  "imageId": "uuid-v4",
  "expiresIn": 3600
}
```

### List Images

Retrieve a list of all processed images.

```http
GET /images
```

**Query Parameters:**

- `limit` (optional): Number of results to return (default: 20)
- `offset` (optional): Pagination offset (default: 0)
- `status` (optional): Filter by processing status (pending, processing, completed, failed)

**Response:**

```json
{
  "images": [
    {
      "id": "uuid-v4",
      "originalName": "image.jpg",
      "status": "completed",
      "uploadDate": "2023-01-01T00:00:00Z",
      "processedDate": "2023-01-01T00:01:00Z",
      "sizes": {
        "thumbnail": "https://s3.amazonaws.com/processed/thumb_image.jpg",
        "medium": "https://s3.amazonaws.com/processed/med_image.jpg",
        "large": "https://s3.amazonaws.com/processed/large_image.jpg"
      }
    }
  ],
  "total": 1,
  "hasMore": false
}
```

### Get Image Details

Retrieve details for a specific image.

```http
GET /images/{id}
```

**Response:**

```json
{
  "id": "uuid-v4",
  "originalName": "image.jpg",
  "status": "completed",
  "uploadDate": "2023-01-01T00:00:00Z",
  "processedDate": "2023-01-01T00:01:00Z",
  "metadata": {
    "width": 1920,
    "height": 1080,
    "format": "jpeg",
    "size": 1024000
  },
  "sizes": {
    "thumbnail": {
      "url": "https://s3.amazonaws.com/processed/thumb_image.jpg",
      "width": 150,
      "height": 150
    },
    "medium": {
      "url": "https://s3.amazonaws.com/processed/med_image.jpg",
      "width": 500,
      "height": 500
    },
    "large": {
      "url": "https://s3.amazonaws.com/processed/large_image.jpg",
      "width": 1200,
      "height": 1200
    }
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": "Additional error details"
  }
}
```

### HTTP Status Codes

- `200 OK`: Request successful
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

## Rate Limiting

The API implements rate limiting to ensure fair usage:

- 100 requests per minute per IP
- 1000 requests per hour per authenticated user

## CORS

The API supports Cross-Origin Resource Sharing (CORS) for web applications:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

## Examples

### Upload Workflow

1. **Get Upload URL:**

```bash
curl -X POST https://api.example.com/upload \
  -H "Content-Type: application/json" \
  -d '{
    "fileName": "vacation.jpg",
    "fileType": "image/jpeg",
    "fileSize": 2048000
  }'
```

2. **Upload to S3:**

```bash
curl -X PUT "<presigned-url>" \
  -H "Content-Type: image/jpeg" \
  --data-binary @vacation.jpg
```

3. **Check Processing Status:**

```bash
curl https://api.example.com/images/<image-id>
```

### JavaScript SDK Example

```javascript
// Upload an image
const uploadResponse = await fetch('/upload', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size,
  }),
});

const { uploadUrl, imageId } = await uploadResponse.json();

// Upload to S3
await fetch(uploadUrl, {
  method: 'PUT',
  body: file,
});

// Poll for completion
const checkStatus = async () => {
  const response = await fetch(`/images/${imageId}`);
  const image = await response.json();

  if (image.status === 'completed') {
    console.log('Processing complete!', image.sizes);
  } else {
    setTimeout(checkStatus, 1000);
  }
};

checkStatus();
```

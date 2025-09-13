# Health Management System API Documentation

## Overview

The Health Management System API provides comprehensive endpoints for managing user health data, appointments, medical records, and real-time health monitoring. This RESTful API is built with Node.js, Express, and MongoDB.

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow a consistent format:

```json
{
  "success": true|false,
  "message": "Response message",
  "data": {
    // Response data
  },
  "error": {
    // Error details (only present when success is false)
  },
  "pagination": {
    // Pagination info (for paginated responses)
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## Rate Limiting

- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 5 requests per 15 minutes per IP
- **File Upload**: 10 requests per hour per user

---

# Authentication Endpoints

## Register User

**POST** `/auth/register`

Register a new user account.

### Request Body

```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "SecurePassword123!",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-15",
  "gender": "male",
  "role": "patient",
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "+1234567891",
    "relationship": "spouse"
  }
}
```

### Response

```json
{
  "success": true,
  "message": "User registered successfully. Please verify your email.",
  "data": {
    "user": {
      "_id": "64a1b2c3d4e5f6789012345",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "patient",
      "isVerified": false,
      "createdAt": "2023-07-03T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## Login

**POST** `/auth/login`

Authenticate user and receive JWT token.

### Request Body

```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

### Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "64a1b2c3d4e5f6789012345",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "patient",
      "isVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## Get Profile

**GET** `/auth/profile`

Get current user's profile information.

### Headers

```
Authorization: Bearer <token>
```

### Response

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "_id": "64a1b2c3d4e5f6789012345",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "phone": "+1234567890",
      "dateOfBirth": "1990-01-15",
      "gender": "male",
      "role": "patient",
      "profilePicture": "https://example.com/avatar.jpg",
      "emergencyContact": {
        "name": "Jane Doe",
        "phone": "+1234567891",
        "relationship": "spouse"
      },
      "preferences": {
        "notifications": {
          "email": true,
          "sms": false,
          "push": true
        },
        "privacy": {
          "shareDataWithDoctors": true,
          "shareDataForResearch": false
        }
      },
      "createdAt": "2023-07-03T10:30:00.000Z",
      "updatedAt": "2023-07-03T10:30:00.000Z"
    }
  }
}
```

## Refresh Token

**POST** `/auth/refresh`

Refresh JWT token using refresh token.

### Request Body

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Logout

**POST** `/auth/logout`

Logout user and invalidate token.

### Headers

```
Authorization: Bearer <token>
```

## Forgot Password

**POST** `/auth/forgot-password`

Request password reset email.

### Request Body

```json
{
  "email": "john.doe@example.com"
}
```

## Reset Password

**POST** `/auth/reset-password`

Reset password using reset token.

### Request Body

```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePassword123!"
}
```

---

# Health Records Endpoints

## Create Health Record

**POST** `/health-records`

Create a new health record entry.

### Request Body

```json
{
  "recordDate": "2023-07-03T10:30:00.000Z",
  "recordType": "routine_checkup",
  "vitals": {
    "heartRate": 72,
    "bloodPressure": {
      "systolic": 120,
      "diastolic": 80
    },
    "temperature": 98.6,
    "weight": 70.5,
    "height": 175,
    "oxygenSaturation": 98,
    "respiratoryRate": 16
  },
  "symptoms": ["headache", "fatigue"],
  "medications": [
    {
      "name": "Aspirin",
      "dosage": "100mg",
      "frequency": "once daily",
      "startDate": "2023-07-01",
      "endDate": "2023-07-10"
    }
  ],
  "allergies": ["peanuts", "shellfish"],
  "notes": "Patient reports feeling better after rest",
  "attachments": [
    {
      "filename": "lab_results.pdf",
      "url": "https://example.com/files/lab_results.pdf",
      "type": "lab_result"
    }
  ]
}
```

### Response

```json
{
  "success": true,
  "message": "Health record created successfully",
  "data": {
    "healthRecord": {
      "_id": "64a1b2c3d4e5f6789012346",
      "userId": "64a1b2c3d4e5f6789012345",
      "recordDate": "2023-07-03T10:30:00.000Z",
      "recordType": "routine_checkup",
      "vitals": {
        "heartRate": 72,
        "bloodPressure": {
          "systolic": 120,
          "diastolic": 80
        },
        "temperature": 98.6,
        "weight": 70.5,
        "height": 175,
        "oxygenSaturation": 98,
        "respiratoryRate": 16
      },
      "symptoms": ["headache", "fatigue"],
      "medications": [...],
      "allergies": ["peanuts", "shellfish"],
      "notes": "Patient reports feeling better after rest",
      "attachments": [...],
      "createdAt": "2023-07-03T10:30:00.000Z",
      "updatedAt": "2023-07-03T10:30:00.000Z"
    }
  }
}
```

## Get Health Records

**GET** `/health-records`

Retrieve user's health records with optional filtering and pagination.

### Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| page | number | Page number | 1 |
| limit | number | Records per page | 10 |
| startDate | string | Filter from date (ISO 8601) | - |
| endDate | string | Filter to date (ISO 8601) | - |
| recordType | string | Filter by record type | - |
| sortBy | string | Sort field | recordDate |
| sortOrder | string | Sort order (asc/desc) | desc |

### Example Request

```
GET /health-records?page=1&limit=5&recordType=routine_checkup&sortBy=recordDate&sortOrder=desc
```

### Response

```json
{
  "success": true,
  "message": "Health records retrieved successfully",
  "data": {
    "healthRecords": [
      {
        "_id": "64a1b2c3d4e5f6789012346",
        "recordDate": "2023-07-03T10:30:00.000Z",
        "recordType": "routine_checkup",
        "vitals": {...},
        "symptoms": [...],
        "createdAt": "2023-07-03T10:30:00.000Z"
      }
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 25,
    "pages": 5
  }
}
```

## Get Single Health Record

**GET** `/health-records/:id`

Retrieve a specific health record by ID.

### Response

```json
{
  "success": true,
  "message": "Health record retrieved successfully",
  "data": {
    "healthRecord": {
      "_id": "64a1b2c3d4e5f6789012346",
      "userId": "64a1b2c3d4e5f6789012345",
      "recordDate": "2023-07-03T10:30:00.000Z",
      "recordType": "routine_checkup",
      "vitals": {...},
      "symptoms": [...],
      "medications": [...],
      "allergies": [...],
      "notes": "Patient reports feeling better after rest",
      "attachments": [...],
      "createdAt": "2023-07-03T10:30:00.000Z",
      "updatedAt": "2023-07-03T10:30:00.000Z"
    }
  }
}
```

## Update Health Record

**PUT** `/health-records/:id`

Update an existing health record.

### Request Body

```json
{
  "vitals": {
    "heartRate": 75,
    "bloodPressure": {
      "systolic": 125,
      "diastolic": 82
    }
  },
  "notes": "Updated notes after follow-up"
}
```

## Delete Health Record

**DELETE** `/health-records/:id`

Delete a health record.

### Response

```json
{
  "success": true,
  "message": "Health record deleted successfully"
}
```

## Get Health Analytics

**GET** `/health-records/analytics`

Get health analytics and trends.

### Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| period | string | Time period (7d, 30d, 90d, 1y) | 30d |
| metrics | string | Comma-separated metrics | all |

### Response

```json
{
  "success": true,
  "message": "Health analytics retrieved successfully",
  "data": {
    "analytics": {
      "period": "30d",
      "vitals": {
        "heartRate": {
          "average": 72.5,
          "min": 65,
          "max": 85,
          "trend": "stable",
          "data": [
            { "date": "2023-07-01", "value": 70 },
            { "date": "2023-07-02", "value": 72 }
          ]
        },
        "bloodPressure": {
          "systolic": {
            "average": 122,
            "trend": "increasing"
          },
          "diastolic": {
            "average": 78,
            "trend": "stable"
          }
        }
      },
      "symptoms": {
        "frequency": {
          "headache": 5,
          "fatigue": 3
        }
      },
      "medications": {
        "adherence": 85,
        "active": 2
      }
    }
  }
}
```

---

# Appointments Endpoints

## Create Appointment

**POST** `/appointments`

Schedule a new appointment.

### Request Body

```json
{
  "doctorId": "64a1b2c3d4e5f6789012347",
  "appointmentDate": "2023-07-10T14:30:00.000Z",
  "duration": 30,
  "type": "consultation",
  "reason": "Regular checkup",
  "notes": "Patient has been experiencing headaches",
  "isVirtual": false
}
```

### Response

```json
{
  "success": true,
  "message": "Appointment scheduled successfully",
  "data": {
    "appointment": {
      "_id": "64a1b2c3d4e5f6789012348",
      "patientId": "64a1b2c3d4e5f6789012345",
      "doctorId": "64a1b2c3d4e5f6789012347",
      "appointmentDate": "2023-07-10T14:30:00.000Z",
      "duration": 30,
      "type": "consultation",
      "status": "scheduled",
      "reason": "Regular checkup",
      "notes": "Patient has been experiencing headaches",
      "isVirtual": false,
      "createdAt": "2023-07-03T10:30:00.000Z"
    }
  }
}
```

## Get Appointments

**GET** `/appointments`

Retrieve user's appointments.

### Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| page | number | Page number | 1 |
| limit | number | Appointments per page | 10 |
| status | string | Filter by status | - |
| startDate | string | Filter from date | - |
| endDate | string | Filter to date | - |
| type | string | Filter by appointment type | - |

### Response

```json
{
  "success": true,
  "message": "Appointments retrieved successfully",
  "data": {
    "appointments": [
      {
        "_id": "64a1b2c3d4e5f6789012348",
        "doctor": {
          "_id": "64a1b2c3d4e5f6789012347",
          "name": "Dr. Smith",
          "specialization": "Cardiology",
          "profilePicture": "https://example.com/doctor.jpg"
        },
        "appointmentDate": "2023-07-10T14:30:00.000Z",
        "duration": 30,
        "type": "consultation",
        "status": "scheduled",
        "reason": "Regular checkup",
        "isVirtual": false
      }
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "pages": 1
  }
}
```

## Update Appointment

**PUT** `/appointments/:id`

Update appointment details.

### Request Body

```json
{
  "appointmentDate": "2023-07-10T15:00:00.000Z",
  "notes": "Updated notes"
}
```

## Cancel Appointment

**DELETE** `/appointments/:id`

Cancel an appointment.

### Response

```json
{
  "success": true,
  "message": "Appointment cancelled successfully"
}
```

---

# Users Endpoints

## Update Profile

**PUT** `/users/profile`

Update user profile information.

### Request Body

```json
{
  "name": "John Updated Doe",
  "phone": "+1234567899",
  "emergencyContact": {
    "name": "Jane Updated Doe",
    "phone": "+1234567898",
    "relationship": "spouse"
  },
  "preferences": {
    "notifications": {
      "email": false,
      "sms": true,
      "push": true
    }
  }
}
```

## Upload Profile Picture

**POST** `/users/avatar`

Upload user profile picture.

### Request

```
Content-Type: multipart/form-data

avatar: [image file]
```

### Response

```json
{
  "success": true,
  "message": "Profile picture updated successfully",
  "data": {
    "profilePicture": "https://example.com/uploads/avatar_64a1b2c3d4e5f6789012345.jpg"
  }
}
```

## Get Doctors

**GET** `/users/doctors`

Get list of available doctors.

### Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| page | number | Page number | 1 |
| limit | number | Doctors per page | 10 |
| specialization | string | Filter by specialization | - |
| search | string | Search by name | - |

### Response

```json
{
  "success": true,
  "message": "Doctors retrieved successfully",
  "data": {
    "doctors": [
      {
        "_id": "64a1b2c3d4e5f6789012347",
        "name": "Dr. Smith",
        "email": "dr.smith@example.com",
        "specialization": "Cardiology",
        "experience": 10,
        "rating": 4.8,
        "profilePicture": "https://example.com/doctor.jpg",
        "availability": {
          "monday": ["09:00", "17:00"],
          "tuesday": ["09:00", "17:00"]
        }
      }
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

# Real-time Features

## WebSocket Connection

Connect to WebSocket for real-time updates:

```javascript
const socket = io('ws://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Listen for health data updates
socket.on('healthDataUpdate', (data) => {
  console.log('New health data:', data);
});

// Listen for appointment notifications
socket.on('appointmentNotification', (data) => {
  console.log('Appointment update:', data);
});

// Send real-time health data
socket.emit('healthDataStream', {
  heartRate: 75,
  timestamp: new Date().toISOString()
});
```

## WebSocket Events

### Client to Server Events

| Event | Description | Payload |
|-------|-------------|----------|
| `healthDataStream` | Send real-time health data | `{ heartRate: number, timestamp: string }` |
| `joinRoom` | Join a specific room | `{ roomId: string }` |
| `leaveRoom` | Leave a room | `{ roomId: string }` |

### Server to Client Events

| Event | Description | Payload |
|-------|-------------|----------|
| `healthDataUpdate` | Real-time health data update | `{ userId: string, data: object, timestamp: string }` |
| `appointmentNotification` | Appointment updates | `{ type: string, appointment: object }` |
| `emergencyAlert` | Emergency notifications | `{ userId: string, alert: object, severity: string }` |
| `systemNotification` | System-wide notifications | `{ message: string, type: string }` |

---

# File Upload

## Upload Health Document

**POST** `/health-records/:id/attachments`

Upload attachment to a health record.

### Request

```
Content-Type: multipart/form-data

file: [document file]
type: "lab_result" | "prescription" | "image" | "report"
description: "Optional description"
```

### Response

```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "attachment": {
      "_id": "64a1b2c3d4e5f6789012349",
      "filename": "lab_results.pdf",
      "originalName": "Lab Results - July 2023.pdf",
      "url": "https://example.com/uploads/lab_results_64a1b2c3d4e5f6789012349.pdf",
      "type": "lab_result",
      "size": 1024576,
      "description": "Blood test results",
      "uploadedAt": "2023-07-03T10:30:00.000Z"
    }
  }
}
```

### File Restrictions

- **Maximum file size**: 10MB
- **Allowed types**: PDF, DOC, DOCX, JPG, JPEG, PNG, GIF
- **Security**: All files are scanned for malware

---

# Error Handling

## Validation Errors

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "type": "ValidationError",
    "details": [
      {
        "field": "email",
        "message": "Please provide a valid email address",
        "value": "invalid-email"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters long",
        "value": "short"
      }
    ]
  }
}
```

## Authentication Errors

```json
{
  "success": false,
  "message": "Authentication failed",
  "error": {
    "type": "AuthenticationError",
    "code": "INVALID_TOKEN",
    "message": "The provided token is invalid or expired"
  }
}
```

## Rate Limit Errors

```json
{
  "success": false,
  "message": "Too many requests",
  "error": {
    "type": "RateLimitError",
    "retryAfter": 900,
    "limit": 100,
    "remaining": 0,
    "resetTime": "2023-07-03T11:00:00.000Z"
  }
}
```

---

# SDK Examples

## JavaScript/Node.js

```javascript
const axios = require('axios');

class HealthAPI {
  constructor(baseURL, token) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async getHealthRecords(params = {}) {
    const response = await this.client.get('/health-records', { params });
    return response.data;
  }

  async createHealthRecord(data) {
    const response = await this.client.post('/health-records', data);
    return response.data;
  }

  async getProfile() {
    const response = await this.client.get('/auth/profile');
    return response.data;
  }
}

// Usage
const api = new HealthAPI('http://localhost:5000/api', 'your-jwt-token');

// Get health records
api.getHealthRecords({ page: 1, limit: 10 })
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

## Python

```python
import requests
from typing import Dict, Any, Optional

class HealthAPI:
    def __init__(self, base_url: str, token: str):
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json'
        }
    
    def get_health_records(self, params: Optional[Dict] = None) -> Dict[str, Any]:
        response = requests.get(
            f'{self.base_url}/health-records',
            headers=self.headers,
            params=params or {}
        )
        response.raise_for_status()
        return response.json()
    
    def create_health_record(self, data: Dict[str, Any]) -> Dict[str, Any]:
        response = requests.post(
            f'{self.base_url}/health-records',
            headers=self.headers,
            json=data
        )
        response.raise_for_status()
        return response.json()

# Usage
api = HealthAPI('http://localhost:5000/api', 'your-jwt-token')

# Get health records
records = api.get_health_records({'page': 1, 'limit': 10})
print(records)
```

---

# Testing

## Postman Collection

Import the Postman collection for easy API testing:

```json
{
  "info": {
    "name": "Health Management System API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{jwt_token}}",
        "type": "string"
      }
    ]
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "jwt_token",
      "value": ""
    }
  ]
}
```

## cURL Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "password": "SecurePassword123!",
    "phone": "+1234567890",
    "dateOfBirth": "1990-01-15",
    "gender": "male"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePassword123!"
  }'
```

### Get Health Records

```bash
curl -X GET "http://localhost:5000/api/health-records?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Health Record

```bash
curl -X POST http://localhost:5000/api/health-records \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recordDate": "2023-07-03T10:30:00.000Z",
    "recordType": "routine_checkup",
    "vitals": {
      "heartRate": 72,
      "bloodPressure": {
        "systolic": 120,
        "diastolic": 80
      },
      "temperature": 98.6
    },
    "notes": "Regular checkup - all vitals normal"
  }'
```

---

# Changelog

## Version 1.0.0 (2023-07-03)

- Initial API release
- Authentication endpoints
- Health records management
- Appointments system
- Real-time WebSocket support
- File upload functionality
- Comprehensive error handling
- Rate limiting implementation

---

# Support

For API support and questions:

- **Documentation**: [https://docs.healthsystem.com](https://docs.healthsystem.com)
- **Email**: api-support@healthsystem.com
- **GitHub Issues**: [https://github.com/your-org/health-system/issues](https://github.com/your-org/health-system/issues)
- **Status Page**: [https://status.healthsystem.com](https://status.healthsystem.com)

---

*Last updated: July 3, 2023*
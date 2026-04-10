# API Documentation

## Overview

Complete REST API documentation for the DDoS Detection System. All endpoints use JSON for request/response bodies and require JWT authentication (except login).

## Base URL

```
http://localhost:5000
```

## Authentication

### JWT Token

All protected endpoints require a JWT token in the request header:

```
Authorization: Bearer <your_jwt_token>
```

### Token Structure

```json
{
  "username": "admin",
  "iat": 1712296800,
  "exp": 1712903200
}
```

## Response Format

### Success Response

All successful responses follow this format:

```json
{
  "status": "success",
  "data": {},
  "message": "Operation successful",
  "timestamp": "2024-04-05T12:30:00Z"
}
```

### Error Response

```json
{
  "status": "error",
  "error": "error_code",
  "message": "Detailed error message",
  "timestamp": "2024-04-05T12:30:00Z"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid JWT |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource not found |
| 500 | Server Error - Internal error |

## Endpoints

### Authentication Endpoints

#### 1. Login

**Endpoint**: `POST /login`

**Description**: Authenticate user and receive JWT token

**Authentication**: No (optional)

**Request Body**:
```json
{
  "username": "admin",
  "password": "your_password"
}
```

**Response** (200):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 604800
}
```

**Error Response** (401):
```json
{
  "status": "error",
  "error": "invalid_credentials",
  "message": "Invalid username or password"
}
```

**Example cURL**:
```bash
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password123"
  }'
```

**Example Python**:
```python
import requests

response = requests.post('http://localhost:5000/login', json={
    'username': 'admin',
    'password': 'password123'
})
token = response.json()['access_token']
```

---

### Dashboard Endpoints

#### 2. Get Dashboard

**Endpoint**: `GET /dashboard`

**Description**: Retrieve authenticated user's dashboard data

**Authentication**: Required (JWT)

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Response** (200):
```json
{
  "user_id": 1,
  "username": "admin",
  "email": "admin@example.com",
  "roles": ["Admin"],
  "dashboard_data": {
    "total_attacks": 42,
    "active_threats": 3,
    "network_status": "normal"
  }
}
```

**Error Response** (401):
```json
{
  "status": "error",
  "error": "unauthorized",
  "message": "Missing or invalid JWT token"
}
```

**Example cURL**:
```bash
curl -X GET http://localhost:5000/dashboard \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Example Python**:
```python
headers = {'Authorization': f'Bearer {token}'}
response = requests.get('http://localhost:5000/dashboard', headers=headers)
```

---

### Data Endpoints

#### 3. Get Network Traffic Data

**Endpoint**: `GET /data`

**Description**: Retrieve real-time network traffic data

**Authentication**: Required (JWT)

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| limit | integer | Maximum results (default: 100) |
| offset | integer | Pagination offset (default: 0) |
| timerange | string | Time range (1h, 24h, 7d, 30d) |
| filter | string | Filter criteria |

**Response** (200):
```json
{
  "data": [
    {
      "flow_id": "flow_001",
      "source_ip": "192.168.1.100",
      "destination_ip": "10.0.0.1",
      "packet_count": 1500,
      "bytes_transferred": 250000,
      "duration": 45,
      "protocol": "TCP",
      "is_attack": false,
      "confidence": 0.15,
      "timestamp": "2024-04-05T12:30:00Z"
    }
  ],
  "total_count": 5000,
  "page": 1,
  "per_page": 100
}
```

**Example cURL**:
```bash
curl -X GET "http://localhost:5000/data?limit=50&timerange=24h" \
  -H "Authorization: Bearer <jwt_token>"
```

---

### Anomaly Detection Endpoints

#### 4. Detect Anomalies

**Endpoint**: `POST /detect_anomalies`

**Description**: Run anomaly detection on provided traffic data

**Authentication**: Required (JWT)

**Request Body**:
```json
{
  "traffic_data": [
    {
      "packet_count": 5000,
      "bytes_transferred": 1000000,
      "duration": 120,
      "protocol": "TCP",
      "source_port": 443,
      "destination_port": 80
    }
  ]
}
```

**Response** (200):
```json
{
  "results": [
    {
      "index": 0,
      "is_anomaly": true,
      "confidence": 0.92,
      "risk_score": 8.5,
      "classification": "DDoS",
      "suggested_action": "block"
    }
  ],
  "summary": {
    "total_analyzed": 1,
    "anomalies_found": 1,
    "average_confidence": 0.92
  }
}
```

**Example cURL**:
```bash
curl -X POST http://localhost:5000/detect_anomalies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt_token>" \
  -d '{
    "traffic_data": [{
      "packet_count": 5000,
      "bytes_transferred": 1000000,
      "duration": 120,
      "protocol": "TCP"
    }]
  }'
```

---

### Reporting Endpoints

#### 5. Generate Attack Report

**Endpoint**: `POST /report`

**Description**: Generate comprehensive attack report

**Authentication**: Required (JWT)

**Request Body**:
```json
{
  "start_date": "2024-04-01",
  "end_date": "2024-04-05",
  "report_type": "summary",
  "include_details": true
}
```

**Response** (200):
```json
{
  "report_id": "report_001",
  "title": "DDoS Attack Report",
  "period": {
    "start": "2024-04-01T00:00:00Z",
    "end": "2024-04-05T23:59:59Z"
  },
  "summary": {
    "total_attacks": 42,
    "attack_types": {
      "volumetric": 15,
      "protocol": 20,
      "application": 7
    },
    "blocked_ips": 234,
    "affected_services": 5
  },
  "recommendations": [
    "Increase bandwidth capacity",
    "Implement rate limiting",
    "Deploy DDoS mitigation service"
  ]
}
```

---

### Alert Endpoints

#### 6. Get Active Alerts

**Endpoint**: `GET /alert`

**Description**: Retrieve active security alerts

**Authentication**: Required (JWT)

**Query Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| severity | string | alert, warning, critical |
| limit | integer | Maximum results |

**Response** (200):
```json
{
  "alerts": [
    {
      "alert_id": "alert_001",
      "severity": "critical",
      "title": "High-Volume DDoS Attack Detected",
      "description": "Volumetric attack from multiple sources",
      "source_ips": ["203.0.113.45", "203.0.113.46"],
      "timestamp": "2024-04-05T12:30:00Z",
      "status": "open"
    }
  ],
  "total_active": 3
}
```

**Example Python**:
```python
response = requests.get(
    'http://localhost:5000/alert?severity=critical',
    headers={'Authorization': f'Bearer {token}'}
)
alerts = response.json()['alerts']
```

---

#### 7. Create Alert

**Endpoint**: `POST /alert`

**Description**: Create a new security alert

**Authentication**: Required (JWT)

**Request Body**:
```json
{
  "title": "Suspicious Traffic Pattern",
  "description": "Unusual traffic detected from IP",
  "severity": "warning",
  "source_ip": "192.168.1.50",
  "auto_block": false
}
```

**Response** (201):
```json
{
  "alert_id": "alert_002",
  "status": "created"
}
```

---

### Blacklist Endpoints

#### 8. Get IP Blacklist

**Endpoint**: `GET /blacklist`

**Description**: Retrieve current IP blacklist

**Authentication**: Required (JWT)

**Response** (200):
```json
{
  "blacklist": [
    {
      "ip": "203.0.113.45",
      "reason": "DDoS source",
      "added_date": "2024-04-05T10:00:00Z",
      "last_attack": "2024-04-05T12:30:00Z",
      "attack_count": 15
    }
  ],
  "total_blocked": 234
}
```

---

#### 9. Add IP to Blacklist

**Endpoint**: `POST /blacklist`

**Description**: Block an IP address

**Authentication**: Required (JWT)

**Request Body**:
```json
{
  "ip": "203.0.113.50",
  "reason": "Suspicious activity",
  "temporary": false,
  "duration_hours": null
}
```

**Response** (201):
```json
{
  "status": "blocked",
  "ip": "203.0.113.50"
}
```

---

#### 10. Remove IP from Blacklist

**Endpoint**: `DELETE /blacklist/<ip>`

**Description**: Unblock an IP address

**Authentication**: Required (JWT)

**Response** (200):
```json
{
  "status": "unblocked",
  "ip": "203.0.113.50"
}
```

---

### Monitoring Endpoints

#### 11. Get Traffic Visualization Data

**Endpoint**: `GET /traffic-visualization`

**Description**: Get data for real-time visualization

**Authentication**: Required (JWT)

**Response** (200):
```json
{
  "traffic_graph": {
    "timestamp": "2024-04-05T12:30:00Z",
    "incoming_packets": 50000,
    "outgoing_packets": 45000,
    "total_bytes": 500000
  },
  "top_protocols": [
    {"protocol": "TCP", "percentage": 60},
    {"protocol": "UDP", "percentage": 30},
    {"protocol": "ICMP", "percentage": 10}
  ]
}
```

---

#### 12. Get Traffic Monitoring

**Endpoint**: `GET /Traffic_Monitoring`

**Description**: Comprehensive traffic monitoring data

**Authentication**: Required (JWT)

**Response** (200):
```json
{
  "network_health": "normal",
  "active_connections": 1250,
  "peak_traffic": {
    "time": "2024-04-05T11:30:00Z",
    "bandwidth": 150000
  },
  "threat_level": "low"
}
```

---

## WebSocket Events

Real-time updates are pushed via WebSocket using Socket.IO:

### Connection

```javascript
const socket = io('http://localhost:5000');

socket.on('connect', () => {
  console.log('Connected to server');
});
```

### Real-Time Traffic Update

```javascript
socket.on('traffic_update', (data) => {
  console.log('New traffic data:', data);
  // Update dashboard in real-time
});
```

### Alert Event

```javascript
socket.on('alert', (alert) => {
  console.log('New alert:', alert);
  // Show notification
});
```

### Anomaly Detection Event

```javascript
socket.on('anomaly_detected', (anomaly) => {
  console.log('Anomaly detected:', anomaly);
  // Trigger action
});
```

---

## Rate Limiting

API calls are rate limited per user:

| Endpoint | Limit | Window |
|----------|-------|--------|
| /login | 5 | 60s |
| /data | 100 | 60s |
| /report | 10 | 3600s |
| Other | 50 | 60s |

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1712304600
```

---

## Error Codes

| Code | Message |
|------|---------|
| INVALID_CREDENTIALS | Username or password incorrect |
| MISSING_JWT | JWT token not provided |
| EXPIRED_JWT | JWT token expired |
| UNAUTHORIZED_ROLE | User role insufficient |
| INVALID_INPUT | Request data invalid |
| DATABASE_ERROR | Database operation failed |
| NOT_FOUND | Resource not found |
| CONFLICT | Resource already exists |

---

## Examples

### Complete Login & Request Flow

```python
import requests

# 1. Login to get token
login_response = requests.post('http://localhost:5000/login', json={
    'username': 'admin',
    'password': 'password123'
})
token = login_response.json()['access_token']

# 2. Use token for subsequent requests
headers = {'Authorization': f'Bearer {token}'}

# 3. Get dashboard
dashboard = requests.get('http://localhost:5000/dashboard', headers=headers)
print(dashboard.json())

# 4. Get traffic data
traffic = requests.get('http://localhost:5000/data?limit=50', headers=headers)
print(traffic.json())

# 5. Detect anomalies
anomalies = requests.post('http://localhost:5000/detect_anomalies', 
    headers=headers,
    json={'traffic_data': [...]}
)
print(anomalies.json())
```

---

## API Versioning

Current API Version: **1.0.0**

Future versions will be accessible at `/api/v2/`, etc.

---

## CORS Policy

Allowed origins (configurable in .env):
- `http://localhost:3000`
- `http://localhost:5000`
- Production domain (configured)

---

## API Changelog

### Version 1.0.0 (2024-04-05)
- Initial API release
- 12 core endpoints
- JWT authentication
- Real-time WebSocket support

---

## Support

For API issues:
1. Check error message and error code
2. Verify JWT token expiration
3. Check request format matches documentation
4. Review logs in `attack_logs.txt`
5. Contact support team

---

Last Updated: 2024-04-05

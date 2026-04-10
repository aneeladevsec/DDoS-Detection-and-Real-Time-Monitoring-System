# System Architecture

## Overview

The DDoS Detection System is built on a layered architecture with separation of concerns between frontend, backend, and data layers.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ Dashboard│ │ Analytics│ │Monitoring│ │ Alerts   │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│        HTML/CSS/JavaScript with WebSocket Support          │
└─────────────────────────────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   FLASK WEB FRAMEWORK                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                  ROUTE HANDLERS                       │   │
│  │  ├─ Authentication (/login)                         │   │
│  │  ├─ Dashboard (/dashboard)                          │   │
│  │  ├─ Traffic Visualization (/traffic-visualization)  │   │
│  │  ├─ Anomaly Detection (/detect_anomalies)           │   │
│  │  ├─ Reporting (/report)                             │   │
│  │  ├─ Alerts (/alert)                                 │   │
│  │  └─ Data APIs (/data)                               │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │ JWT Auth │  │SocketIO  │  │   CORS   │                   │
│  │ Manager  │  │ Events   │  │ Handler  │                   │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 BUSINESS LOGIC LAYER                         │
│  ┌────────────────────────────────────────────────────┐    │
│  │            MODELS & DATA PROCESSING               │    │
│  │  ├─ User Model (Authentication)                   │    │
│  │  ├─ Role Model (Authorization)                    │    │
│  │  ├─ Data Preprocessing (pp.py)                    │    │
│  │  └─ Traffic Feature Engineering                   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌────────────────────────────────────────────────────┐    │
│  │        MACHINE LEARNING ENGINE                    │    │
│  │  ├─ Model Loading (best_model.pkl)                │    │
│  │  ├─ Feature Extraction                            │    │
│  │  ├─ Real-time Classification                      │    │
│  │  └─ Anomaly Scoring                               │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│               DATA PERSISTENCE LAYER                         │
│  ┌──────────────────┐      ┌──────────────────┐            │
│  │   FIREBASE (RT)  │      │ MSSQL DATABASE   │            │
│  │  ├─ Primary DB   │      │ ├─ Users         │            │
│  │  ├─ Secondary DB │      │ ├─ Roles         │            │
│  │  └─ Traffic Data │      │ ├─ Audit Logs    │            │
│  │                  │      │ └─ Configurations│            │
│  └──────────────────┘      └──────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Client Layer (Frontend)

**Technologies**: HTML5, CSS3, JavaScript, Font Awesome

**Components**:
- **Dashboard** (`index.html`) - Main admin interface
- **Traffic Visualization** - Real-time traffic charts
- **Anomaly Detection** - ML-based detection interface
- **Alert Management** - Alert configuration and history
- **Reporting** - Attack reports and analytics
- **Traffic Monitoring** - Live network monitoring

**Features**:
- Real-time updates via WebSocket
- Responsive design
- Interactive charts
- Form validations
- Token-based authentication

### 2. Flask Application Layer

**Core Files**:
- `app.py` - Main application with routes
- `app_factory.py` - Flask app factory pattern
- `routes.py` - Additional route definitions
- `run.py` - Application entry point

**Key Components**:

#### Application Factory
```python
create_app()
  ├─ Flask instance creation
  ├─ Configuration loading
  ├─ JWT initialization
  └─ Blueprint registration
```

#### Route handlers
- **Authentication**: `/login` endpoint with JWT token generation
- **Dashboard**: Protected route requiring JWT
- **Data Endpoints**: Traffic data retrieval
- **Template Rendering**: Dynamic HTML rendering

#### Middleware & Extensions
- **JWT Manager**: Token validation and user identification
- **SocketIO**: WebSocket communication
- **CORS**: Cross-origin request handling
- **Blueprints**: Modular route organization

### 3. Business Logic Layer

#### Authentication & Authorization
- **User Model**: Database-backed user management
- **Role Model**: Role-based access control (Admin, User)
- **JWT Tokens**: Stateless authentication

#### Data Processing
- **Preprocessing Module** (`pp.py`): Data cleaning and transformation
- **Feature Engineering**: Traffic pattern extraction
- **Data Validation**: Input sanitization

#### Machine Learning Pipeline
- **Model Loading**: Pre-trained scikit-learn model (Logistic Regression)
- **Real-time Classification**: Traffic classification on-the-fly
- **Anomaly Scoring**: Probability calculations for detection confidence
- **Pattern Recognition**: Multi-feature analysis

### 4. Data Persistence Layer

#### Firebase Realtime Database
**Primary Database**:
- Host: `ddos-real-time-deduction-default-rtdb.firebaseio.com`
- Purpose: Live traffic data, real-time updates

**Secondary Database**:
- Host: `ddos-real-time-deduction-secondary-rtdb.firebaseio.com`
- Purpose: Redundancy and failover

**Data Structure**:
```
network_traffic/
  ├─ flow_1/
  │  ├─ source_ip
  │  ├─ destination_ip
  │  ├─ packet_count
  │  ├─ bytes_transferred
  │  └─ timestamp
  └─ flow_2/
     └─ ...
```

#### MSSQL Database
**Tables**:
- `user` - User accounts and credentials
- `role` - Role definitions
- `roles_users` - User-role associations
- `audit_logs` - System audit trail
- `attack_logs` - Attack detection records

### 5. Security Architecture

#### Authentication Flow
```
User Input (username/password)
           ▼
Password Validation
           ▼
JWT Token Generation
           ▼
Token Sent to Client
           ▼
Client Stores Token
           ▼
Token Included in API Requests
           ▼
Token Validation on Server
           ▼
Access Granted/Denied
```

#### Authorization
- JWT payload carries user identity
- Role-based access control (RBAC)
- Route decorators check permissions

#### Data Protection
- Credentials stored in JSON files (Firebase)
- CORS configured for trusted origins
- IP blacklist implementation
- SQL injection prevention through ORM

## Data Flow Architecture

### Real-Time Traffic Flow
```
Network Traffic
     ▼
SocketIO Listener
     ▼
Data Preprocessing (pp.py)
     ▼
Feature Extraction
     ▼
ML Model (best_model.pkl)
     ▼
Classification (DDoS/Normal)
     ▼
Firebase DB Update
     ▼
WebSocket Broadcast to Clients
     ▼
Dashboard Update
```

### API Call Flow
```
Client Request + JWT Token
     ▼
Flask Router
     ▼
JWT Validation
     ▼
Route Handler
     ▼
Business Logic
     ▼
Database Query
     ▼
Response Creation
     ▼
JSON Response + Status Code
     ▼
Client Receives & Updates UI
```

## Design Patterns

### 1. Factory Pattern
**Location**: `app_factory.py`
```python
def create_app():
    app = Flask(__name__)
    jwt = JWTManager(app)
    return app, jwt
```

### 2. Blueprint Pattern
**Location**: `routes.py`
```python
main = Blueprint('main', __name__)
@main.route('/dashboard')
def dashboard():
    ...
```

### 3. Singleton Pattern
**Firebase Apps**: Initialized once and reused
```python
default_app = firebase_admin.initialize_app(cred_default)
secondary_app = firebase_admin.initialize_app(cred_secondary, name='secondary')
```

### 4. MVC Pattern
- **Model**: User, Role classes in `models.py`
- **View**: HTML templates using Jinja2
- **Controller**: Route handlers in `app.py` and `routes.py`

## Configuration Management

**Files**:
- `config.py` - Application configuration
- `app_config.py` - Alternative config
- Credentials files for Firebase

**Key Settings**:
- JWT Secret Keys
- Database URLs
- API endpoints
- Security parameters

## Logging & Monitoring

**Attack Logs** (`attack_logs.txt`):
- Real-time attack detection logs
- Format: `timestamp:level:message`
- Used for audit trails and analysis

## Scalability Considerations

### Horizontal Scaling
- StateLess Flask application (no server sessions)
- JWT tokens enable load balancing
- Firebase handles database distribution

### Vertical Scaling
- Efficient ML model (LogisticRegression)
- Pandas/NumPy for fast processing
- Joblib for model serialization

## Performance Optimization

1. **ML Model**: Pre-trained, fast classification
2. **Caching**: In-memory model loading
3. **Async Processing**: SocketIO async mode with gevent
4. **Real-time Updates**: WebSocket reduces polling overhead

## Deployment Architecture

```
┌─────────────────┐
│  Load Balancer  │
└────────┬────────┘
         │
   ┌─────┴─────┐
   ▼           ▼
┌─────────┐ ┌─────────┐
│ Flask 1 │ │ Flask 2 │
│Instance │ │Instance │
└────┬────┘ └────┬────┘
     │           │
     └─────┬─────┘
           ▼
    ┌──────────────┐
    │  Firebase DB │
    │ (Replicated) │
    └──────────────┘
```

## Integration Points

1. **Firebase**: Real-time traffic data
2. **MSSQL**: User and audit data
3. **ML Model**: Attack detection
4. **WebSocket**: Live client updates
5. **SMTP**: Email alerts (optional)

## Error Handling

- Try-catch blocks in route handlers
- Firebase fallback between primary and secondary
- Graceful degradation on API failure
- User-friendly error messages

## Future Architecture Improvements

- Microservices for scalability
- API Gateway for request routing
- Message queue for async processing
- Event streaming for real-time data
- Container orchestration (Kubernetes)

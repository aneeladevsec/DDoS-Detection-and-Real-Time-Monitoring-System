# Database Documentation

## Overview

The DDoS Detection System uses a dual-database architecture combining Firebase (real-time data) and MSSQL (user management and audit logs).

---

## Database Architecture

```
┌──────────────────────────────────────────────┐
│        DDoS Detection System Databases        │
├──────────────────────────────────────────────┤
│                                               │
│  Primary Data Store:                         │
│  ┌────────────────────────────────────────┐ │
│  │    Firebase Realtime Database          │ │
│  │  (Network Traffic & Real-Time Data)    │ │
│  └────────────────────────────────────────┘ │
│                                               │
│  Secondary Data Store:                       │
│  ┌────────────────────────────────────────┐ │
│  │    MSSQL Database                      │ │
│  │  (Users, Roles, Audit Logs)            │ │
│  └────────────────────────────────────────┘ │
│                                               │
│  Backup/Failover:                           │
│  ┌────────────────────────────────────────┐ │
│  │    Firebase Secondary Instance         │ │
│  │  (Redundancy & Failover)               │ │
│  └────────────────────────────────────────┘ │
│                                               │
└──────────────────────────────────────────────┘
```

---

## Firebase Realtime Database

### Configuration

#### Primary Database
- **Project**: `ddos-real-time-deduction-default`
- **URL**: `https://ddos-real-time-deduction-default-rtdb.firebaseio.com`
- **Credentials File**: `credentials.json`

#### Secondary Database (Failover)
- **Project**: `ddos-real-time-deduction-secondary`
- **URL**: `https://ddos-real-time-deduction-secondary-rtdb.firebaseio.com`
- **Credentials File**: `credentials_secondary.json`

### Database Schema

```json
{
  "network_traffic": {
    "flow_001": {
      "source_ip": "192.168.1.100",
      "destination_ip": "10.0.0.1",
      "source_port": 54321,
      "destination_port": 443,
      "protocol": "TCP",
      "packet_count": 1500,
      "bytes_transferred": 250000,
      "duration_seconds": 45,
      "packets_per_second": 33,
      "bytes_per_second": 5556,
      "is_attack": false,
      "confidence_score": 0.15,
      "timestamp": "2024-04-05T12:30:00Z",
      "ttl": 86400
    },
    "flow_002": {
      "source_ip": "203.0.113.45",
      "destination_ip": "192.168.1.0",
      "source_port": 12345,
      "destination_port": 80,
      "protocol": "UDP",
      "packet_count": 150000,
      "bytes_transferred": 50000000,
      "duration_seconds": 30,
      "packets_per_second": 5000,
      "bytes_per_second": 1666667,
      "is_attack": true,
      "confidence_score": 0.95,
      "attack_type": "volumetric",
      "timestamp": "2024-04-05T12:31:00Z",
      "ttl": 86400
    }
  },
  
  "alerts": {
    "alert_001": {
      "type": "attack_detected",
      "severity": "critical",
      "title": "High-Volume DDoS Attack",
      "description": "Volumetric attack detected",
      "source_ip": "203.0.113.45",
      "attack_rate": "150000 pps",
      "confidence": 0.98,
      "status": "open",
      "created_at": "2024-04-05T12:30:00Z",
      "acknowledged_at": null,
      "actions": ["auto_blocked", "admin_notified"]
    }
  },
  
  "attack_summary": {
    "daily_2024_04_05": {
      "total_attacks": 42,
      "total_packets": 15000000,
      "total_bytes": 5000000000,
      "unique_sources": 234,
      "blocked_ips": 180,
      "peak_rate": "250000 pps",
      "peak_time": "2024-04-05T14:30:00Z"
    }
  }
}
```

### Data Types & Field Descriptions

#### Traffic Flow Record

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| source_ip | String | Source IP address | "192.168.1.100" |
| destination_ip | String | Destination IP address | "10.0.0.1" |
| source_port | Integer | Source port number | 54321 |
| destination_port | Integer | Destination port | 443 |
| protocol | String | Protocol type | "TCP", "UDP", "ICMP" |
| packet_count | Integer | Total packets | 1500 |
| bytes_transferred | Integer | Total bytes | 250000 |
| duration_seconds | Integer | Flow duration | 45 |
| is_attack | Boolean | Attack classification | true/false |
| confidence_score | Float | Detection confidence | 0.95 |
| timestamp | ISO8601 | Record timestamp | "2024-04-05T12:30:00Z" |
| ttl | Integer | Time to live (seconds) | 86400 |

#### Alert Record

| Field | Type | Description |
|-------|------|-------------|
| type | String | Alert type |
| severity | String | Critical/High/Warning/Info |
| title | String | Alert title |
| description | String | Detailed description |
| source_ip | String | Source IP |
| attack_rate | String | Attack rate (pps/bps) |
| confidence | Float | Confidence 0-1 |
| status | String | open/acknowledged/resolved |
| created_at | ISO8601 | Creation time |
| acknowledged_at | ISO8601 | Acknowledgment time |
| actions | Array | Actions taken |

### Indexes

```javascript
{
  ".read": "auth != null",
  ".write": "auth != null",
  "network_traffic": {
    ".indexOn": ["timestamp", "source_ip", "is_attack"]
  },
  "alerts": {
    ".indexOn": ["timestamp", "severity", "status"]
  }
}
```

### Security Rules

```javascript
{
  "rules": {
    "network_traffic": {
      ".read": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      ".write": "root.child('users').child(auth.uid).child('role').val() === 'admin'",
      "$flow": {
        ".read": true,
        ".validate": "newData.hasChildren(['source_ip', 'packet_count'])"
      }
    },
    "alerts": {
      ".read": "auth != null",
      ".write": "auth.uid !== null"
    }
  }
}
```

---

## MSSQL Database

### Configuration

**Connection String**:
```
Server=<server>;Database=<database>;User=<user>;Password=<password>;
```

**Connection Method** (ODBC):
```python
import pyodbc

connection_string = 'Driver={ODBC Driver 17 for SQL Server};Server=SERVER;Database=DDOS;UID=sa;PWD=password'
conn = pyodbc.connect(connection_string)
```

### Database Schema

#### 1. User Table

```sql
CREATE TABLE [dbo].[user] (
    id INT PRIMARY KEY IDENTITY(1,1),
    username VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255) NOT NULL,
    active BIT DEFAULT 1,
    confirmed_at DATETIME,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    last_login DATETIME
);
```

**Fields**:
| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INT | PK, Identity | User ID |
| username | VARCHAR(64) | NOT NULL, UNIQUE | Login username |
| email | VARCHAR(255) | UNIQUE | Email address |
| password | VARCHAR(255) | NOT NULL | Hashed password |
| active | BIT | DEFAULT 1 | Account active status |
| confirmed_at | DATETIME | | Email confirmation time |
| created_at | DATETIME | DEFAULT GETDATE() | Account creation time |
| updated_at | DATETIME | DEFAULT GETDATE() | Last update time |
| last_login | DATETIME | | Last login timestamp |

#### 2. Role Table

```sql
CREATE TABLE [dbo].[role] (
    id INT PRIMARY KEY IDENTITY(1,1),
    name VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE()
);
```

**Fields**:
| Field | Type | Description |
|-------|------|-------------|
| id | INT | Role ID |
| name | VARCHAR(80) | Role name (Admin, Analyst, Viewer) |
| description | VARCHAR(255) | Role description |
| created_at | DATETIME | Creation timestamp |

#### 3. User-Role Junction Table

```sql
CREATE TABLE [dbo].[roles_users] (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    assigned_at DATETIME DEFAULT GETDATE(),
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES [user](id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES [role](id) ON DELETE CASCADE
);
```

**Fields**:
| Field | Type | Description |
|-------|------|-------------|
| user_id | INT | Reference to user |
| role_id | INT | Reference to role |
| assigned_at | DATETIME | Role assignment time |

#### 4. Audit Log Table

```sql
CREATE TABLE [dbo].[audit_log] (
    id INT PRIMARY KEY IDENTITY(1,1),
    user_id INT,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    status VARCHAR(20),
    timestamp DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES [user](id) ON DELETE SET NULL
);
```

**Fields**:
| Field | Type | Description |
|-------|------|-------------|
| id | INT | Log entry ID |
| user_id | INT | User who performed action |
| action | VARCHAR(100) | Action type (create, update, delete) |
| resource | VARCHAR(100) | Resource affected |
| old_value | TEXT | Previous value |
| new_value | TEXT | New value |
| status | VARCHAR(20) | Success/Failure |
| timestamp | DATETIME | Event time |

#### 5. Attack Log Table

```sql
CREATE TABLE [dbo].[attack_log] (
    id INT PRIMARY KEY IDENTITY(1,1),
    source_ip VARCHAR(45),
    destination_ip VARCHAR(45),
    attack_type VARCHAR(50),
    packet_count INT,
    bytes_transferred INT,
    severity VARCHAR(20),
    confidence FLOAT,
    status VARCHAR(20),
    detected_at DATETIME,
    blocked_at DATETIME,
    resolved_at DATETIME,
    notes TEXT,
    FOREIGN KEY (destination_ip) REFERENCES [user](email) ON DELETE SET NULL
);
```

**Fields**:
| Field | Type | Description |
|-------|------|-------------|
| source_ip | VARCHAR(45) | Attacker IP |
| destination_ip | VARCHAR(45) | Target IP |
| attack_type | VARCHAR(50) | Attack classification |
| severity | VARCHAR(20) | Critical/High/Medium/Low |
| confidence | FLOAT | Detection confidence |
| status | VARCHAR(20) | open/blocked/resolved |
| detected_at | DATETIME | Detection time |

#### 6. Blacklist Table

```sql
CREATE TABLE [dbo].[blacklist] (
    id INT PRIMARY KEY IDENTITY(1,1),
    ip_address VARCHAR(45) NOT NULL UNIQUE,
    reason VARCHAR(255),
    added_by INT,
    added_date DATETIME DEFAULT GETDATE(),
    expires_at DATETIME,
    is_permanent BIT DEFAULT 0,
    attack_count INT DEFAULT 0,
    FOREIGN KEY (added_by) REFERENCES [user](id) ON DELETE SET NULL
);
```

---

### Indexes

```sql
-- Performance indexes
CREATE INDEX idx_user_username ON [user](username);
CREATE INDEX idx_user_email ON [user](email);
CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_timestamp ON audit_log(timestamp);
CREATE INDEX idx_attack_source ON attack_log(source_ip);
CREATE INDEX idx_attack_detected ON attack_log(detected_at);
CREATE INDEX idx_blacklist_ip ON blacklist(ip_address);
```

### Views

```sql
-- User with roles view
CREATE VIEW [dbo].[v_user_roles] AS
SELECT 
    u.id,
    u.username,
    u.email,
    u.active,
    STRING_AGG(r.name, ',') as roles
FROM [user] u
LEFT JOIN roles_users ru ON u.id = ru.user_id
LEFT JOIN [role] r ON ru.role_id = r.id
GROUP BY u.id, u.username, u.email, u.active;

-- Daily attack summary view
CREATE VIEW [dbo].[v_daily_attacks] AS
SELECT 
    CAST(detected_at AS DATE) as attack_date,
    COUNT(*) as total_attacks,
    SUM(packet_count) as total_packets,
    SUM(bytes_transferred) as total_bytes,
    COUNT(DISTINCT source_ip) as unique_sources,
    MAX(confidence) as max_confidence
FROM attack_log
GROUP BY CAST(detected_at AS DATE);
```

---

## Data Flow & Relationships

### Real-Time Data Flow
```
Network Traffic
    ↓
Firebase (network_traffic)
    ↓
ML Model Processing
    ↓
Classification Result
    ↓
If Attack → Create Alert (Firebase)
         → Log to MSSQL (attack_log)
         → Update Blacklist (MSSQL)
         → Notify Users
```

### User Authentication Flow
```
Login Request
    ↓
Query MSSQL user table
    ↓
Verify Credentials
    ↓
Query roles_users + role
    ↓
Generate JWT Token
    ↓
Return Token to Client
```

---

## Backup & Recovery

### Firebase Backup

**Automatic Backups**:
```bash
# Google Cloud provides automatic backups
# Recovery Point Objective: Point-in-time recovery
```

**Manual Export**:
```bash
firebase database:get / > backup.json
```

**Import**:
```bash
firebase database:set / < backup.json
```

### MSSQL Backup

```sql
-- Full database backup
BACKUP DATABASE [DDOS] 
TO DISK = 'C:\backups\DDOS_full.bak'
WITH INIT, COMPRESSION;

-- Transaction log backup
BACKUP LOG [DDOS] 
TO DISK = 'C:\backups\DDOS_log.trn'
WITH INIT;

-- Restore
RESTORE DATABASE [DDOS] 
FROM DISK = 'C:\backups\DDOS_full.bak'
WITH REPLACE, RECOVERY;
```

---

## Maintenance

### Data Retention Policy

```
Traffic Data: 90 days (configurable)
Alert Data: 180 days
Audit Logs: 1 year
Attack Logs: 2 years
Blacklist: No expiration (unless temporary)
```

### Cleanup Jobs

```sql
-- Remove old traffic data
DELETE FROM firebase_network_traffic 
WHERE timestamp < DATEADD(day, -90, GETDATE());

-- Archive old logs
ARCHIVE TABLE audit_log WHERE created_at < DATEADD(YEAR, -1, GETDATE());
```

---

## Performance Optimization

### Query Optimization

```sql
-- Use indexes for common queries
SELECT * FROM attack_log 
WHERE source_ip = '203.0.113.45' 
AND detected_at > DATEADD(DAY, -7, GETDATE());

-- Use views for complex queries
SELECT * FROM v_daily_attacks 
WHERE attack_date = CAST(GETDATE() AS DATE);

-- Batch operations
INSERT INTO attack_log (source_ip, attack_type, severity)
SELECT source_ip, attack_type, severity 
FROM staging_attacks;
```

### Firebase Optimization

```python
# Use direct references instead of scanning all data
# Good: Listen to specific node
ref.child("network_traffic").child(flow_id).on("value", callback)

# Avoid: Listening to entire tree
ref.on("value", callback)
```

---

## Replication & Failover

### Firebase Failover Logic

```python
try:
    # Try primary database
    ref = db.reference('network_traffic', app=default_app)
    data = ref.get()
except:
    # Failover to secondary
    ref = db.reference('network_traffic', app=secondary_app)
    data = ref.get()
```

### MSSQL Failover

```
Primary Server → Secondary Server (if primary fails)
```

---

## Monitoring & Alerting

### Database Health Checks

```python
def check_database_health():
    # Firebase connectivity
    try:
        ref.get()
        firebase_status = "healthy"
    except:
        firebase_status = "degraded"
    
    # MSSQL connectivity
    try:
        conn.execute("SELECT 1")
        mssql_status = "healthy"
    except:
        mssql_status = "degraded"
    
    return {firebase_status, mssql_status}
```

---

## Data Privacy & Security

- **Encryption**: Data encrypted in transit (SSL/TLS)
- **Access Control**: Role-based access to tables
- **Audit**: All access logged in audit_log
- **GDPR**: Data retention policies enforced
- **Compliance**: SOC 2 compliance features

---

Last Updated: 2024-04-05

# Environment Configuration Guide

## Overview

Complete guide to configuring environment variables for the DDoS Detection System.

---

## Environment Setup by Scope

### Development Environment

**File**: `.env.development`

```bash
# Flask Configuration
FLASK_APP=run.py
FLASK_ENV=development
DEBUG=True
TESTING=False

# Security (Use simple keys for development)
SECRET_KEY=development-secret-key-change-in-production
JWT_SECRET_KEY=jwt-development-secret-key-change-in-production

# Database
DATABASE_URL=sqlite:///ddos_dev.db
SQLALCHEMY_ECHO=True

# Firebase
FIREBASE_PROJECT_ID=ddos-real-time-deduction-default
FIREBASE_CRED_PATH=./credentials.json
FIREBASE_SECONDARY_CRED_PATH=./credentials_secondary.json

# Application
ALLOWED_HOSTS=localhost,127.0.0.1,*.local
CORS_ORIGINS=http://localhost:3000,http://localhost:5000

# Logging
LOGGING_LEVEL=DEBUG
LOG_FILE=development.log

# Development Tools
MOCK_DATA=True  # Use mock data instead of real Firebase
```

### Staging Environment

**File**: `.env.staging`

```bash
FLASK_APP=run.py
FLASK_ENV=staging
DEBUG=False
TESTING=False

SECRET_KEY=$(openssl rand -hex 32)
JWT_SECRET_KEY=$(openssl rand -hex 32)

DATABASE_URL=postgresql://user:password@staging-db.example.com:5432/ddos_staging

FIREBASE_PROJECT_ID=ddos-real-time-deduction-staging
FIREBASE_CRED_PATH=/var/app/credentials.json
FIREBASE_SECONDARY_CRED_PATH=/var/app/credentials_secondary.json

ALLOWED_HOSTS=staging.yourdomain.com
CORS_ORIGINS=https://staging.yourdomain.com

LOGGING_LEVEL=INFO
LOG_FILE=/var/log/ddos-detection/staging.log
LOG_MAX_SIZE=10485760
LOG_BACKUP_COUNT=10
```

### Production Environment

**File**: `.env.production` (Secure & Restricted)

```bash
FLASK_APP=run.py
FLASK_ENV=production
DEBUG=False
TESTING=False

# Use strong random keys (use AWS Secrets Manager, Azure Key Vault, or HashiCorp Vault)
SECRET_KEY=<secure-random-key-from-vault>
JWT_SECRET_KEY=<secure-random-key-from-vault>

# Production Database
DATABASE_URL=postgresql://prod_user:secure_password@prod-db.example.com:5432/ddos_prod

# Firebase Production Credentials
FIREBASE_PROJECT_ID=ddos-real-time-deduction-production
FIREBASE_CRED_PATH=/etc/ddos-detection/credentials.json
FIREBASE_SECONDARY_CRED_PATH=/etc/ddos-detection/credentials_secondary.json

# Production Domain
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com,api.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Production Logging
LOGGING_LEVEL=WARNING
LOG_FILE=/var/log/ddos-detection/app.log
LOG_MAX_SIZE=10485760
LOG_BACKUP_COUNT=30

# Performance Tuning
WORKERS=8
WORKER_CONNECTIONS=1000
```

---

## Environment Variables Reference

### Flask Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `FLASK_APP` | String | Yes | `run.py` | Flask application entry point |
| `FLASK_ENV` | String | Yes | `development` | Environment (development, staging, production) |
| `DEBUG` | Boolean | No | `False` | Enable debug mode (NEVER in production) |
| `TESTING` | Boolean | No | `False` | Enable testing mode |

### Security Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `SECRET_KEY` | String | Yes | - | Flask session secret (min 32 chars) |
| `JWT_SECRET_KEY` | String | Yes | - | JWT signing secret (min 32 chars) |
| `JWT_ALGORITHM` | String | No | `HS256` | JWT algorithm |
| `JWT_EXPIRATION_HOURS` | Integer | No | `24` | JWT token expiration (hours) |
| `SESSION_TIMEOUT_MINUTES` | Integer | No | `30` | Session timeout (minutes) |

### Database Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `DATABASE_URL` | String | Yes | - | Database connection URL |
| `SQLALCHEMY_POOL_SIZE` | Integer | No | `10` | Database connection pool size |
| `SQLALCHEMY_POOL_RECYCLE` | Integer | No | `3600` | Connection recycle time (seconds) |
| `SQLALCHEMY_POOL_PRE_PING` | Boolean | No | `True` | Test connections before using |

### Firebase Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `FIREBASE_PROJECT_ID` | String | Yes | - | Firebase Project ID |
| `FIREBASE_CRED_PATH` | String | Yes | - | Path to credentials.json |
| `FIREBASE_SECONDARY_CRED_PATH` | String | Yes | - | Path to secondary credentials |
| `FIREBASE_TIMEOUT` | Integer | No | `30` | Firebase request timeout (seconds) |
| `FIREBASE_RETRY_ATTEMPTS` | Integer | No | `3` | Firebase retry attempts |

### Application Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `ALLOWED_HOSTS` | String | Yes | - | Comma-separated list of allowed hosts |
| `CORS_ORIGINS` | String | Yes | - | Comma-separated list of CORS origins |
| `MAX_CONTENT_LENGTH` | Integer | No | `16777216` | Max request size (bytes) |
| `UPLOAD_FOLDER` | String | No | `./uploads` | Upload folder path |

### Logging Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `LOGGING_LEVEL` | String | No | `INFO` | Logging level (DEBUG, INFO, WARNING, ERROR) |
| `LOG_FILE` | String | No | `app.log` | Log file path |
| `LOG_MAX_SIZE` | Integer | No | `10485760` | Max log file size (bytes, 10MB) |
| `LOG_BACKUP_COUNT` | Integer | No | `10` | Number of backup log files |
| `SYSLOG_ENABLED` | Boolean | No | `False` | Enable syslog logging |

### Performance Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `WORKERS` | Integer | No | `4` | Number of Gunicorn workers |
| `WORKER_CONNECTIONS` | Integer | No | `1000` | Worker connection limit |
| `TIMEOUT` | Integer | No | `60` | Worker timeout (seconds) |
| `KEEP_ALIVE` | Integer | No | `2` | Keep-alive timeout (seconds) |
| `MAX_REQUESTS` | Integer | No | `1000` | Requests per worker before restart |

### Caching Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `CACHE_TYPE` | String | No | `simple` | Cache type (simple, redis, memcached) |
| `CACHE_REDIS_URL` | String | No | - | Redis connection URL |
| `CACHE_DEFAULT_TIMEOUT` | Integer | No | `300` | Default cache timeout (seconds) |

### Email Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `MAIL_SERVER` | String | No | - | SMTP server address |
| `MAIL_PORT` | Integer | No | `587` | SMTP port |
| `MAIL_USE_TLS` | Boolean | No | `True` | Use TLS encryption |
| `MAIL_USERNAME` | String | No | - | SMTP username |
| `MAIL_PASSWORD` | String | No | - | SMTP password |
| `MAIL_FROM` | String | No | - | Sender email address |

### Alert Configuration

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `ALERT_EMAIL_RECIPIENTS` | String | No | - | Comma-separated alert recipients |
| `SLACK_WEBHOOK_URL` | String | No | - | Slack webhook for alerts |
| `ALERT_THRESHOLD` | Float | No | `0.7` | Detection confidence threshold (0-1) |
| `AUTO_BLOCK_THRESHOLD` | Float | No | `0.95` | Auto-block confidence threshold |

### Feature Flags

| Variable | Type | Required | Default | Description |
|----------|------|----------|---------|-------------|
| `FEATURE_MOCK_DATA` | Boolean | No | `False` | Use mock data instead of real data |
| `FEATURE_AUTO_BLOCK` | Boolean | No | `True` | Enable automatic IP blocking |
| `FEATURE_EMAIL_ALERTS` | Boolean | No | `False` | Enable email alerts |
| `FEATURE_SLACK_ALERTS` | Boolean | No | `False` | Enable Slack alerts |

---

## Setup Instructions

### Step 1: Generate Secure Keys

```bash
# Generate random 32-byte hex strings
python3 -c "import secrets; print('SECRET_KEY=' + secrets.token_hex(32))"
python3 -c "import secrets; print('JWT_SECRET_KEY=' + secrets.token_hex(32))"

# Or using OpenSSL
openssl rand -hex 32
```

### Step 2: Create .env File

```bash
# Copy appropriate template
cp .env.example .env

# Edit with your values
nano .env  # or use your preferred editor
```

### Step 3: Set File Permissions

```bash
# Restrict access to .env file
chmod 600 .env

# Verify permissions
ls -la .env
```

### Step 4: Load Environment Variables

In your Python code:
```python
from dotenv import load_dotenv
import os

# Load from .env file
load_dotenv()

# Access variables
secret_key = os.getenv('SECRET_KEY')
debug_mode = os.getenv('DEBUG', 'False').lower() == 'true'
```

---

## Common Configurations

### Local Development

```bash
FLASK_ENV=development
DEBUG=True
DATABASE_URL=sqlite:///ddos_dev.db
CACHE_TYPE=simple
LOGGING_LEVEL=DEBUG
```

### Docker Deployment

```bash
FLASK_ENV=production
DEBUG=False
DATABASE_URL=postgresql://user:password@db:5432/ddos
CACHE_TYPE=redis
CACHE_REDIS_URL=redis://redis:6379/0
LOG_FILE=/var/log/ddos-detection/app.log
```

### AWS Deployment

```bash
FLASK_ENV=production
DATABASE_URL=postgresql://user:password@rds-endpoint.amazonaws.com:5432/ddos
CACHE_REDIS_URL=redis://elasticache-endpoint.amazonaws.com:6379/0
MAIL_SERVER=regions.amazonaws.com/...
LOG_FILE=/var/log/ddos-detection/app.log
```

### Heroku Deployment

```bash
# Set config vars
heroku config:set FLASK_ENV=production
heroku config:set SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_hex(32))")
heroku config:set DATABASE_URL=postgresql://...
heroku config:set LOG_FILE=/tmp/app.log
```

---

## Security Best Practices

✅ **DO**:
- Use strong random values for SECRET_KEY and JWT_SECRET_KEY
- Use a secrets vault (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault)
- Never commit .env to git
- Use different keys for each environment
- Rotate secrets regularly
- Restrict file permissions to 600
- Use HTTPS in production
- Validate all environment variables on startup

❌ **DON'T**:
- Hardcode secrets in source code
- Use same key across environments
- Share .env files via email or chat
- Commit credentials to version control
- Use predictable or weak keys
- Expose .env files publicly
- Leave DEBUG=True in production
- Ignore environment validation errors

---

## Validation

### .env Validator Script

```python
import os
from dotenv import load_dotenv

def validate_env():
    """Validate required environment variables"""
    load_dotenv()
    
    required_vars = [
        'FLASK_APP',
        'FLASK_ENV',
        'SECRET_KEY',
        'JWT_SECRET_KEY',
        'DATABASE_URL',
        'FIREBASE_PROJECT_ID',
        'ALLOWED_HOSTS',
        'CORS_ORIGINS'
    ]
    
    missing = []
    for var in required_vars:
        if not os.getenv(var):
            missing.append(var)
    
    if missing:
        print(f"ERROR: Missing required environment variables: {', '.join(missing)}")
        return False
    
    # Validate SECRET_KEY length
    secret_key = os.getenv('SECRET_KEY')
    if len(secret_key) < 32:
        print("ERROR: SECRET_KEY must be at least 32 characters")
        return False
    
    print("✓ All environment variables validated successfully")
    return True

if __name__ == '__main__':
    validate_env()
```

**Run validation**:
```bash
python validate_env.py
```

---

## Troubleshooting

### Issue: Environment Variable Not Found

```python
# Verify loading
print(os.getenv('VARIABLE_NAME'))

# Check .env exists and is readable
ls -la .env

# Check Python path
import sys
print(sys.path)
```

### Issue: Database Connection Failed

```bash
# Verify connection string format
# postgresql://user:password@host:port/database

# Test connection
psql postgresql://user:password@host:port/database
```

### Issue: Firebase Authentication Failed

```bash
# Verify credentials file exists
ls -la credentials.json

# Check JSON syntax
python -m json.tool credentials.json

# Test Firebase initialization
firebase-admin init
```

---

## Environment Variables Checklist

- [ ] FLASK_ENV is appropriate for deployment
- [ ] DEBUG is False in production
- [ ] SECRET_KEY is strong and random
- [ ] JWT_SECRET_KEY is strong and random
- [ ] Database connection string is correct
- [ ] Firebase credentials files exist and are accessible
- [ ] ALLOWED_HOSTS includes production domain
- [ ] CORS_ORIGINS is restrictive in production
- [ ] LOGGING_LEVEL is appropriate
- [ ] Email configuration is set (if using alerts)
- [ ] File permissions on .env are restricted (600)
- [ ] Environment variables are validated on startup

---

Last Updated: 2024-04-05

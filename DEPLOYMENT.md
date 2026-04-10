# Deployment Guide

## Overview

Comprehensive guide for deploying the DDoS Detection System to production environments.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Production Environment Setup](#production-environment-setup)
3. [Deployment Methods](#deployment-methods)
4. [Configuration for Production](#configuration-for-production)
5. [Security Hardening](#security-hardening)
6. [Monitoring & Logging](#monitoring--logging)
7. [Rollback Procedures](#rollback-procedures)
8. [Performance Tuning](#performance-tuning)

---

## Pre-Deployment Checklist

### Code Readiness

- [ ] All tests passing
- [ ] No debug mode enabled (DEBUG=False)
- [ ] No hardcoded credentials
- [ ] All dependencies pinned to versions
- [ ] Code review completed
- [ ] Database migrations tested
- [ ] Error handling implemented
- [ ] Logging configured

### Infrastructure Readiness

- [ ] Production server provisioned
- [ ] Database setup/migration completed
- [ ] Firebase projects configured
- [ ] SSL certificates obtained
- [ ] Domain configured with DNS
- [ ] Email service configured
- [ ] Monitoring tools installed
- [ ] Backup systems tested
- [ ] Load balancer configured
- [ ] CDN (if needed) configured

### Security Readiness

- [ ] Security audit completed
- [ ] Credentials in secure vault
- [ ] CORS configured properly
- [ ] Rate limiting enabled
- [ ] WAF (Web Application Firewall) rules set
- [ ] DDoS mitigation configured
- [ ] Penetration test passed
- [ ] Security headers configured

### Documentation Readiness

- [ ] Deployment runbook prepared
- [ ] Runback procedures documented
- [ ] Emergency contacts listed
- [ ] Monitoring dashboards created
- [ ] Incident response plan ready

---

## Production Environment Setup

### Hardware Requirements

```
Minimum:
├─ CPU: 4 cores
├─ RAM: 8GB
├─ Storage: 100GB SSD
├─ Bandwidth: 100 Mbps
└─ Uptime SLA: 99.9%

Recommended:
├─ CPU: 8+ cores
├─ RAM: 16GB+
├─ Storage: 500GB+ SSD (RAID)
├─ Bandwidth: 1 Gbps
└─ Uptime SLA: 99.99%
```

### Operating System Setup

#### Linux (Ubuntu 20.04 LTS)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python 3.9+
sudo apt install python3.9 python3.9-venv python3.9-dev -y

# Install system dependencies
sudo apt install build-essential libssl-dev libffi-dev -y
sudo apt install postgresql postgresql-contrib -y  # If using PostgreSQL
sudo apt install redis-server -y  # For caching/sessions

# Install Docker (optional, for containerized deployment)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Nginx (as reverse proxy)
sudo apt install nginx -y

# Install Supervisor (process manager)
sudo apt install supervisor -y
```

#### Windows Server 2019+

```powershell
# Install Python
choco install python -y

# Install system tools
choco install git -y
choco install postgresql -y
choco install nginx -y

# Setup Windows Service for Flask (using NSSM)
choco install nssm -y
```

---

## Deployment Methods

### Method 1: Traditional Server Deployment

#### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/ddos-detection.git
cd ddos-detection
```

#### Step 2: Setup Virtual Environment

```bash
python3.9 -m venv venv
source venv/bin/activate
pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
```

#### Step 3: Configure Environment

```bash
# Copy production environment file
cp .env.production .env

# Edit with production values
nano .env
```

**Production .env Example**:
```
FLASK_APP=run.py
FLASK_ENV=production
DEBUG=False
SECRET_KEY=your-very-long-random-secret-key
JWT_SECRET_KEY=your-jwt-secret-key
FIREBASE_PROJECT_ID=ddos-real-time-deduction-default
DATABASE_URL=postgresql://user:password@dbhost:5432/ddos
LOGGING_LEVEL=INFO
LOG_FILE=/var/log/ddos-detection/app.log
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

#### Step 4: Setup Gunicorn Worker

```bash
# Install Gunicorn
pip install gunicorn

# Test Gunicorn
gunicorn -c gunicorn_config.py app:app
```

**gunicorn_config.py**:
```python
import multiprocessing

# Server socket
bind = '127.0.0.1:8000'
backlog = 2048

# Worker processes
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = 'sync'
worker_connections = 1000
timeout = 60

# Server mechanics
daemon = False
pidfile = '/var/run/gunicorn.pid'
umask = 0
user = 'www-data'
group = 'www-data'

# Logging
accesslog = '/var/log/ddos-detection/access.log'
errorlog = '/var/log/ddos-detection/error.log'
loglevel = 'info'

# Process naming
proc_name = 'ddos-detection'

# SSL (if terminating at Gunicorn)
keyfile = '/path/to/keyfile.key'
certfile = '/path/to/certfile.crt'
```

#### Step 5: Setup Nginx Reverse Proxy

**File: `/etc/nginx/sites-available/ddos-detection`**

```nginx
upstream ddos_app {
    server 127.0.0.1:8000;
    keepalive 32;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;  # Redirect to HTTPS
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    gzip_min_length 1000;
    
    # Logging
    access_log /var/log/nginx/ddos-detection.access.log;
    error_log /var/log/nginx/ddos-detection.error.log;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=general:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=api:10m rate=30r/s;
    limit_req_status 429;
    
    # Proxy settings
    location / {
        limit_req zone=general burst=20 nodelay;
        
        proxy_pass http://ddos_app;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
    
    # WebSocket proxying
    location /socket.io {
        limit_req zone=api burst=50 nodelay;
        
        proxy_pass http://ddos_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 86400;
    }
    
    # Static files (with caching)
    location /static/ {
        alias /var/www/ddos-detection/static/;
        expires 1w;
        add_header Cache-Control "public, immutable";
    }
}
```

**Enable site**:
```bash
sudo ln -s /etc/nginx/sites-available/ddos-detection /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Step 6: Setup Systemd Service

**File: `/etc/systemd/system/ddos-detection.service`**

```ini
[Unit]
Description=DDoS Detection System
After=network.target

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/var/www/ddos-detection
Environment="PATH=/var/www/ddos-detection/venv/bin"
ExecStart=/var/www/ddos-detection/venv/bin/gunicorn -c /var/www/ddos-detection/gunicorn_config.py app:app
Restart=always
RestartSec=10

# Security
PrivateTmp=true
NoNewPrivileges=true
ReadOnlyPaths=/etc

[Install]
WantedBy=multi-user.target
```

**Enable service**:
```bash
sudo systemctl daemon-reload
sudo systemctl enable ddos-detection
sudo systemctl start ddos-detection
sudo systemctl status ddos-detection
```

---

### Method 2: Docker Containerization

#### Dockerfile

```dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Create logs directory
RUN mkdir -p /var/log/ddos-detection

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:5000/health')"

# Run application
CMD ["gunicorn", "-c", "gunicorn_config.py", "app:app"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  web:
    build: .
    container_name: ddos-detection
    ports:
      - "5000:5000"
    environment:
      - FLASK_ENV=production
      - DEBUG=False
      - DATABASE_URL=postgresql://user:password@db:5432/ddos
      - REDIS_URL=redis://redis:6379/0
    volumes:
      - ./logs:/var/log/ddos-detection
      - ./credentials.json:/app/credentials.json:ro
    depends_on:
      - db
      - redis
    restart: always
    networks:
      - ddos-net
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:13-alpine
    container_name: ddos-db
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=ddos
    volumes:
      - db_data:/var/lib/postgresql/data
    restart: always
    networks:
      - ddos-net

  redis:
    image: redis:6-alpine
    container_name: ddos-redis
    restart: always
    networks:
      - ddos-net

  nginx:
    image: nginx:alpine
    container_name: ddos-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - ./static:/var/www/static:ro
    depends_on:
      - web
    restart: always
    networks:
      - ddos-net

volumes:
  db_data:

networks:
  ddos-net:
    driver: bridge
```

**Deploy**:
```bash
docker-compose up -d
docker-compose logs -f web
```

---

### Method 3: Heroku Deployment

**File: `Procfile` (already exists)**

```
web: gunicorn app:app
```

**Deploy**:
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set FLASK_ENV=production
heroku config:set SECRET_KEY=your-secret-key
heroku config:set JWT_SECRET_KEY=your-jwt-secret

# Add Firebase credentials
heroku config:set GOOGLE_APPLICATION_CREDENTIALS=/app/credentials.json

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

---

## Configuration for Production

### Environment Variables

Complete list of production environment variables:

```bash
# Flask Configuration
FLASK_APP=run.py
FLASK_ENV=production
DEBUG=False
TESTING=False

# Security
SECRET_KEY=<64-character-random-string>
JWT_SECRET_KEY=<64-character-random-string>
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Database
DATABASE_URL=postgresql://user:password@host:5432/ddos
SQLALCHEMY_POOL_SIZE=10
SQLALCHEMY_POOL_RECYCLE=3600
SQLALCHEMY_POOL_PRE_PING=true

# Firebase
FIREBASE_PROJECT_ID=ddos-real-time-deduction-default
FIREBASE_CRED_PATH=/app/credentials.json
FIREBASE_SECONDARY_CRED_PATH=/app/credentials_secondary.json

# Application
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
MAX_CONTENT_LENGTH=16777216  # 16MB

# Logging
LOGGING_LEVEL=INFO
LOG_FILE=/var/log/ddos-detection/app.log
LOG_MAX_SIZE=10485760  # 10MB
LOG_BACKUP_COUNT=10

# Performance
WORKERS=8
WORKER_CONNECTIONS=1000
TIMEOUT=60
KEEP_ALIVE=2

# Caching
CACHE_TYPE=redis
CACHE_REDIS_URL=redis://localhost:6379/0
CACHE_DEFAULT_TIMEOUT=300

# Email (for alerts)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=true
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# Alerting
ALERT_EMAIL_RECIPIENTS=admin@yourdomain.com
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
```

### Secrets Management

```bash
# Using AWS Secrets Manager
aws secretsmanager get-secret-value --secret-id ddos-detection/prod

# Using HashiCorp Vault
vault kv get ddos-detection/production

# Using .env files (secure with file permissions)
chmod 600 .env
```

---

## Security Hardening

### SSL/TLS Configuration

```bash
# Generate self-signed certificate (for testing)
openssl req -x509 -newkey rsa:4096 -out cert.pem -keyout key.pem -days 365

# Use Let's Encrypt for free certificates
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### Firewall Configuration

```bash
# UFW (Ubuntu)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### CORS Security

```python
# app.py
CORS(app, resources={
    r"/api/*": {
        "origins": os.getenv('CORS_ORIGINS', 'http://localhost:3000').split(','),
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
```

### Headers Security

```python
# app.py
@app.after_request
def set_security_headers(response):
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    return response
```

### Rate Limiting

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/api/login', methods=['POST'])
@limiter.limit("5 per minute")
def login():
    pass
```

---

## Monitoring & Logging

### Application Logging

```python
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    if not os.path.exists('logs'):
        os.mkdir('logs')
    file_handler = RotatingFileHandler('logs/app.log', maxBytes=10485760, backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('DDoS Detection System startup')
```

### Monitoring Tools

```bash
# Prometheus metrics
pip install prometheus-flask-exporter

# ELK Stack (Elasticsearch, Logstash, Kibana)
docker pull docker.elastic.co/elasticsearch/elasticsearch:7.14.0
docker pull docker.elastic.co/kibana/kibana:7.14.0

# Datadog Agent
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<key> DD_SITE="datadoghq.com" bash -c "$(curl -L https://s3.amazonaws.com/dd-agent/scripts/install_agent.sh)"

# New Relic
pip install newrelic
newrelic-admin generate-config <license-key> newrelic.ini
newrelic-admin run-program gunicorn app:app
```

### Health Check Endpoint

```python
@app.route('/health')
def health():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat()
    }), 200
```

---

## Rollback Procedures

### Git-based Rollback

```bash
# View deployment history
git log --oneline | head -20

# Rollback to previous version
git revert <commit-hash>
git push

# Restart application
sudo systemctl restart ddos-detection
```

### Database Rollback

```sql
-- Backup current state
BACKUP DATABASE [DDOS] TO DISK = 'C:\backups\DDOS_pre_rollback.bak';

-- Restore from backup
RESTORE DATABASE [DDOS] 
FROM DISK = 'C:\backups\DDOS_backup_2024_04_01.bak'
WITH REPLACE, RECOVERY;
```

---

## Performance Tuning

### Database Optimization

```sql
-- Analyze query performance
ANALYZE TABLE audit_log;

-- Update statistics
UPDATE STATISTICS attack_log;

-- Create missing indexes
CREATE INDEX idx_attack_source ON attack_log(source_ip);
```

### Cache Configuration

```python
from flask_caching import Cache

cache = Cache(app, config={
    'CACHE_TYPE': 'redis',
    'CACHE_REDIS_URL': os.getenv('CACHE_REDIS_URL'),
    'CACHE_DEFAULT_TIMEOUT': 300
})

@app.route('/api/data')
@cache.cached(timeout=60)
def get_data():
    return jsonify(fetch_data())
```

---

## Troubleshooting

### Common Issues

**Issue**: 502 Bad Gateway
```bash
# Check Gunicorn status
systemctl status ddos-detection
journalctl -u ddos-detection -n 50

# Check Nginx logs
tail -f /var/log/nginx/error.log
```

**Issue**: High Memory Usage
```bash
# Monitor memory
top -p $(pidof gunicorn)

# Reduce workers
# Edit gunicorn_config.py and reduce `workers` value
```

**Issue**: Firebase Connection Failed
```bash
# Verify credentials
python -c "import firebase_admin; firebase_admin.initialize_app()"

# Check firewall
sudo ufw status
```

---

Last Updated: 2024-04-05

# Troubleshooting Guide

## Overview

Common issues and solutions for the DDoS Detection System.

---

## Installation Issues

### Issue: Python not found

**Error**: `python: command not found` or `'python' is not recognized as an internal or external command`

**Solution**:
```bash
# Check Python installation
python --version
python3 --version

# If not found, install Python:
# Windows: Download from python.org
# macOS: brew install python3
# Linux: sudo apt install python3

# Add to PATH if needed
# Windows: Edit System Environment Variables
# macOS/Linux: Already in PATH usually
```

---

### Issue: Virtual environment not activating

**Error**: `bash: venv/bin/activate: No such file or directory` or `(venv)` not showing in prompt

**Solution**:
```bash
# Verify venv directory exists
ls -la flask_env/  # macOS/Linux
dir flask_env      # Windows

# Recreate virtual environment
python3 -m venv flask_env
source flask_env/bin/activate  # macOS/Linux
flask_env\Scripts\activate     # Windows

# Check activation
which python  # macOS/Linux
where python  # Windows
```

---

### Issue: Dependencies installation fails

**Error**: `pip: command not found` or `ERROR: Could not find a version that satisfies the requirement`

**Solution**:
```bash
# Upgrade pip
python -m pip install --upgrade pip

# Clear pip cache
pip cache purge

# Install with no cache
pip install --no-cache-dir -r requirements.txt

# Check for version conflicts
pip list

# Install specific compatible versions
pip install pandas==2.0.3 numpy==1.24.3
```

---

### Issue: Permission denied on Unix/Linux

**Error**: `Permission denied` when activating venv or installing packages

**Solution**:
```bash
# Fix ownership if needed
chown -R $USER:$USER .

# Make scripts executable
chmod +x flask_env/bin/activate
chmod +x run.py

# Try installation again
pip install -r requirements.txt
```

---

## Database Connection Issues

### Issue: Firebase credentials not found

**Error**: `FileNotFoundError: credentials.json not found at path...`

**Solution**:
```bash
# Verify files exist in correct location
ls -la credentials.json
ls -la credentials_secondary.json

# Check file paths in app.py
grep -n "credentials" app.py

# Ensure absolute paths if needed
# Edit app.py:
cred = credentials.Certificate('/full/path/to/credentials.json')
```

---

### Issue: Firebase connection timeout

**Error**: `TimeoutError` or `firebase_admin.exceptions.InvalidAppError`

**Solution**:
```python
# Test Firebase connection
from firebase_admin import initialize_app, credentials, db

try:
    cred = credentials.Certificate('credentials.json')
    app = initialize_app(cred, {'databaseURL': 'https://your-db.firebaseio.com'})
    ref = db.reference('/')
    print(ref.get())
except Exception as e:
    print(f"Error: {e}")
```

**Troubleshooting**:
- Verify Firebase credentials are valid
- Check firewall allows outbound to `firebaseio.com`
- Verify database URL is correct
- Test with Firebase CLI: `firebase database:get /`

---

### Issue: MSSQL connection error

**Error**: `pyodbc.ProgrammingError: ('XXXX', '[XXXX] [......]')`

**Solution**:
```python
# Test MSSQL connection
import pyodbc

conn_str = 'Driver={ODBC Driver 17 for SQL Server};Server=SERVER;Database=DDOS;UID=sa;PWD=password'
try:
    conn = pyodbc.connect(conn_str)
    cursor = conn.cursor()
    cursor.execute('SELECT 1')
    print("Connection successful")
except Exception as e:
    print(f"Connection error: {e}")
```

**Troubleshooting**:
- Verify ODBC driver installed: `odbcinst -j`
- Check connection string format
- Verify database server is running
- Check firewall allows SQL Server port (1433)
- Verify username/password credentials

---

## Runtime Issues

### Issue: Port already in use

**Error**: `Address already in use` or `OSError: [Errno 98] Address already in use`

**Solution**:

**Windows**:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F

# Or use different port
flask run --port 8000
```

**macOS/Linux**:
```bash
# Find process using port 5000
lsof -i :5000

# Kill process (replace PID)
kill -9 <PID>

# Or use different port
flask run --port 8000
```

---

### Issue: CORS errors

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:

```python
# Check CORS configuration in app.py
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://localhost:5000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Verify client origin matches CORS allowed origins
# Check browser console for specific error
# Add your domain to CORS_ORIGINS in .env
```

---

### Issue: ML model loading fails

**Error**: `FileNotFoundError: best_model.pkl not found` or `EOFError: pickle data was truncated`

**Solution**:
```bash
# Verify model file exists
ls -la best_model.pkl

# Check file size (should be > 0 bytes)
wc -c best_model.pkl  # macOS/Linux
dir best_model.pkl    # Windows

# Test model loading
python -c "import joblib; model = joblib.load('best_model.pkl'); print(type(model))"

# If corrupted, retrain or restore from backup
```

---

### Issue: JWT token errors

**Error**: `401 Unauthorized` or `Token has expired`

**Solution**:

```python
# Check token expiration settings
export JWT_EXPIRATION_HOURS=24

# Test token generation
from flask_jwt_extended import create_access_token
token = create_access_token(identity='test_user')
print(token)

# Verify token in request headers
curl -H "Authorization: Bearer <token>" http://localhost:5000/dashboard

# Clear browser cookies if persisting old tokens
```

---

### Issue: 502 Bad Gateway

**Error**: `502 Bad Gateway` when accessing application

**Solution**:

```bash
# Check Gunicorn status (if deployed)
systemctl status ddos-detection

# Check logs
journalctl -u ddos-detection -n 50
tail -f /var/log/ddos-detection/app.log

# Check Nginx proxy
systemctl status nginx
tail -f /var/log/nginx/error.log

# Verify app is running on expected port
netstat -tlnp | grep 5000

# Test app directly
curl http://localhost:5000/
```

---

## Performance Issues

### Issue: High memory usage

**Error**: Memory usage continuously increasing or processes killed

**Solution**:
```bash
# Check memory usage
top -p $(pidof gunicorn)  # macOS/Linux
tasklist /v              # Windows

# Reduce number of workers in Gunicorn
# Edit gunicorn_config.py:
workers = 2  # Reduce from default

# Reduce connection pool size
# Edit config.py:
SQLALCHEMY_POOL_SIZE = 5

# Enable memory profiling
pip install memory-profiler
python -m memory_profiler app.py
```

---

### Issue: Slow response times

**Error**: API responses taking > 5 seconds

**Solution**:
```bash
# Check database query performance
# Enable query logging
export SQLALCHEMY_ECHO=True

# Check for slow queries
# Monitor Firebase latency
firebase:impls:database:service:firebaseDatabase.logStats = true

# Add caching
# Use Redis for session/data caching
CACHE_TYPE=redis
CACHE_REDIS_URL=redis://localhost:6379

# Optimize ML model inference
# Consider model quantization or simpler model
```

---

### Issue: High CPU usage

**Error**: CPU at 100% or processes using excessive CPU

**Solution**:
```bash
# Monitor CPU usage
top -n 1  # macOS/Linux

# Check for infinite loops or recursive calls
# Profile code
pip install py-spy
py-spy record -o profile.svg -- python app.py

# Disable unnecessary features
# Reduce detection sensitivity
export ALERT_THRESHOLD=0.8

# Optimize hot code paths
# Use async operations where possible
```

---

## Logging Issues

### Issue: Logs not being recorded

**Error**: `attack_logs.txt` not created or empty

**Solution**:
```python
# Check logging configuration
# In app.py:
import logging
logging.basicConfig(
    filename='attack_logs.txt',
    level=logging.INFO,
    format='%(asctime)s:%(levelname)s:%(message)s'
)

# Verify log file permissions
ls -la attack_logs.txt  # macOS/Linux
icacls attack_logs.txt  # Windows

# Fix permissions
chmod 644 attack_logs.txt  # macOS/Linux
```

---

## Frontend Issues

### Issue: Dashboard not loading

**Error**: Blank page or `Cannot GET /`

**Solution**:
```bash
# Check Flask is running
curl http://localhost:5000/

# Check template paths
# Verify templates/ directory exists
ls templates/

# Check static file paths
# Verify static/ directory exists
ls static/

# Check browser console for JavaScript errors
# Press F12 in browser and check Console tab

# Check template file
cat templates/index.html
```

---

### Issue: Real-time updates not working

**Error**: WebSocket connection fails or no real-time updates

**Solution**:
```python
# Check SocketIO configuration
# In app.py:
socketio = SocketIO(app, async_mode='gevent', cors_allowed_origins="*")

# Test WebSocket connection
# Open browser console and try:
const socket = io();
socket.on('connect', () => console.log('Connected'));

# Check firewall allows WebSocket
# Port 5000 should be open

# Verify gevent and gevent-websocket installed
pip list | grep gevent
```

---

## Security Issues

### Issue: SSL/TLS certificate errors

**Error**: `SSL: CERTIFICATE_VERIFY_FAILED` or browser security warning

**Solution**:
```bash
# Generate self-signed certificate (dev only)
openssl req -x509 -newkey rsa:4096 -out cert.pem -keyout key.pem -days 365

# For production, use Let's Encrypt
sudo certbot certonly --standalone -d yourdomain.com

# Configure Nginx for HTTPS
# Edit /etc/nginx/sites-available/ddos-detection
# Add SSL certificate paths
ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
```

---

### Issue: Credentials exposed in logs

**Error**: Sensitive data (passwords, tokens) visible in logs

**Solution**:
```python
# Never log sensitive data
# Remove from application code
logger.info(f"User login: {username}")  # OK
logger.info(f"Password: {password}")    # NOT OK

# Use environment variables for secrets
SECRET_KEY = os.getenv('SECRET_KEY')

# Add gitignore entries
# .gitignore:
credentials*.json
.env
.env.*
```

---

## Debugging

### Enable Debug Mode (Development Only)

```bash
export FLASK_ENV=development
export DEBUG=True
python run.py
```

**Warning**: Never enable debug in production!

### Use pdb Debugger

```python
# In your code
import pdb
pdb.set_trace()

# Or use breakpoint() (Python 3.7+)
breakpoint()
```

### Check Application Logs

```bash
# View recent logs
tail -f attack_logs.txt

# Search for errors
grep ERROR attack_logs.txt

# Search for specific term
grep "source_ip" attack_logs.txt
```

### Check Environment Variables

```bash
# Verify .env file is loaded
python -c "import os; from dotenv import load_dotenv; load_dotenv(); print(os.getenv('SECRET_KEY'))"
```

---

## Common Warnings

### Warning: Development server

```
WARNING: This is a development server. Do not use it in production deployment.
```

**Solution**: Use Gunicorn for production
```bash
gunicorn -w 4 app:app
```

---

### Warning: Incomplete model

```
UserWarning: Model not fully initialized
```

**Solution**: Ensure `best_model.pkl` is valid
```bash
python -c "import joblib; joblib.load('best_model.pkl')"
```

---

## Getting Help

### Diagnostic Commands

```bash
# System information
python --version
pip --version
uname -a  # macOS/Linux
systeminfo  # Windows

# Check installed packages
pip list

# Check running processes
ps aux | grep python  # macOS/Linux
tasklist | findstr python  # Windows

# Check network connectivity
ping firebase.google.com
telnet db.example.com 5432

# Check file permissions
ls -la app.py config.py credentials.json

# Test imports
python -c "import flask; print(flask.__version__)"
python -c "import firebase_admin; print('Firebase OK')"
```

### Collect Diagnostic Info

```bash
# Create diagnostic bundle
{
  echo "=== System Info ==="
  python --version
  echo "=== Installed Packages ==="
  pip list
  echo "=== Environment Variables ==="
  env | grep -i flask
  env | grep -i database
  echo "=== Recent Logs ==="
  tail -50 attack_logs.txt
} > diagnostics.txt

# Share with support team
```

---

## Contact & Resources

- **Documentation**: See README.md for links to all docs
- **Issues**: Check GitHub issues for similar problems
- **Logs**: Check `attack_logs.txt` for error details
- **Firebase Docs**: https://firebase.google.com/docs/database
- **Flask Docs**: https://flask.palletsprojects.com/

---

Last Updated: 2024-04-05

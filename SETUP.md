# Installation & Setup Guide

## Prerequisites

Before setting up the DDoS Detection System, ensure you have the following installed:

### System Requirements
- **OS**: Windows 10+, macOS, or Linux
- **Python**: 3.8 or higher
- **pip**: Package manager for Python
- **Git**: Version control system
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: 500MB free space

### External Requirements
- Firebase account with two configured projects
- MSSQL Server (optional, for user management)
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

## Installation Steps

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd DDOS
```

### Step 2: Create Virtual Environment

#### On Windows
```bash
# Create virtual environment
python -m venv flask_env

# Activate virtual environment
flask_env\Scripts\activate

# Verify activation (prompt should show (flask_env))
```

#### On macOS/Linux
```bash
# Create virtual environment
python3 -m venv flask_env

# Activate virtual environment
source flask_env/bin/activate

# Verify activation
which python
```

### Step 3: Upgrade pip

```bash
# Upgrade pip to latest version
python -m pip install --upgrade pip
```

### Step 4: Install Dependencies

```bash
# Install all required packages
pip install -r requirements.txt
```

**Installation Time**: ~2-3 minutes (varies by internet speed)

### Step 5: Configure Firebase

#### 5.1 Create Firebase Projects

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create two new projects:
   - `ddos-real-time-deduction-default`
   - `ddos-real-time-deduction-secondary`

#### 5.2 Generate Service Account Keys

For each Firebase project:

1. Navigate to **Project Settings** → **Service Accounts**
2. Click **Generate New Private Key**
3. Save the JSON file

#### 5.3 Place Credentials

```bash
# Copy credentials to project root
cp path/to/credentials.json ./credentials.json
cp path/to/credentials_secondary.json ./credentials_secondary.json
```

**File Locations**:
- Primary: `DDOS/credentials.json`
- Secondary: `DDOS/credentials_secondary.json`

### Step 6: Configure Environment Variables

#### 6.1 Create .env File

```bash
# Copy example environment file
cp .env.example .env
```

#### 6.2 Edit .env File

```bash
# Open .env in your editor
# On Windows
notepad .env

# On macOS/Linux
nano .env
```

#### 6.3 Set Environment Variables

See [ENVIRONMENT.md](ENVIRONMENT.md) for complete list. Minimum required:

```
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key
DEBUG=True
```

### Step 7: Configure Database (Optional)

If using MSSQL for user management:

#### 7.1 Connection String

```python
# In config.py
DATABASE_URL = 'mssql+pyodbc://username:password@server/database?driver=ODBC Driver 17 for SQL Server'
```

#### 7.2 Test Connection

```bash
python
>>> from config import DATABASE_URL
>>> print(DATABASE_URL)
```

### Step 8: Load ML Model

The pre-trained ML model (`best_model.pkl`) should be in the project root:

```bash
# Verify model exists
ls -la best_model.pkl

# If model is missing, train a new one or download from backup
```

### Step 9: Initialize Application

```bash
# Test Flask initialization
python -c "from app import app; print('Flask app loaded successfully')"
```

## Running the Application

### Development Server

```bash
# Method 1: Using run.py
python run.py

# Method 2: Using Flask CLI
flask run

# Method 3: With specific port
flask run --port 8000
```

**Expected Output**:
```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
```

### Production Server (Using Gunicorn)

```bash
# Install gunicorn (if not already installed)
pip install gunicorn

# Run with gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app:app

# -w: number of workers
# -b: bind address and port
```

### Access the Application

Open your web browser and navigate to:
```
http://localhost:5000
```

**Dashboard Features Available**:
- Admin Dashboard
- Anomaly Detection
- Traffic Visualization
- Real-Time Monitoring
- Attack Alerts
- Reporting

## Post-Installation Verification

### 1. Check Dependencies

```bash
pip list
# Should show all packages from requirements.txt
```

### 2. Test Firebase Connection

```bash
python
>>> import firebase_admin
>>> from firebase_admin import credentials, db
>>> print(firebase_admin.get_app().project_id)
```

### 3. Test ML Model

```bash
python
>>> import joblib
>>> model = joblib.load('best_model.pkl')
>>> print(f"Model loaded: {type(model)}")
```

### 4. Test Database Connection

```python
# If using MSSQL
python
>>> import pyodbc
>>> # connection test code
```

### 5. Run Application Tests

```bash
# If test suite exists
pytest tests/

# Or
python -m unittest discover
```

## Common Installation Issues

### Issue 1: Python Not Found

**Error**: `python: command not found` or `'python' is not recognized`

**Solution**:
```bash
# Check Python installation
python --version

# Use python3 instead
python3 -m venv flask_env

# Add Python to PATH (Windows):
# 1. Right-click "This PC" → Properties
# 2. Advanced System Settings
# 3. Environment Variables
# 4. Add Python installation directory to PATH
```

### Issue 2: Virtual Environment Not Activating

**Error**: `(flask_env)` not showing in terminal

**Solution**:
```bash
# Windows - Use full path
D:\DDOS\flask_env\Scripts\activate

# macOS/Linux - Use full path
/path/to/DDOS/flask_env/bin/activate

# Check if directory exists
ls flask_env/Scripts/  # Windows
ls flask_env/bin/     # macOS/Linux
```

### Issue 3: Dependencies Installation Fails

**Error**: `pip install` fails with version conflicts

**Solution**:
```bash
# Clear pip cache
pip cache purge

# Upgrade pip, setuptools, wheel
python -m pip install --upgrade pip setuptools wheel

# Install with no cache
pip install --no-cache-dir -r requirements.txt

# Install specific versions
pip install pandas==1.3.0 numpy==1.21.0
```

### Issue 4: Firebase Credentials Error

**Error**: `FileNotFoundError: credentials.json not found`

**Solution**:
```bash
# Verify files exist
ls -la credentials*.json

# Check file paths in app.py
grep -n "credentials" app.py

# Ensure absolute paths if needed
cred = credentials.Certificate('/full/path/to/credentials.json')
```

### Issue 5: Port Already in Use

**Error**: `Address already in use`

**Solution**:
```bash
# Windows - Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux - Find and kill process
lsof -i :5000
kill -9 <PID>

# Run on different port
flask run --port 8000
```

### Issue 6: CORS Errors

**Error**: `Cross-Origin Request Blocked`

**Solution**:
- Check CORS configuration in `app.py`
- Verify client origin is in CORS allowed list
- Configure in `.env` if needed

## Deactivating Virtual Environment

```bash
# When done, deactivate environment
deactivate

# Verify (prompt should not show (flask_env))
```

## Project Structure After Setup

```
DDOS/
├── flask_env/              # Virtual environment (created)
├── static/                 # Static assets
├── templates/              # HTML templates
├── app.py                  # Main application
├── routes.py               # Routes
├── models.py               # Database models
├── config.py               # Configuration
├── run.py                  # Entry point
├── best_model.pkl          # ML model
├── credentials.json        # Firebase credentials (created)
├── credentials_secondary.json # Secondary Firebase (created)
├── .env                    # Environment variables (created)
├── attack_logs.txt         # Application logs
└── requirements.txt        # Dependencies
```

## Next Steps

1. **Configure Authentication**: Set up user accounts in the database
2. **Load Sample Data**: Import traffic data for testing
3. **Configure Alerts**: Set up notification preferences
4. **Train/Test ML Model**: Verify model accuracy with sample data
5. **Access Dashboard**: Login and explore the admin panel

## Troubleshooting

For detailed troubleshooting, see:
- [API.md](API.md) - API usage issues
- [DATABASE.md](DATABASE.md) - Database connection problems
- [ENVIRONMENT.md](ENVIRONMENT.md) - Configuration issues
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production deployment issues

## Getting Help

- Check application logs: `tail -f attack_logs.txt`
- Review Firebase console for connection issues
- Check browser console for frontend errors (F12)
- Review Flask debug output in terminal

## Success Indicators

✅ Flask server running without errors
✅ Dashboard accessible at `http://localhost:5000`
✅ Login page appears
✅ No 502/503 errors
✅ Firebase connection established
✅ ML model loaded successfully

---

**Setup Complete!** Your DDoS Detection System is ready for use.

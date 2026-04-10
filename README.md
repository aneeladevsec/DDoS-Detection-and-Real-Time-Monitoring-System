# DDoS Detection and Real-Time Monitoring System

## Overview

A comprehensive **real-time DDoS (Distributed Denial of Service) detection and monitoring system** built with Flask, Firebase, and machine learning. This system provides real-time traffic monitoring, anomaly detection, alerting, and detailed attack reporting.

## Key Features

- 🔍 **Real-Time Traffic Monitoring** - Monitor network traffic in real-time with live dashboards
- 🤖 **Machine Learning-Based Detection** - ML model trained to detect DDoS attacks
- 📊 **Anomaly Detection** - Identify unusual network patterns and behaviors
- 🚨 **Alert System** - Real-time notifications for suspicious activities
- 📈 **Traffic Visualization** - Interactive charts and graphs for traffic analysis
- 📝 **Attack Logs** - Comprehensive logging of detected attacks
- 🔐 **JWT Authentication** - Secure API endpoints with JWT tokens
- 🌍 **WebSocket Support** - Real-time bidirectional communication
- 📱 **Admin Dashboard** - Centralized control panel for monitoring and management
- 🛡️ **Blacklist Management** - IP blacklist functionality for blocking suspicious IPs

## Tech Stack

### Backend
- **Flask** - Web framework
- **Flask-SocketIO** - WebSocket support for real-time updates
- **Firebase** - Real-time database for traffic data
- **scikit-learn** - Machine learning for anomaly detection
- **pandas/NumPy** - Data processing and analysis
- **joblib** - Model serialization
- **PyODBC** - Database connectivity

### Frontend
- **HTML5** - Markup structure
- **CSS3** - Styling with responsive design
- **JavaScript** - Interactive features
- **Font Awesome** - Icon library

### Authentication & Security
- **Flask-JWT-Extended** - JWT token management
- **CORS** - Cross-Origin Resource Sharing support

## Project Structure

```
DDOS/
├── app.py                      # Main Flask application
├── app_factory.py              # Flask app factory pattern
├── app_config.py               # Alternative configuration file
├── app.js                      # Frontend JavaScript configuration
├── routes.py                   # API route definitions
├── models.py                   # Database models (User, Role)
├── config.py                   # Application configuration
├── pp.py                       # Data preprocessing
├── run.py                      # Application entry point
├── best_model.pkl              # Trained ML model
├── attack_logs.txt             # Attack logs
├── Procfile                    # Heroku deployment configuration
├── credentials.json            # Firebase credentials (primary)
├── credentials_secondary.json  # Firebase credentials (secondary)
│
├── static/                     # Frontend static assets
│   ├── css/
│   │   ├── style.css           # Main stylesheet
│   │   ├── alert.css           # Alert module styles
│   │   ├── detect_anomalies.css # Anomaly detection styles
│   │   ├── notification.css    # Notification styles
│   │   ├── report.css          # Report styles
│   │   ├── traffic-visualization.css
│   │   └── Traffic_Monitoring.css
│   ├── js/
│   │   ├── script.js           # Main JavaScript
│   │   ├── alert.js            # Alert module
│   │   ├── detect_anomalies.js # Anomaly detection module
│   │   ├── notification.js     # Notification module
│   │   ├── report.js           # Report module
│   │   ├── traffic-visualization.js
│   │   └── Traffic_Monitoring.js
│
├── templates/                  # HTML templates
│   ├── index.html              # Dashboard home
│   ├── alert.html              # Alert management page
│   ├── attacks_log.html        # Attack logs view
│   ├── blacklist.html          # IP blacklist management
│   ├── detect_anomalies.html   # Anomaly detection interface
│   ├── notification.html       # Notifications page
│   ├── report.html             # Attack reports
│   ├── Traffic_Monitoring.html # Traffic monitoring page
│   ├── traffic-visualization.html # Real-time traffic visualization
│   └── extra/                  # Additional templates
│
├── flask_env/                  # Flask environment (venv)
│   └── venv/
│
└── Documentation Files (To be created)
    ├── README.md               # Project overview (this file)
    ├── ARCHITECTURE.md         # System architecture
    ├── SETUP.md                # Installation and setup
    ├── API.md                  # API documentation
    ├── FEATURES.md             # Detailed features
    ├── DATABASE.md             # Database schemas
    ├── DEPLOYMENT.md           # Deployment guide
    ├── ENVIRONMENT.md          # Environment variables
    ├── CONTRIBUTING.md         # Contribution guidelines
    ├── requirements.txt        # Python dependencies
    ├── .gitignore              # Git ignore rules
    └── LICENSE                 # License information
```

## Quick Start

### Prerequisites
- Python 3.8+
- pip or conda
- Firebase account and credentials
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd DDOS
   ```

2. **Create virtual environment**
   ```bash
   python -m venv flask_env
   source flask_env/bin/activate  # On Windows: flask_env\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup environment variables**
   ```bash
   # Create .env file with required variables
   cp .env.example .env
   ```

5. **Configure Firebase credentials**
   - Place `credentials.json` and `credentials_secondary.json` in the root directory

6. **Run the application**
   ```bash
   python run.py
   ```

7. **Access the dashboard**
   - Open browser to `http://localhost:5000`

## Configuration

### Environment Variables
See [ENVIRONMENT.md](ENVIRONMENT.md) for detailed environment variable setup.

### Firebase Configuration
Two Firebase instances are configured for redundancy:
- **Primary Database**: `ddos-real-time-deduction-default-rtdb`
- **Secondary Database**: `ddos-real-time-deduction-secondary-rtdb`

### Database
Configure database connection settings in `config.py`

## API Endpoints

See [API.md](API.md) for complete API documentation.

### Key Endpoints
- `POST /login` - User authentication
- `GET /dashboard` - User dashboard
- `GET /data` - Retrieve traffic data
- `GET /` - Home page
- `GET /detect_anomalies` - Anomaly detection interface
- `GET /traffic-visualization` - Traffic visualization
- `GET /Traffic_Monitoring` - Traffic monitoring
- `GET /report` - Attack reports

## Features

See [FEATURES.md](FEATURES.md) for detailed feature descriptions.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for system architecture and design patterns.

## Database

See [DATABASE.md](DATABASE.md) for database schema and design.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment instructions.

## Development

### Setup Development Environment
See [SETUP.md](SETUP.md)

### Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md)

## ML Model

**Model Details:**
- **Path**: `best_model.pkl`
- **Engine**: scikit-learn (Logistic Regression)
- **Features**: Network traffic patterns, flow duration, packet counts
- **Output**: DDoS/Normal classification

### Model Performance
- Used for real-time classification of network traffic
- Loads pre-trained model on application startup
- Processes incoming traffic data for anomaly detection

## Logging

- **Attack Logs**: `attack_logs.txt`
- **Format**: `%(asctime)s:%(levelname)s:%(message)s`
- **Level**: INFO

## Security Considerations

1. **JWT Authentication**: All API endpoints require JWT tokens
2. **CORS**: Configured for authorized origins only
3. **Credentials**: Store Firebase credentials securely
4. **IP Blacklist**: Block suspicious IP addresses
5. **FireBase Security Rules**: Configure appropriate access rules

## Known Issues

- Review code for duplicate imports in `app.py` and `pp.py`
- Some Flask blueprints not fully integrated
- Consider consolidating duplicate configurations

## Future Enhancements

- [ ] Advanced ML models (Deep Learning)
- [ ] Geographic traffic mapping
- [ ] Predictive attack detection
- [ ] Integration with external threat intelligence
- [ ] Mobile app for monitoring
- [ ] Export reports to PDF
- [ ] Custom alerting rules
- [ ] Multi-user role-based access

## Support

For issues, questions, or suggestions:
1. Check existing documentation
2. Review API.md and FEATURES.md
3. Check logs in attack_logs.txt
4. Contact development team

## License

See [LICENSE](LICENSE) file for details.

## Authors

- DDoS Detection Team
- Contributors welcome!

## Version

- **Current Version**: 1.0.0
- **Last Updated**: 2024-2026

---

### Quick Links
- [Setup Guide](SETUP.md)
- [API Documentation](API.md)
- [Architecture](ARCHITECTURE.md)
- [Features](FEATURES.md)
- [Database Schema](DATABASE.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Environment Setup](ENVIRONMENT.md)
- [Contributing Guide](CONTRIBUTING.md)

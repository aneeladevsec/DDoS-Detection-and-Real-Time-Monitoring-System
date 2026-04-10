# Contributing Guide

## Welcome!

Thank you for your interest in contributing to the DDoS Detection System. This guide outlines the process for contributing code, documentation, and other improvements.

---

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Setup](#development-setup)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Testing Requirements](#testing-requirements)
8. [Documentation](#documentation)
9. [Reporting Issues](#reporting-issues)
10. [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors.

### Expected Behavior

- Use welcoming and inclusive language
- Be respectful of differing opinions and experiences
- Accept constructive criticism gracefully
- Focus on what is best for the community

### Unacceptable Behavior

- Harassment or discrimination
- Unwelcome sexual attention
- Trolling or insulting/derogatory comments
- Publishing others' private information
- Other conduct that could reasonably be considered inappropriate

---

## Getting Started

### Prerequisites

- Python 3.8+
- Git
- GitHub account
- Basic understanding of Flask and web development

### Fork & Clone

```bash
# 1. Fork the repository on GitHub
# 2. Clone your fork locally
git clone https://github.com/your-username/ddos-detection.git
cd ddos-detection

# 3. Add upstream remote
git remote add upstream https://github.com/original-repo/ddos-detection.git

# 4. Create a branch
git checkout -b feature/your-feature-name
```

---

## Development Setup

### Create Virtual Environment

```bash
# Create venv
python3 -m venv venv

# Activate
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Upgrade pip
pip install --upgrade pip setuptools wheel
```

### Install Dependencies

```bash
# Install development dependencies
pip install -r requirements-dev.txt

# Install pre-commit hooks
pre-commit install
```

### Run Development Server

```bash
# Set development environment
export FLASK_ENV=development
export DEBUG=True

# Run server
python run.py

# Server running at http://localhost:5000
```

---

## Coding Standards

### Python Style

We follow PEP 8 with some modifications. Use:

```bash
# Format code with Black
black .

# Check with Flake8
flake8 .

# Check with Pylint
pylint app.py routes.py models.py
```

**Black Configuration** (in `pyproject.toml`):
```toml
[tool.black]
line-length = 100
target-version = ['py38']
include = '\.pyi?$'
exclude = '''
/(
    \.git
  | \.hg
  | \.mypy_cache
  | \.tox
  | \.venv
  | _build
  | buck-out
  | build
  | dist
)/
'''
```

### Code Structure

```python
# Imports (organized)
import os
import sys
from datetime import datetime
from typing import Optional, List

# Third-party imports
import firebase_admin
from flask import Flask, request, jsonify
from flask_jwt_extended import JWTManager

# Local imports
from config import Config
from models import User

# Constants
DEFAULT_TIMEOUT = 30
MAX_RETRIES = 3

# Classes
class AttackDetector:
    """Attack detection logic"""
    pass

# Functions
def detect_attack(data: dict) -> bool:
    """Detect DDoS attack"""
    pass
```

### Naming Conventions

```python
# Functions and variables: snake_case
def calculate_attack_score():
    pass

attack_score = 0.95

# Classes: PascalCase
class AttackDetector:
    pass

# Constants: UPPER_SNAKE_CASE
MAX_CONNECTIONS = 1000
TIMEOUT_SECONDS = 30

# Private methods: _snake_case
def _process_data():
    pass

# Protected methods: __double_underscore for name mangling
def __internal_method():
    pass
```

### Type Hints

```python
from typing import Optional, List, Dict, Tuple

def classify_traffic(
    packet_data: Dict[str, any],
    threshold: float = 0.7
) -> Tuple[bool, float]:
    """
    Classify network traffic.
    
    Args:
        packet_data: Network packet information
        threshold: Classification threshold
    
    Returns:
        Tuple of (is_attack, confidence_score)
    """
    return True, 0.95
```

### Docstrings

```python
def detect_anomaly(flows: List[dict], sensitivity: float = 0.5) -> dict:
    """
    Detect network anomalies using ML model.
    
    This function analyzes network flows to identify potential DDoS attacks
    using a pre-trained machine learning model.
    
    Args:
        flows: List of network flow dictionaries containing source_ip, 
               destination_ip, packet_count, etc.
        sensitivity: Detection sensitivity threshold (0.0-1.0).
                    Higher values are more sensitive.
    
    Returns:
        Dictionary containing:
            - anomalies: List of detected anomalies
            - confidence_scores: Confidence scores for each detection
            - total_anomalies: Count of detected anomalies
    
    Raises:
        ValueError: If sensitivity is not between 0.0 and 1.0
        RuntimeError: If model fails to load
    
    Example:
        >>> flows = [{'source_ip': '10.0.0.1', 'packet_count': 5000}]
        >>> result = detect_anomaly(flows, sensitivity=0.8)
        >>> print(result['total_anomalies'])
        1
    """
    pass
```

### Error Handling

```python
from logging import getLogger

logger = getLogger(__name__)

def process_data(data: dict) -> bool:
    """Process data with proper error handling."""
    try:
        # Validate input
        if not data:
            raise ValueError("Data cannot be empty")
        
        # Process
        result = complex_operation(data)
        return result
        
    except ValueError as e:
        logger.error(f"Invalid data: {e}")
        raise
    except RuntimeError as e:
        logger.error(f"Processing failed: {e}")
        raise
    except Exception as e:
        logger.exception(f"Unexpected error: {e}")
        raise
```

---

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, missing semicolons, etc.)
- **refactor**: Code refactoring
- **perf**: Performance improvement
- **test**: Adding tests
- **chore**: Build process, dependencies, tools
- **ci**: CI/CD configuration

### Scope

- `api`: API endpoints
- `ml`: Machine learning model
- `db`: Database related
- `auth`: Authentication
- `ui`: User interface
- `docs`: Documentation

### Examples

```bash
# Feature
git commit -m "feat(api): add real-time traffic API endpoint"

# Bug fix
git commit -m "fix(ml): resolve model loading timeout issue"

# Documentation
git commit -m "docs: update installation guide with Docker instructions"

# Refactoring
git commit -m "refactor(auth): simplify JWT token validation"
```

### Commit Best Practices

- Write meaningful commit messages
- Keep commits atomic (single logical change)
- Don't commit debugging code
- Test before committing
- Reference issues: `Fixes #123`

---

## Pull Request Process

### Step 1: Sync with Upstream

```bash
# Fetch latest changes
git fetch upstream

# Rebase your branch
git rebase upstream/main
```

### Step 2: Create Pull Request

1. Push your branch to your fork
   ```bash
   git push origin feature/your-feature-name
   ```

2. Go to GitHub and create a pull request

3. Fill in the PR template:
   ```markdown
   ## Description
   Brief description of changes
   
   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update
   
   ## Related Issues
   Fixes #123
   
   ## Testing
   - [ ] Unit tests added
   - [ ] Integration tests added
   - [ ] Manual testing completed
   
   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Documentation updated
   - [ ] No new warnings generated
   - [ ] Tests pass locally
   ```

### Step 3: Address Feedback

- Respond to code review comments
- Make requested changes
- Push updates to your branch
- Don't force-push unless requested

### Step 4: Merge

Once approved:
- Squash commits if desired
- Ensure CI passes
- Maintainer will merge

---

## Testing Requirements

### Unit Tests

```python
# tests/test_models.py
import unittest
from models import User

class TestUserModel(unittest.TestCase):
    
    def setUp(self):
        """Set up test fixtures"""
        self.user = User(username='testuser', email='test@example.com')
    
    def test_user_creation(self):
        """Test user object creation"""
        self.assertEqual(self.user.username, 'testuser')
        self.assertEqual(self.user.email, 'test@example.com')
    
    def test_invalid_user(self):
        """Test invalid user raises error"""
        with self.assertRaises(ValueError):
            User(username='', email='test@example.com')

if __name__ == '__main__':
    unittest.main()
```

### Integration Tests

```python
# tests/test_api.py
def test_login_endpoint():
    """Test login API endpoint"""
    response = client.post('/login', json={
        'username': 'admin',
        'password': 'password123'
    })
    assert response.status_code == 200
    assert 'access_token' in response.json
```

### Run Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=.

# Run specific test file
pytest tests/test_models.py

# Run with verbose output
pytest -v
```

### Coverage Requirements

- Minimum 80% code coverage
- All public functions tested
- Error cases covered

---

## Documentation

### Update Documentation

1. **README.md**: Major changes to functionality
2. **API.md**: New endpoints or changes
3. **FEATURES.md**: New features
4. **Code comments**: Complex logic

### Documentation Style

```python
def complex_operation(data: dict) -> dict:
    """
    Perform complex operation on data.
    
    This function demonstrates proper documentation with examples
    and clear explanations of parameters and return values.
    """
```

---

## Reporting Issues

### Bug Report Template

```markdown
## Description
Describe the bug clearly and concisely.

## Reproduction Steps
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen?

## Actual Behavior
What actually happened?

## Environment
- OS: [e.g., Windows, Linux, macOS]
- Python Version: [e.g., 3.9]
- Flask Version: [version]

## Error Messages
Include any error messages or stack traces
```

### Feature Request Template

```markdown
## Description
Describe the desired feature.

## Motivation
Why is this feature needed?

## Proposed Solution
How should this be implemented?

## Alternatives
Any alternative approaches?
```

---

## Community

### Communication Channels

- **GitHub Issues**: Bug reports and feature requests
- **Discussions**: General questions and discussions
- **Email**: For security issues, contact security@example.com

### Standards

- Be respectful and professional
- Welcome newcomers
- Help answer questions
- Acknowledge contributions

---

## Development Workflow Summary

```
1. Fork repository
   ↓
2. Create feature branch
   ↓
3. Make changes with tests
   ↓
4. Commit with clear messages
   ↓
5. Push to your fork
   ↓
6. Create pull request
   ↓
7. Address code review comments
   ↓
8. Merge (by maintainer)
```

---

## Additional Resources

- [Python PEP 8 Style Guide](https://pep8.org/)
- [Google Python Style Guide](https://google.github.io/styleguide/pyguide.html)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Pytest Documentation](https://docs.pytest.org/)

---

## Questions?

- Check existing issues/discussions
- Read the documentation
- Ask in a new discussion
- Contact maintainers

---

Thank you for contributing! Every contribution helps make this project better.

Last Updated: 2024-04-05

# 🤝 Contributing to MzansiWorkfinder

Thank you for your interest in contributing to MzansiWorkfinder! This guide will help you get started with contributing to our project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Guidelines](#contributing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)

## 📜 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- Be respectful and inclusive
- Use welcoming and inclusive language
- Be constructive in feedback
- Focus on what's best for the community
- Show empathy towards other community members

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm
- MongoDB (local or Atlas)
- Git
- Basic knowledge of JavaScript, React, and Node.js

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/your-username/mzansi-workfinder.git
   cd mzansi-workfinder
   ```

3. Add the upstream remote:
   ```bash
   git remote add upstream https://github.com/original-owner/mzansi-workfinder.git
   ```

## 🛠️ Development Setup

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` with your development settings:
- Use a local MongoDB instance or MongoDB Atlas
- Add Twilio credentials (optional)
- Add OpenAI API key (optional)

### 3. Start Development Servers

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### 4. Verify Setup

- Backend: http://localhost:3000/health
- Frontend: http://localhost:3001
- API: http://localhost:3000/api/jobs

## 📝 Contributing Guidelines

### Types of Contributions

We welcome various types of contributions:

- **Bug Fixes** - Fix issues and bugs
- **Features** - Add new functionality
- **Documentation** - Improve docs and README
- **Tests** - Add or improve tests
- **Performance** - Optimize code and queries
- **UI/UX** - Improve user interface
- **Scraping** - Add new job sources
- **AI Features** - Enhance AI capabilities

### Before You Start

1. **Check existing issues** - Look for open issues that need attention
2. **Create an issue** - For new features, create an issue first
3. **Assign yourself** - Comment on the issue to claim it
4. **Create a branch** - Use a descriptive branch name

### Branch Naming

Use descriptive branch names:

```bash
# Feature branches
feature/whatsapp-notifications
feature/new-job-source
feature/user-profiles

# Bug fix branches
fix/mongodb-connection
fix/scraping-error
fix/ui-responsive

# Documentation branches
docs/api-documentation
docs/installation-guide
```

## 🔄 Pull Request Process

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes

- Write clean, readable code
- Follow our coding standards
- Add tests if applicable
- Update documentation

### 3. Commit Changes

Use conventional commit messages:

```bash
git add .
git commit -m "feat: add WhatsApp notification system"
git commit -m "fix: resolve MongoDB connection timeout"
git commit -m "docs: update installation guide"
```

### 4. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Create a pull request on GitHub with:
- Clear title and description
- Reference related issues
- Screenshots (for UI changes)
- Testing instructions

### 5. Review Process

- Maintainers will review your PR
- Address feedback and suggestions
- Update PR as needed
- Wait for approval and merge

## 🐛 Issue Reporting

### Before Creating an Issue

1. Search existing issues
2. Check if it's already reported
3. Verify it's not a duplicate

### Creating a Good Issue

Use our issue templates and include:

- **Clear title** - Descriptive and concise
- **Description** - What happened vs. what you expected
- **Steps to reproduce** - Detailed steps
- **Environment** - OS, Node.js version, etc.
- **Screenshots** - If applicable
- **Logs** - Error messages and logs

### Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `priority: high` - Urgent issues
- `priority: low` - Nice to have

## 📏 Coding Standards

### JavaScript/Node.js

```javascript
// Use const/let, not var
const express = require('express');
let userCount = 0;

// Use arrow functions
const getUser = async (id) => {
  return await User.findById(id);
};

// Use async/await
async function processJobs() {
  try {
    const jobs = await Job.find();
    return jobs;
  } catch (error) {
    logger.error('Error processing jobs:', error);
    throw error;
  }
}

// Use descriptive variable names
const jobSearchResults = await searchJobs(query);
const isUserActive = user.lastActive > Date.now() - 86400000;
```

### React Components

```jsx
// Use functional components with hooks
import React, { useState, useEffect } from 'react';

const JobCard = ({ job, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Effect logic
  }, []);

  return (
    <div className="job-card">
      <h3>{job.title}</h3>
      <button onClick={onDelete}>Delete</button>
    </div>
  );
};

export default JobCard;
```

### CSS/Styling

```css
/* Use BEM methodology */
.job-card {
  background: white;
  border-radius: 8px;
}

.job-card__header {
  padding: 16px;
}

.job-card__title {
  font-size: 1.25rem;
  font-weight: 600;
}

.job-card--featured {
  border: 2px solid #667eea;
}
```

### File Organization

```
src/
├── components/          # React components
│   ├── Dashboard.js
│   ├── JobCard.js
│   └── JobList.js
├── services/           # API services
│   └── api.js
├── utils/              # Utility functions
│   └── helpers.js
└── styles/             # CSS files
    ├── App.css
    └── components/
```

## 🧪 Testing

### Backend Testing

```javascript
// tests/jobs.test.js
const request = require('supertest');
const app = require('../server');

describe('Jobs API', () => {
  test('GET /api/jobs should return jobs', async () => {
    const response = await request(app)
      .get('/api/jobs')
      .expect(200);
    
    expect(response.body.jobs).toBeDefined();
    expect(Array.isArray(response.body.jobs)).toBe(true);
  });
});
```

### Frontend Testing

```javascript
// src/components/__tests__/JobCard.test.js
import { render, screen } from '@testing-library/react';
import JobCard from '../JobCard';

test('renders job title', () => {
  const job = {
    title: 'Software Developer',
    company: 'Tech Corp',
    location: 'Cape Town'
  };
  
  render(<JobCard job={job} />);
  expect(screen.getByText('Software Developer')).toBeInTheDocument();
});
```

### Running Tests

```bash
# Backend tests
npm test

# Frontend tests
cd frontend
npm test
```

## 📚 Documentation

### Code Documentation

```javascript
/**
 * Search for jobs based on query and location
 * @param {string} query - Search keywords
 * @param {string} location - Job location
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Array>} Array of job objects
 */
async function searchJobs(query, location, limit = 10) {
  // Implementation
}
```

### README Updates

When adding features:
- Update feature list
- Add usage examples
- Update configuration options
- Add troubleshooting steps

### API Documentation

Document new endpoints:
- HTTP method and path
- Request parameters
- Response format
- Example requests/responses

## 🎯 Areas for Contribution

### High Priority

- **New Job Sources** - Add more SA job boards
- **Mobile Responsiveness** - Improve mobile experience
- **Performance** - Optimize database queries
- **Error Handling** - Better error messages
- **Testing** - Add more test coverage

### Medium Priority

- **UI Improvements** - Better design and UX
- **Documentation** - More comprehensive docs
- **Monitoring** - Add health checks and metrics
- **Security** - Enhance security features
- **Internationalization** - Multi-language support

### Low Priority

- **Advanced Features** - Resume builder, interview prep
- **Analytics** - User behavior tracking
- **Integrations** - Email notifications, SMS
- **Mobile App** - React Native version

## 🏆 Recognition

Contributors will be recognized in:

- **README** - Contributors section
- **Release Notes** - Feature acknowledgments
- **GitHub** - Contributor badges
- **Community** - Special mentions

## ❓ Questions?

- **GitHub Discussions** - General questions
- **Issues** - Bug reports and feature requests
- **Discord/Slack** - Real-time chat (if available)
- **Email** - Direct contact for sensitive issues

## 📞 Contact

- **Maintainer** - [Your Name](mailto:your-email@example.com)
- **GitHub** - [@your-username](https://github.com/your-username)
- **Twitter** - [@your-handle](https://twitter.com/your-handle)

---

**Thank you for contributing to MzansiWorkfinder!** 🇿🇦

*Together, we can help more South Africans find their dream jobs.*
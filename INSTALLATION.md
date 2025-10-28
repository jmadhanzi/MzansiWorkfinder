# 🚀 MzansiWorkfinder Installation Guide

This guide will help you set up the MzansiWorkfinder application on your local machine or server.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git** - [Download here](https://git-scm.com/)

### Optional (for full functionality):
- **Twilio Account** (for WhatsApp integration)
- **OpenAI API Key** (for AI features)

## 🛠️ Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mzansi-workfinder
```

### 2. Install Dependencies

Install backend dependencies:
```bash
npm install
```

Install frontend dependencies:
```bash
cd frontend
npm install
cd ..
```

Or use the convenience script:
```bash
npm run install-all
```

### 3. Environment Configuration

Copy the example environment file:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/mzansiworkfinder

# Server Configuration
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3001

# Twilio WhatsApp Configuration (Optional)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# OpenAI Configuration (Optional)
OPENAI_API_KEY=your_openai_api_key_here

# Scraping Configuration
SCRAPE_ON_STARTUP=false
SCRAPING_INTERVAL_HOURS=6
```

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Create database: `mzansiworkfinder`
4. Update `MONGODB_URI` in `.env`

#### Option B: MongoDB Atlas (Recommended)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### 5. WhatsApp Integration (Optional)

1. Create [Twilio Account](https://www.twilio.com/)
2. Enable WhatsApp Sandbox
3. Get your credentials from Twilio Console
4. Update Twilio settings in `.env`
5. Set webhook URL: `https://your-domain.com/whatsapp`

### 6. AI Features (Optional)

1. Get OpenAI API key from [OpenAI Platform](https://platform.openai.com/)
2. Add key to `.env` file
3. AI features will be automatically enabled

## 🚀 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
npm run dev
# or
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Terminal 3 - Ngrok (for WhatsApp webhook):**
```bash
ngrok http 3000
```

### Production Mode

**Build frontend:**
```bash
cd frontend
npm run build
cd ..
```

**Start production server:**
```bash
NODE_ENV=production npm start
```

## 🌐 Access the Application

- **Frontend Dashboard:** http://localhost:3001
- **Backend API:** http://localhost:3000
- **API Health Check:** http://localhost:3000/health

## 📱 WhatsApp Setup

1. **Get Ngrok URL:**
   ```bash
   ngrok http 3000
   # Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
   ```

2. **Configure Twilio Webhook:**
   - Go to Twilio Console → Messaging → WhatsApp Sandbox
   - Set webhook URL: `https://your-ngrok-url.ngrok.io/whatsapp`
   - Save configuration

3. **Test WhatsApp:**
   - Send "join <sandbox-code>" to your Twilio WhatsApp number
   - Send "help" to see available commands

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |
| `FRONTEND_URL` | Frontend URL for CORS | No | http://localhost:3001 |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID | No | - |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | No | - |
| `TWILIO_WHATSAPP_NUMBER` | Twilio WhatsApp Number | No | - |
| `OPENAI_API_KEY` | OpenAI API Key | No | - |
| `SCRAPE_ON_STARTUP` | Run scraping on startup | No | false |
| `SCRAPING_INTERVAL_HOURS` | Scraping interval | No | 6 |

### Scraping Configuration

The application automatically scrapes jobs every 6 hours. You can:

1. **Change interval:** Update `SCRAPING_INTERVAL_HOURS` in `.env`
2. **Manual scraping:** Use the admin dashboard
3. **Disable auto-scraping:** Set `SCRAPING_INTERVAL_HOURS=0`

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
```
Error: MongoDB Connection Error
```
- Check if MongoDB is running
- Verify connection string in `.env`
- Ensure database exists

**2. Twilio Webhook Not Working**
```
Error: Twilio webhook not responding
```
- Verify ngrok is running
- Check webhook URL in Twilio console
- Review server logs

**3. No Jobs Found**
```
No jobs available right now
```
- Check network connectivity
- Update scraper selectors (sites may have changed)
- Review logs for scraping errors

**4. Frontend Not Loading**
```
Cannot connect to backend
```
- Ensure backend is running on port 3000
- Check CORS configuration
- Verify `FRONTEND_URL` in `.env`

### Logs

Check application logs:
```bash
# Backend logs
tail -f logs/combined.log
tail -f logs/error.log

# Or check console output
npm run dev
```

### Database Issues

**Reset database:**
```bash
# Connect to MongoDB
mongo
use mzansiworkfinder
db.dropDatabase()
```

**Check collections:**
```bash
mongo
use mzansiworkfinder
show collections
db.jobs.countDocuments()
db.users.countDocuments()
```

## 🔒 Security Considerations

1. **Environment Variables:** Never commit `.env` file
2. **API Keys:** Keep all API keys secure
3. **Database:** Use strong passwords for MongoDB
4. **CORS:** Configure proper CORS settings for production
5. **Rate Limiting:** Adjust rate limits based on usage

## 📊 Monitoring

### Health Checks

- **API Health:** `GET /health`
- **Database:** Check MongoDB connection
- **WhatsApp:** Test webhook endpoint

### Performance

- Monitor memory usage
- Check scraping performance
- Review error logs regularly

## 🚀 Deployment

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd frontend && npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### PM2 Deployment

```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section
2. Review application logs
3. Check GitHub issues
4. Create a new issue with details

## 🎉 Success!

Once everything is running:

1. ✅ Backend API responding
2. ✅ Frontend dashboard accessible
3. ✅ Database connected
4. ✅ WhatsApp webhook configured (optional)
5. ✅ AI features working (optional)

You're ready to help South African job seekers find their dream jobs! 🇿🇦

---

**Made with ❤️ for South African job seekers**
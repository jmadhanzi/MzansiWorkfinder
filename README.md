# 🇿🇦 MzansiWorkfinder - WhatsApp SA Job Finder

A complete AI-powered job finder for South Africa with WhatsApp chatbot interface and admin dashboard.

## ✨ Features

### WhatsApp Bot
- 🤖 **AI-Powered Search** - Natural language job search
- 💬 **Conversational Interface** - Chat naturally to find jobs
- 📱 **Save Jobs** - Bookmark interesting opportunities
- 🔔 **Notifications** - Get alerts for new jobs
- 👤 **User Profiles** - Track search history and preferences

### Admin Dashboard
- 📊 **Analytics** - View stats and user activity
- 🔍 **Job Management** - Search, filter, and manage jobs
- 🤖 **Scraper Control** - Trigger manual scraping
- 👥 **User Management** - View user data and activity
- 🧹 **Cleanup Tools** - Remove old job listings

### Backend
- 🕷️ **Multi-Source Scraping** - CareerJunction, Pnet, etc.
- 🤖 **OpenAI Integration** - Smart job matching
- 📅 **Scheduled Scraping** - Auto-update every 6 hours
- 💾 **MongoDB** - Persistent storage
- 🔒 **Security** - Rate limiting, input validation

## 🏗️ Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Twilio (WhatsApp API)
- OpenAI API
- Cheerio (Web scraping)
- Winston (Logging)

**Frontend:**
- React 18
- React Router
- Axios
- Lucide React (Icons)
- Date-fns

## 📋 Prerequisites

- Node.js 16+ and npm
- MongoDB (local or Atlas account)
- Twilio account with WhatsApp enabled
- OpenAI API key (optional, for AI features)
- Git

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd MzansiWorkfinder
npm install
cd frontend && npm install && cd ..
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:
- MongoDB URI
- Twilio SID, Auth Token, and Number
- OpenAI API key (optional)

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
npm start
# or for development:
npm run dev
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

### 4. Configure Twilio Webhook

1. Copy your ngrok HTTPS URL
2. Go to Twilio Console → Messaging → WhatsApp Sandbox
3. Set webhook to: `https://your-ngrok-url.ngrok.io/whatsapp`

## 📱 Using the WhatsApp Bot

Send messages to your Twilio WhatsApp number:

```
developer
software engineer in Cape Town
senior python developer
help
latest
save 1
my profile
my jobs
```

## 🎛️ Admin Dashboard

Access at `http://localhost:3001`

- View metrics and statistics
- Manage jobs and users
- Trigger manual scraping
- Clean old job listings

## 📚 Documentation

For detailed setup, deployment, and troubleshooting instructions, see the sections below.

## 🐛 Troubleshooting

**MongoDB Connection Failed:**
- Ensure MongoDB is running
- Check connection string in `.env`

**Twilio Webhook Not Working:**
- Verify ngrok is running
- Check webhook URL in Twilio console
- Review server logs

**No Jobs Found:**
- Update scraper selectors (sites may have changed)
- Check network connectivity
- Review logs for errors

## 🤝 Contributing

Contributions welcome! Please fork the repository and submit a pull request.

## 📄 License

MIT License

## 🙏 Acknowledgments

- Twilio for WhatsApp API
- OpenAI for AI capabilities
- South African job boards
- Open source community

Made with ❤️ for South African job seekers

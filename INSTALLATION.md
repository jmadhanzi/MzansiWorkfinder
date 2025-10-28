# Installation Guide - MzansiWorkfinder

Complete step-by-step guide to install and run MzansiWorkfinder on your local machine.

## Prerequisites

Before starting, ensure you have:

- **Node.js 16+** and npm installed ([Download](https://nodejs.org/))
- **MongoDB** installed locally OR a MongoDB Atlas account ([Get Started](https://www.mongodb.com/))
- **Twilio account** with WhatsApp enabled ([Sign Up](https://www.twilio.com/))
- **OpenAI API key** (optional, for AI features) ([Get Key](https://platform.openai.com/))
- **Git** installed

## Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd MzansiWorkfinder
```

## Step 2: Install Dependencies

### Backend Dependencies

```bash
npm install
```

### Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

## Step 3: Set Up MongoDB

### Option A: Local MongoDB

1. **Install MongoDB:**

   **macOS:**
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   ```

   **Ubuntu/Debian:**
   ```bash
   sudo apt-get install -y mongodb-org
   ```

   **Windows:**
   Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

2. **Start MongoDB:**

   **macOS:**
   ```bash
   brew services start mongodb-community
   ```

   **Linux:**
   ```bash
   sudo systemctl start mongod
   ```

   **Windows:**
   MongoDB starts automatically as a service

3. **Verify MongoDB is running:**
   ```bash
   mongosh
   ```

### Option B: MongoDB Atlas (Cloud - Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (M0 Free tier)
4. Wait for cluster to deploy (5-10 minutes)
5. Click "Connect" → "Connect your application"
6. Copy the connection string
7. Create database user:
   - Username: `mzansiuser`
   - Password: (choose a strong password)
8. Whitelist IP address: `0.0.0.0/0` (for development)
9. Save the connection string for next step

## Step 4: Set Up Twilio WhatsApp

1. **Sign up for Twilio:**
   - Go to [Twilio](https://www.twilio.com/)
   - Create a free account
   - Verify your email and phone number

2. **Access WhatsApp Sandbox:**
   - Go to Console → Messaging → Try it out → Send a WhatsApp message
   - You'll see instructions to join the sandbox

3. **Join the Sandbox:**
   - Send the code (e.g., `join <your-code>`) to the Twilio WhatsApp number
   - You'll receive a confirmation message

4. **Get Your Credentials:**
   - **Account SID**: Found in Console Dashboard
   - **Auth Token**: Found in Console Dashboard (click "View" to reveal)
   - **Twilio Number**: WhatsApp sandbox number (e.g., +14155238886)

5. **Save credentials** for the next step

## Step 5: Get OpenAI API Key (Optional)

For AI-powered features:

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy and save the key (you won't see it again!)

## Step 6: Configure Environment Variables

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit .env file:**
   ```bash
   nano .env
   # or use your preferred editor
   ```

3. **Fill in your credentials:**

   ```env
   # MongoDB Configuration
   MONGO_URI=mongodb://localhost:27017/sa_jobs
   # OR for Atlas: mongodb+srv://mzansiuser:password@cluster.mongodb.net/sa_jobs

   # Twilio Configuration
   TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_NUMBER=+14155238886

   # OpenAI Configuration (Optional)
   OPENAI_API_KEY=sk-your-openai-key-here

   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:3001
   ```

4. **Save the file**

## Step 7: Set Up ngrok (for WhatsApp Webhook)

ngrok creates a secure tunnel to your localhost, required for Twilio webhooks.

1. **Install ngrok:**

   **macOS:**
   ```bash
   brew install ngrok
   ```

   **Linux:**
   ```bash
   wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.tgz
   tar -xvzf ngrok-v3-stable-linux-amd64.tgz
   sudo mv ngrok /usr/local/bin
   ```

   **Windows:**
   Download from [ngrok.com/download](https://ngrok.com/download)

2. **Sign up for ngrok** (free): [ngrok.com](https://ngrok.com/)

3. **Authenticate ngrok:**
   ```bash
   ngrok config add-authtoken <your-auth-token>
   ```

## Step 8: Run the Application

You'll need **3 terminal windows**.

### Terminal 1: Start Backend

```bash
npm start
# or for development with auto-reload:
npm run dev
```

You should see:
```
🚀 MzansiWorkfinder server running on port 3000
MongoDB Connected: localhost
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm start
```

Browser will open at `http://localhost:3001`

### Terminal 3: Start ngrok

```bash
ngrok http 3000
```

You should see:
```
Forwarding    https://abc123.ngrok.io -> http://localhost:3000
```

**Important:** Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

## Step 9: Configure Twilio Webhook

1. Go to [Twilio Console](https://console.twilio.com/)
2. Navigate to: **Messaging** → **Settings** → **WhatsApp Sandbox Settings**
3. Under "When a message comes in":
   - Paste: `https://your-ngrok-url.ngrok.io/whatsapp`
   - Example: `https://abc123.ngrok.io/whatsapp`
   - Method: **POST**
4. Click **Save**

## Step 10: Test the Application

### Test WhatsApp Bot

1. **Send a message** to the Twilio WhatsApp number
2. Try these commands:
   ```
   help
   developer
   nurse in Cape Town
   latest
   ```

3. You should receive job listings!

### Test Admin Dashboard

1. **Open browser**: `http://localhost:3001`
2. You should see the dashboard with stats
3. Navigate to "Jobs" to see job listings
4. Try triggering a manual scrape

## Troubleshooting

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
mongosh

# If not running, start it:
brew services start mongodb-community  # macOS
sudo systemctl start mongod           # Linux
```

### Twilio Webhook Not Working

1. ✅ Verify ngrok is running
2. ✅ Check webhook URL in Twilio console includes `/whatsapp`
3. ✅ Ensure backend server is running
4. ✅ Check backend terminal for incoming requests
5. ✅ Verify you joined the WhatsApp sandbox

### No Jobs Found

1. Jobs need to be scraped first
2. Go to Dashboard → Scraper Control
3. Enter keyword (e.g., "developer") and location (e.g., "Johannesburg")
4. Click "Start Scraping"
5. Wait 30 seconds, then search again

### Frontend Can't Connect to Backend

1. ✅ Ensure backend is running on port 3000
2. ✅ Check `FRONTEND_URL` in `.env`
3. ✅ Clear browser cache
4. ✅ Check browser console for CORS errors

### OpenAI Errors

- OpenAI is optional - app works without it
- Verify API key is correct
- Check API quota at [OpenAI Platform](https://platform.openai.com/account/usage)
- Ensure you have credits available

## Next Steps

### Production Deployment

For production deployment, see:
- [Railway Deployment](https://railway.app/)
- [Heroku Deployment](https://www.heroku.com/)
- [DigitalOcean Deployment](https://www.digitalocean.com/)

### Updating Scrapers

If job sites change their HTML structure:

1. Open `backend/services/jobsScraper.js`
2. Update selectors for the specific site
3. Test with manual scraping

### Adding New Job Sources

1. Add new scraper function in `jobsScraper.js`
2. Add to `scrapeAllJobs()` sources array
3. Test thoroughly

## Support

If you encounter issues:

1. Check logs in `logs/` directory
2. Review backend terminal output
3. Check browser console (F12)
4. Verify all credentials in `.env`

## Success!

You should now have:

- ✅ Backend running on `http://localhost:3000`
- ✅ Frontend running on `http://localhost:3001`
- ✅ WhatsApp bot responding to messages
- ✅ Admin dashboard accessible
- ✅ Job scraping working

Happy job finding! 🇿🇦

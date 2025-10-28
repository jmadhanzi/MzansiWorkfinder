require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const connectDB = require('./config/database');
const logger = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { scrapeAllJobs } = require('./services/jobsScraper');

// Import routes
const whatsappRoutes = require('./routes/whatsapp');
const jobsRoutes = require('./routes/jobs');
const adminRoutes = require('./routes/admin');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

// Apply rate limiting to API routes
app.use('/api/', limiter);

// Separate rate limiter for WhatsApp webhook (more lenient)
const whatsappLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: 'Too many messages, please slow down.',
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'MzansiWorkfinder API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/whatsapp', whatsappLimiter, whatsappRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware (must be last)
app.use(errorHandler);

// Scheduled job scraping (runs every 6 hours)
cron.schedule('0 */6 * * *', async () => {
  logger.info('Starting scheduled job scraping...');

  try {
    const keywords = ['developer', 'engineer', 'manager', 'designer', 'analyst'];
    const locations = ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'];

    for (const keyword of keywords) {
      for (const location of locations) {
        await scrapeAllJobs(keyword, location);

        // Wait 5 seconds between scrapes to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    logger.info('Scheduled job scraping completed successfully');
  } catch (error) {
    logger.error('Error in scheduled job scraping:', error);
  }
});

// Initial scraping on startup (optional)
if (process.env.SCRAPE_ON_STARTUP === 'true') {
  logger.info('Running initial job scraping on startup...');

  setTimeout(async () => {
    try {
      await scrapeAllJobs('developer', 'Johannesburg');
      logger.info('Initial scraping completed');
    } catch (error) {
      logger.error('Error in initial scraping:', error);
    }
  }, 5000); // Wait 5 seconds after startup
}

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`🚀 MzansiWorkfinder server running on port ${PORT}`);
  logger.info(`📱 WhatsApp webhook: http://localhost:${PORT}/whatsapp`);
  logger.info(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;

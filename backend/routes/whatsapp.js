const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const User = require('../models/User');
const { sendWhatsAppMessage } = require('../services/twilioService');
const { getAIJobRecommendations } = require('../services/aiService');
const logger = require('../utils/logger');

// WhatsApp webhook endpoint
router.post('/', async (req, res) => {
  try {
    const { Body, From } = req.body;
    const userMessage = Body?.trim().toLowerCase();
    const userNumber = From;

    logger.info(`WhatsApp message from ${userNumber}: ${userMessage}`);

    // Find or create user
    let user = await User.findOne({ whatsappNumber: userNumber });

    if (!user) {
      user = await User.create({
        whatsappNumber: userNumber,
        name: 'User',
      });

      // Send welcome message
      const welcomeMessage = `Welcome to MzansiWorkfinder! 🇿🇦\n\nI'll help you find jobs in South Africa.\n\n*How to use:*\n• Just type what you're looking for (e.g., "developer" or "nurse in Cape Town")\n• Type *help* for more commands\n• Type *latest* for newest jobs\n\nWhat job are you looking for?`;

      await sendWhatsAppMessage(userNumber, welcomeMessage);
      return res.status(200).send('OK');
    }

    // Update user activity
    await user.updateLastActive();

    // Handle commands
    if (userMessage === 'help') {
      const helpMessage = `*MzansiWorkfinder Commands:*\n\n` +
        `🔍 *Search:* Just type keywords\n` +
        `   Example: "developer" or "nurse in Durban"\n\n` +
        `📋 *latest* - See newest jobs\n` +
        `💾 *save [number]* - Save a job from results\n` +
        `📱 *my jobs* - View saved jobs\n` +
        `👤 *my profile* - View your profile\n` +
        `🔔 *notify on/off* - Toggle notifications\n` +
        `❓ *help* - Show this message`;

      await sendWhatsAppMessage(userNumber, helpMessage);
      return res.status(200).send('OK');
    }

    if (userMessage === 'latest') {
      const latestJobs = await Job.find({ isActive: true })
        .sort({ postedDate: -1 })
        .limit(5);

      if (latestJobs.length === 0) {
        await sendWhatsAppMessage(userNumber, 'No jobs available right now. Try again later!');
        return res.status(200).send('OK');
      }

      let response = '*Latest Jobs:*\n\n';
      latestJobs.forEach((job, index) => {
        response += `*${index + 1}. ${job.title}*\n`;
        response += `🏢 ${job.company}\n`;
        response += `📍 ${job.location}\n`;
        response += `💰 ${job.salary}\n`;
        response += `🔗 ${job.url}\n\n`;
      });

      response += `Type *save [number]* to save a job (e.g., "save 1")`;

      await sendWhatsAppMessage(userNumber, response);
      return res.status(200).send('OK');
    }

    if (userMessage.startsWith('save ')) {
      const jobNumber = parseInt(userMessage.split(' ')[1]);

      if (isNaN(jobNumber)) {
        await sendWhatsAppMessage(userNumber, 'Please specify a valid job number (e.g., "save 1")');
        return res.status(200).send('OK');
      }

      // Get latest jobs (assuming user is saving from latest search)
      const latestJobs = await Job.find({ isActive: true })
        .sort({ postedDate: -1 })
        .limit(10);

      if (jobNumber < 1 || jobNumber > latestJobs.length) {
        await sendWhatsAppMessage(userNumber, `Please choose a number between 1 and ${latestJobs.length}`);
        return res.status(200).send('OK');
      }

      const jobToSave = latestJobs[jobNumber - 1];
      await user.saveJob(jobToSave._id);

      await sendWhatsAppMessage(userNumber, `✅ Saved: ${jobToSave.title} at ${jobToSave.company}`);
      return res.status(200).send('OK');
    }

    if (userMessage === 'my jobs') {
      const userWithJobs = await User.findById(user._id).populate('savedJobs.job');

      if (userWithJobs.savedJobs.length === 0) {
        await sendWhatsAppMessage(userNumber, 'You have no saved jobs yet. Search for jobs and save them!');
        return res.status(200).send('OK');
      }

      let response = '*Your Saved Jobs:*\n\n';
      userWithJobs.savedJobs.forEach((saved, index) => {
        const job = saved.job;
        if (job) {
          response += `*${index + 1}. ${job.title}*\n`;
          response += `🏢 ${job.company}\n`;
          response += `📍 ${job.location}\n`;
          response += `🔗 ${job.url}\n\n`;
        }
      });

      await sendWhatsAppMessage(userNumber, response);
      return res.status(200).send('OK');
    }

    if (userMessage === 'my profile') {
      let response = `*Your Profile:*\n\n`;
      response += `📱 Number: ${user.whatsappNumber}\n`;
      response += `💬 Messages sent: ${user.messageCount}\n`;
      response += `💾 Saved jobs: ${user.savedJobs.length}\n`;
      response += `🔔 Notifications: ${user.notifications.enabled ? 'On' : 'Off'}\n`;

      if (user.profile.preferredLocation) {
        response += `📍 Preferred location: ${user.profile.preferredLocation}\n`;
      }

      await sendWhatsAppMessage(userNumber, response);
      return res.status(200).send('OK');
    }

    if (userMessage === 'notify on') {
      user.notifications.enabled = true;
      await user.save();
      await sendWhatsAppMessage(userNumber, '🔔 Notifications enabled! You\'ll receive job alerts.');
      return res.status(200).send('OK');
    }

    if (userMessage === 'notify off') {
      user.notifications.enabled = false;
      await user.save();
      await sendWhatsAppMessage(userNumber, '🔕 Notifications disabled.');
      return res.status(200).send('OK');
    }

    // Default: Search for jobs
    // Parse location from message (e.g., "developer in Cape Town")
    let query = userMessage;
    let location = '';

    if (userMessage.includes(' in ')) {
      const parts = userMessage.split(' in ');
      query = parts[0].trim();
      location = parts[1].trim();
    }

    // Save search history
    await user.addSearchHistory(query, location);

    // Search for jobs
    const jobs = await Job.searchJobs(query, location, 5);

    if (jobs.length === 0) {
      await sendWhatsAppMessage(
        userNumber,
        `No jobs found for "${userMessage}". Try different keywords or check back later!`
      );
      return res.status(200).send('OK');
    }

    // Increment views for found jobs
    jobs.forEach(job => job.incrementViews());

    let response = `*Found ${jobs.length} jobs:*\n\n`;
    jobs.forEach((job, index) => {
      response += `*${index + 1}. ${job.title}*\n`;
      response += `🏢 ${job.company}\n`;
      response += `📍 ${job.location}\n`;
      response += `💰 ${job.salary}\n`;
      response += `🔗 ${job.url}\n\n`;
    });

    response += `Type *save [number]* to save a job (e.g., "save 1")`;

    await sendWhatsAppMessage(userNumber, response);
    res.status(200).send('OK');

  } catch (error) {
    logger.error('WhatsApp webhook error:', error);
    res.status(500).send('Error');
  }
});

module.exports = router;

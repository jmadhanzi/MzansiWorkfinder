const twilio = require('twilio');
const logger = require('../utils/logger');

let twilioClient = null;

// Initialize Twilio client
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    logger.info('Twilio client initialized successfully');
  } else {
    logger.warn('Twilio credentials not found - WhatsApp messaging will be disabled');
  }
} catch (error) {
  logger.error('Error initializing Twilio:', error);
}

/**
 * Send WhatsApp message to a user
 * @param {string} to - Recipient WhatsApp number (with whatsapp: prefix)
 * @param {string} message - Message content
 * @returns {Promise} - Twilio message response
 */
async function sendWhatsAppMessage(to, message) {
  if (!twilioClient) {
    logger.error('Twilio client not initialized - cannot send message');
    return null;
  }

  try {
    // Ensure 'to' number has whatsapp: prefix
    const recipientNumber = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || process.env.TWILIO_WHATSAPP_SANDBOX_NUMBER;

    const response = await twilioClient.messages.create({
      body: message,
      from: fromNumber,
      to: recipientNumber,
    });

    logger.info(`WhatsApp message sent to ${recipientNumber}: ${response.sid}`);
    return response;

  } catch (error) {
    logger.error('Error sending WhatsApp message:', error);
    throw error;
  }
}

/**
 * Send WhatsApp message with media (image, PDF, etc.)
 * @param {string} to - Recipient WhatsApp number
 * @param {string} message - Message content
 * @param {string} mediaUrl - URL of media to send
 * @returns {Promise} - Twilio message response
 */
async function sendWhatsAppMessageWithMedia(to, message, mediaUrl) {
  if (!twilioClient) {
    logger.error('Twilio client not initialized - cannot send message');
    return null;
  }

  try {
    const recipientNumber = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || process.env.TWILIO_WHATSAPP_SANDBOX_NUMBER;

    const response = await twilioClient.messages.create({
      body: message,
      from: fromNumber,
      to: recipientNumber,
      mediaUrl: [mediaUrl],
    });

    logger.info(`WhatsApp message with media sent to ${recipientNumber}: ${response.sid}`);
    return response;

  } catch (error) {
    logger.error('Error sending WhatsApp message with media:', error);
    throw error;
  }
}

/**
 * Send bulk WhatsApp messages
 * @param {Array} recipients - Array of {number, message} objects
 * @returns {Promise<Array>} - Array of results
 */
async function sendBulkWhatsAppMessages(recipients) {
  if (!twilioClient) {
    logger.error('Twilio client not initialized - cannot send messages');
    return [];
  }

  const results = [];

  for (const recipient of recipients) {
    try {
      const result = await sendWhatsAppMessage(recipient.number, recipient.message);
      results.push({ success: true, recipient: recipient.number, result });

      // Rate limiting: wait 100ms between messages
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      logger.error(`Failed to send message to ${recipient.number}:`, error);
      results.push({ success: false, recipient: recipient.number, error: error.message });
    }
  }

  logger.info(`Bulk messages sent: ${results.filter(r => r.success).length}/${recipients.length} successful`);
  return results;
}

/**
 * Validate WhatsApp number format
 * @param {string} number - Phone number to validate
 * @returns {boolean} - True if valid
 */
function isValidWhatsAppNumber(number) {
  // Remove whatsapp: prefix if present
  const cleanNumber = number.replace('whatsapp:', '');

  // Check if it starts with + and has 10-15 digits
  const phoneRegex = /^\+\d{10,15}$/;
  return phoneRegex.test(cleanNumber);
}

module.exports = {
  sendWhatsAppMessage,
  sendWhatsAppMessageWithMedia,
  sendBulkWhatsAppMessages,
  isValidWhatsAppNumber,
};

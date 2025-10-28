const OpenAI = require('openai');
const logger = require('../utils/logger');

let openai = null;

// Initialize OpenAI only if API key is provided
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  logger.info('OpenAI service initialized');
} else {
  logger.warn('OpenAI API key not found - AI features will be disabled');
}

/**
 * Get AI-powered job recommendations
 * @param {string} userMessage - User's search query
 * @param {Array} jobs - List of jobs to analyze
 * @returns {Object} - Recommended jobs with explanations
 */
async function getAIJobRecommendations(userMessage, jobs) {
  if (!openai) {
    logger.warn('OpenAI not configured - returning all jobs');
    return {
      recommendations: jobs.slice(0, 5),
      explanation: 'AI recommendations not available',
    };
  }

  try {
    const jobsText = jobs.map((job, index) =>
      `${index + 1}. ${job.title} at ${job.company} - ${job.location}\n   ${job.description.substring(0, 200)}...`
    ).join('\n\n');

    const prompt = `You are a job recommendation assistant for South Africa. A user is looking for: "${userMessage}"

Here are available jobs:
${jobsText}

Please:
1. Recommend the top 3-5 most relevant jobs from the list
2. Explain why each job is a good match
3. Keep responses concise and friendly

Return your response in this format:
RECOMMENDATIONS:
[Job number]. [Job title] - [Brief reason why it matches]

EXPLANATION:
[Overall explanation of the recommendations]`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.7,
    });

    const aiResponse = response.choices[0].message.content;

    logger.info('AI recommendation generated successfully');

    return {
      recommendations: jobs.slice(0, 5), // Return top 5 for now
      aiResponse,
    };

  } catch (error) {
    logger.error('Error getting AI recommendations:', error);
    return {
      recommendations: jobs.slice(0, 5),
      explanation: 'AI recommendations temporarily unavailable',
    };
  }
}

/**
 * Parse user intent from message
 * @param {string} message - User's message
 * @returns {Object} - Parsed intent with keyword and location
 */
async function parseUserIntent(message) {
  if (!openai) {
    // Fallback parsing without AI
    const parts = message.toLowerCase().split(' in ');
    return {
      keyword: parts[0].trim(),
      location: parts[1]?.trim() || '',
    };
  }

  try {
    const prompt = `Extract the job keyword and location from this message: "${message}"

Examples:
"developer" -> keyword: "developer", location: ""
"nurse in Cape Town" -> keyword: "nurse", location: "Cape Town"
"software engineer jobs in Johannesburg" -> keyword: "software engineer", location: "Johannesburg"

Return as JSON: {"keyword": "...", "location": "..."}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 100,
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content);
    return result;

  } catch (error) {
    logger.error('Error parsing user intent:', error);

    // Fallback parsing
    const parts = message.toLowerCase().split(' in ');
    return {
      keyword: parts[0].trim(),
      location: parts[1]?.trim() || '',
    };
  }
}

/**
 * Generate personalized job alert message
 * @param {Object} user - User object
 * @param {Array} newJobs - New jobs matching user preferences
 * @returns {string} - Formatted alert message
 */
async function generateJobAlert(user, newJobs) {
  if (!openai || newJobs.length === 0) {
    return null;
  }

  try {
    const jobsText = newJobs.map(job =>
      `- ${job.title} at ${job.company} (${job.location})`
    ).join('\n');

    const prompt = `Create a friendly, concise WhatsApp message to alert a user about new jobs.

User preferences: ${user.profile.preferredLocation || 'Any location'}
Skills: ${user.profile.skills?.join(', ') || 'Not specified'}

New jobs:
${jobsText}

Keep it under 300 characters, enthusiastic but professional.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
      temperature: 0.8,
    });

    return response.choices[0].message.content;

  } catch (error) {
    logger.error('Error generating job alert:', error);
    return null;
  }
}

module.exports = {
  getAIJobRecommendations,
  parseUserIntent,
  generateJobAlert,
};

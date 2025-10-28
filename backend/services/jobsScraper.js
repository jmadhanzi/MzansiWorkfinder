const axios = require('axios');
const cheerio = require('cheerio');
const Job = require('../models/Job');
const logger = require('../utils/logger');

// Scrape CareerJunction
async function scrapeCareerJunction(keyword = 'developer', location = '') {
  const jobs = [];

  try {
    const searchUrl = `https://www.careerjunction.co.za/jobs/results?keywords=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`;

    logger.info(`Scraping CareerJunction: ${searchUrl}`);

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Note: Selectors may need updating if website structure changes
    $('.job-result-item, .job-item, article.job').each((index, element) => {
      try {
        const title = $(element).find('.job-title, h2, h3').first().text().trim();
        const company = $(element).find('.company-name, .company').first().text().trim();
        const jobLocation = $(element).find('.location, .job-location').first().text().trim() || location || 'South Africa';
        const description = $(element).find('.job-description, .description').first().text().trim() || 'No description available';
        const salary = $(element).find('.salary, .compensation').first().text().trim() || 'Not specified';
        const url = $(element).find('a').first().attr('href');

        if (title && company && url) {
          const fullUrl = url.startsWith('http') ? url : `https://www.careerjunction.co.za${url}`;

          jobs.push({
            title,
            company,
            location: jobLocation,
            description: description.substring(0, 500),
            salary,
            source: 'CareerJunction',
            url: fullUrl,
            keywords: keyword.toLowerCase().split(' '),
          });
        }
      } catch (err) {
        logger.error('Error parsing CareerJunction job:', err);
      }
    });

    logger.info(`CareerJunction: Found ${jobs.length} jobs`);

  } catch (error) {
    logger.error('CareerJunction scraping error:', error.message);
  }

  return jobs;
}

// Scrape Pnet
async function scrapePnet(keyword = 'developer', location = '') {
  const jobs = [];

  try {
    const searchUrl = `https://www.pnet.co.za/jobs/search-results.html?s=${encodeURIComponent(keyword)}&l=${encodeURIComponent(location)}`;

    logger.info(`Scraping Pnet: ${searchUrl}`);

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Note: Selectors may need updating if website structure changes
    $('.job-listing, .job-item, article').each((index, element) => {
      try {
        const title = $(element).find('.job-title, h2, h3').first().text().trim();
        const company = $(element).find('.company, .employer').first().text().trim();
        const jobLocation = $(element).find('.location, .area').first().text().trim() || location || 'South Africa';
        const description = $(element).find('.job-desc, .description').first().text().trim() || 'No description available';
        const salary = $(element).find('.salary, .package').first().text().trim() || 'Not specified';
        const url = $(element).find('a').first().attr('href');

        if (title && company && url) {
          const fullUrl = url.startsWith('http') ? url : `https://www.pnet.co.za${url}`;

          jobs.push({
            title,
            company,
            location: jobLocation,
            description: description.substring(0, 500),
            salary,
            source: 'Pnet',
            url: fullUrl,
            keywords: keyword.toLowerCase().split(' '),
          });
        }
      } catch (err) {
        logger.error('Error parsing Pnet job:', err);
      }
    });

    logger.info(`Pnet: Found ${jobs.length} jobs`);

  } catch (error) {
    logger.error('Pnet scraping error:', error.message);
  }

  return jobs;
}

// Scrape Indeed South Africa
async function scrapeIndeed(keyword = 'developer', location = '') {
  const jobs = [];

  try {
    const searchUrl = `https://za.indeed.com/jobs?q=${encodeURIComponent(keyword)}&l=${encodeURIComponent(location)}`;

    logger.info(`Scraping Indeed: ${searchUrl}`);

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Note: Selectors may need updating if website structure changes
    $('.job_seen_beacon, .jobsearch-SerpJobCard, .result').each((index, element) => {
      try {
        const title = $(element).find('.jobTitle, h2.title').first().text().trim();
        const company = $(element).find('.companyName, .company').first().text().trim();
        const jobLocation = $(element).find('.companyLocation, .location').first().text().trim() || location || 'South Africa';
        const description = $(element).find('.job-snippet, .summary').first().text().trim() || 'No description available';
        const salary = $(element).find('.salary-snippet, .salaryText').first().text().trim() || 'Not specified';
        const url = $(element).find('a.jcs-JobTitle, h2.title a').first().attr('href');

        if (title && company && url) {
          const fullUrl = url.startsWith('http') ? url : `https://za.indeed.com${url}`;

          jobs.push({
            title,
            company,
            location: jobLocation,
            description: description.substring(0, 500),
            salary,
            source: 'Indeed',
            url: fullUrl,
            keywords: keyword.toLowerCase().split(' '),
          });
        }
      } catch (err) {
        logger.error('Error parsing Indeed job:', err);
      }
    });

    logger.info(`Indeed: Found ${jobs.length} jobs`);

  } catch (error) {
    logger.error('Indeed scraping error:', error.message);
  }

  return jobs;
}

// Main scraping function
async function scrapeAllJobs(keyword = 'developer', location = '') {
  logger.info(`Starting job scrape for: ${keyword} in ${location}`);

  try {
    // Scrape from all sources in parallel
    const sources = [
      scrapeCareerJunction(keyword, location),
      scrapePnet(keyword, location),
      scrapeIndeed(keyword, location),
    ];

    const results = await Promise.allSettled(sources);

    // Flatten all results
    const allJobs = results
      .filter(result => result.status === 'fulfilled')
      .flatMap(result => result.value);

    logger.info(`Total jobs scraped: ${allJobs.length}`);

    // Save jobs to database (avoid duplicates)
    let savedCount = 0;
    for (const jobData of allJobs) {
      try {
        await Job.findOneAndUpdate(
          { url: jobData.url },
          {
            ...jobData,
            scrapedDate: new Date(),
            isActive: true,
          },
          { upsert: true, new: true }
        );
        savedCount++;
      } catch (err) {
        // Ignore duplicate key errors
        if (err.code !== 11000) {
          logger.error('Error saving job:', err);
        }
      }
    }

    logger.info(`Jobs saved to database: ${savedCount}`);
    return savedCount;

  } catch (error) {
    logger.error('Error in scrapeAllJobs:', error);
    throw error;
  }
}

module.exports = {
  scrapeAllJobs,
  scrapeCareerJunction,
  scrapePnet,
  scrapeIndeed,
};

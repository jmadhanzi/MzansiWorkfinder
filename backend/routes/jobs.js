const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { scrapeAllJobs } = require('../services/jobsScraper');
const logger = require('../utils/logger');
const Joi = require('joi');

// Validation schemas
const jobQuerySchema = Joi.object({
  search: Joi.string().allow(''),
  location: Joi.string().allow(''),
  source: Joi.string().allow(''),
  jobType: Joi.string().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sortBy: Joi.string().valid('postedDate', 'views', 'applications').default('postedDate'),
  order: Joi.string().valid('asc', 'desc').default('desc'),
});

// Get all jobs with filtering, pagination, and sorting
router.get('/', async (req, res) => {
  try {
    // Validate query params
    const { error, value } = jobQuerySchema.validate(req.query);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { search, location, source, jobType, page, limit, sortBy, order } = value;

    // Build query
    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (location) {
      query.location = new RegExp(location, 'i');
    }

    if (source) {
      query.source = source;
    }

    if (jobType && jobType !== 'Not specified') {
      query.jobType = jobType;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build sort object
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    // Execute query
    const [jobs, total] = await Promise.all([
      Job.find(query).sort(sort).skip(skip).limit(limit),
      Job.countDocuments(query),
    ]);

    res.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    logger.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// Get job statistics
router.get('/stats', async (req, res) => {
  try {
    const [
      totalJobs,
      activeJobs,
      jobsBySource,
      jobsByLocation,
      recentJobs,
    ] = await Promise.all([
      Job.countDocuments(),
      Job.countDocuments({ isActive: true }),
      Job.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$source', count: { $sum: 1 } } },
      ]),
      Job.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$location', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Job.countDocuments({
        isActive: true,
        scrapedDate: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
    ]);

    res.json({
      totalJobs,
      activeJobs,
      jobsBySource,
      jobsByLocation,
      recentJobs,
    });

  } catch (error) {
    logger.error('Error fetching job stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get single job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);

  } catch (error) {
    logger.error('Error fetching job:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// Trigger manual scraping
router.post('/scrape', async (req, res) => {
  try {
    const { keyword, location } = req.body;

    logger.info(`Manual scrape triggered for: ${keyword} in ${location}`);

    // Run scraping in background
    scrapeAllJobs(keyword, location)
      .then(count => {
        logger.info(`Manual scrape completed: ${count} jobs found`);
      })
      .catch(err => {
        logger.error('Manual scrape error:', err);
      });

    res.json({
      message: 'Scraping started in background',
      keyword,
      location,
    });

  } catch (error) {
    logger.error('Error triggering scrape:', error);
    res.status(500).json({ error: 'Failed to trigger scraping' });
  }
});

// Clean old jobs
router.post('/clean', async (req, res) => {
  try {
    const { daysOld = 30 } = req.body;

    const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);

    const result = await Job.updateMany(
      { scrapedDate: { $lt: cutoffDate }, isActive: true },
      { $set: { isActive: false } }
    );

    logger.info(`Cleaned ${result.modifiedCount} old jobs`);

    res.json({
      message: `Deactivated ${result.modifiedCount} jobs older than ${daysOld} days`,
      count: result.modifiedCount,
    });

  } catch (error) {
    logger.error('Error cleaning jobs:', error);
    res.status(500).json({ error: 'Failed to clean jobs' });
  }
});

// Update job
router.put('/:id', async (req, res) => {
  try {
    const updates = req.body;

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(job);

  } catch (error) {
    logger.error('Error updating job:', error);
    res.status(500).json({ error: 'Failed to update job' });
  }
});

// Delete job
router.delete('/:id', async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });

  } catch (error) {
    logger.error('Error deleting job:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

// Bulk delete jobs
router.post('/bulk-delete', async (req, res) => {
  try {
    const { jobIds } = req.body;

    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return res.status(400).json({ error: 'Invalid job IDs' });
    }

    const result = await Job.deleteMany({ _id: { $in: jobIds } });

    res.json({
      message: `Deleted ${result.deletedCount} jobs`,
      count: result.deletedCount,
    });

  } catch (error) {
    logger.error('Error bulk deleting jobs:', error);
    res.status(500).json({ error: 'Failed to delete jobs' });
  }
});

module.exports = router;

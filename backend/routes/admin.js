const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const User = require('../models/User');
const logger = require('../utils/logger');

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalJobs,
      activeJobs,
      totalViews,
      topSearches,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({
        lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
      Job.countDocuments(),
      Job.countDocuments({ isActive: true }),
      Job.aggregate([
        { $group: { _id: null, totalViews: { $sum: '$views' } } },
      ]),
      User.aggregate([
        { $unwind: '$searchHistory' },
        {
          $group: {
            _id: '$searchHistory.query',
            count: { $sum: 1 },
            lastSearched: { $max: '$searchHistory.timestamp' },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      User.find()
        .sort({ lastActive: -1 })
        .limit(10)
        .select('whatsappNumber name lastActive messageCount'),
    ]);

    const stats = {
      users: {
        total: totalUsers,
        active: activeUsers,
      },
      jobs: {
        total: totalJobs,
        active: activeJobs,
        totalViews: totalViews[0]?.totalViews || 0,
      },
      topSearches,
      recentActivity,
    };

    res.json(stats);

  } catch (error) {
    logger.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find()
        .sort({ lastActive: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('savedJobs.job', 'title company'),
      User.countDocuments(),
    ]);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    logger.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('savedJobs.job');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);

  } catch (error) {
    logger.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user by WhatsApp number
router.get('/users/whatsapp/:number', async (req, res) => {
  try {
    const user = await User.findOne({ whatsappNumber: req.params.number })
      .populate('savedJobs.job');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);

  } catch (error) {
    logger.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const updates = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);

  } catch (error) {
    logger.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    logger.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;

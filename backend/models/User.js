const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  whatsappNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    trim: true,
  },
  profile: {
    preferredLocation: {
      type: String,
      trim: true,
    },
    preferredJobTypes: [{
      type: String,
    }],
    skills: [{
      type: String,
      lowercase: true,
    }],
    experience: {
      type: String,
      enum: ['Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Executive', ''],
      default: '',
    },
  },
  savedJobs: [{
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  searchHistory: [{
    query: String,
    location: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  notifications: {
    enabled: {
      type: Boolean,
      default: true,
    },
    frequency: {
      type: String,
      enum: ['instant', 'daily', 'weekly'],
      default: 'daily',
    },
    lastSent: {
      type: Date,
    },
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  messageCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Index for fast lookups
userSchema.index({ whatsappNumber: 1 });

// Method to add search to history
userSchema.methods.addSearchHistory = function(query, location) {
  this.searchHistory.push({ query, location });

  // Keep only last 50 searches
  if (this.searchHistory.length > 50) {
    this.searchHistory = this.searchHistory.slice(-50);
  }

  this.lastActive = Date.now();
  return this.save();
};

// Method to save a job
userSchema.methods.saveJob = function(jobId) {
  const alreadySaved = this.savedJobs.some(
    saved => saved.job.toString() === jobId.toString()
  );

  if (!alreadySaved) {
    this.savedJobs.push({ job: jobId });
  }

  return this.save();
};

// Method to remove a saved job
userSchema.methods.removeSavedJob = function(jobId) {
  this.savedJobs = this.savedJobs.filter(
    saved => saved.job.toString() !== jobId.toString()
  );

  return this.save();
};

// Method to update last active
userSchema.methods.updateLastActive = function() {
  this.lastActive = Date.now();
  this.messageCount += 1;
  return this.save();
};

module.exports = mongoose.model('User', userSchema);

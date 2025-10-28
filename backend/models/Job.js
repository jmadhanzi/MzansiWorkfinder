const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  company: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  salary: {
    type: String,
    default: 'Not specified',
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship', 'Not specified'],
    default: 'Not specified',
  },
  source: {
    type: String,
    required: true,
    enum: ['CareerJunction', 'Pnet', 'Indeed', 'LinkedIn', 'Other'],
  },
  url: {
    type: String,
    required: true,
    unique: true,
  },
  postedDate: {
    type: Date,
    default: Date.now,
  },
  scrapedDate: {
    type: Date,
    default: Date.now,
  },
  keywords: [{
    type: String,
    lowercase: true,
  }],
  views: {
    type: Number,
    default: 0,
  },
  applications: {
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

// Indexes for efficient searching
jobSchema.index({ title: 'text', description: 'text', keywords: 'text' });
jobSchema.index({ location: 1 });
jobSchema.index({ company: 1 });
jobSchema.index({ postedDate: -1 });
jobSchema.index({ source: 1 });

// Method to increment views
jobSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to increment applications
jobSchema.methods.incrementApplications = function() {
  this.applications += 1;
  return this.save();
};

// Static method to search jobs
jobSchema.statics.searchJobs = function(query, location, limit = 10) {
  const searchCriteria = { isActive: true };

  if (query) {
    searchCriteria.$text = { $search: query };
  }

  if (location) {
    searchCriteria.location = new RegExp(location, 'i');
  }

  return this.find(searchCriteria)
    .sort({ postedDate: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Job', jobSchema);

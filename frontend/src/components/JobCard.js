import React from 'react';
import { MapPin, Building2, DollarSign, Calendar, Eye, ExternalLink, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './JobCard.css';

function JobCard({ job, onDelete }) {
  const {
    title,
    company,
    location,
    description,
    salary,
    jobType,
    source,
    url,
    postedDate,
    views,
  } = job;

  return (
    <div className="job-card">
      <div className="job-card-header">
        <div>
          <h3 className="job-title">{title}</h3>
          <div className="job-meta">
            <span className="job-meta-item">
              <Building2 size={14} />
              {company}
            </span>
            <span className="job-meta-item">
              <MapPin size={14} />
              {location}
            </span>
          </div>
        </div>
        <span className={`job-source source-${source.toLowerCase()}`}>
          {source}
        </span>
      </div>

      <p className="job-description">
        {description.length > 200
          ? description.substring(0, 200) + '...'
          : description}
      </p>

      <div className="job-details">
        <div className="job-detail-item">
          <DollarSign size={16} />
          <span>{salary}</span>
        </div>
        <div className="job-detail-item">
          <Calendar size={16} />
          <span>{formatDistanceToNow(new Date(postedDate), { addSuffix: true })}</span>
        </div>
        <div className="job-detail-item">
          <Eye size={16} />
          <span>{views} views</span>
        </div>
      </div>

      {jobType !== 'Not specified' && (
        <div className="job-type-badge">{jobType}</div>
      )}

      <div className="job-card-actions">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
        >
          <ExternalLink size={14} />
          View Job
        </a>
        <button
          onClick={onDelete}
          className="btn btn-danger btn-sm"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>
    </div>
  );
}

export default JobCard;

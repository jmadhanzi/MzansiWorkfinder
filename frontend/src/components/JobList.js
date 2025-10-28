import React, { useState, useEffect } from 'react';
import { Search, Trash2, RefreshCw } from 'lucide-react';
import { getJobs, deleteJob } from '../services/api';
import JobCard from './JobCard';
import SearchBar from './SearchBar';
import './JobList.css';

function JobList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    source: '',
    page: 1,
    limit: 20,
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await getJobs(filters);
      setJobs(response.data.jobs);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleSearch = (searchFilters) => {
    setFilters({ ...filters, ...searchFilters, page: 1 });
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await deleteJob(jobId);
      alert('Job deleted successfully');
      fetchJobs();
    } catch (err) {
      alert('Error deleting job: ' + err.message);
    }
  };

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="container">
        <div className="loading">Loading jobs...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="jobs-header">
        <h1>Job Listings</h1>
        <button onClick={fetchJobs} className="btn btn-secondary btn-sm">
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <SearchBar onSearch={handleSearch} />

      {error && (
        <div className="card">
          <p style={{ color: 'red' }}>Error: {error}</p>
          <button onClick={fetchJobs} className="btn btn-primary">
            Retry
          </button>
        </div>
      )}

      {jobs.length === 0 && !loading ? (
        <div className="card">
          <p>No jobs found. Try adjusting your filters or scrape new jobs from the dashboard.</p>
        </div>
      ) : (
        <>
          <div className="jobs-info">
            <p>
              Showing {jobs.length} of {pagination.total} jobs
              {filters.search && ` matching "${filters.search}"`}
            </p>
          </div>

          <div className="jobs-grid">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onDelete={() => handleDelete(job._id)}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                Previous
              </button>

              <span className="page-info">
                Page {pagination.page} of {pagination.pages}
              </span>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default JobList;

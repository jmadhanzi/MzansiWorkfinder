import React, { useState, useEffect } from 'react';
import { Users, Briefcase, Eye, TrendingUp, RefreshCw, Trash2 } from 'lucide-react';
import { getDashboardStats, triggerScraping, cleanOldJobs } from '../services/api';
import ScraperControl from './ScraperControl';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      setStats(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleCleanJobs = async () => {
    if (!window.confirm('Clean jobs older than 30 days?')) return;

    try {
      await cleanOldJobs(30);
      alert('Old jobs cleaned successfully!');
      fetchStats();
    } catch (err) {
      alert('Error cleaning jobs: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <p style={{ color: 'red' }}>Error: {error}</p>
          <button onClick={fetchStats} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button onClick={fetchStats} className="btn btn-secondary btn-sm">
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4">
        <div className="stat-card blue">
          <Users size={32} />
          <div className="stat-value">{stats?.users?.total || 0}</div>
          <div className="stat-label">Total Users</div>
          <div className="stat-sublabel">
            {stats?.users?.active || 0} active this week
          </div>
        </div>

        <div className="stat-card green">
          <Briefcase size={32} />
          <div className="stat-value">{stats?.jobs?.active || 0}</div>
          <div className="stat-label">Active Jobs</div>
          <div className="stat-sublabel">
            {stats?.jobs?.total || 0} total
          </div>
        </div>

        <div className="stat-card orange">
          <Eye size={32} />
          <div className="stat-value">{stats?.jobs?.totalViews || 0}</div>
          <div className="stat-label">Total Views</div>
          <div className="stat-sublabel">All time</div>
        </div>

        <div className="stat-card purple">
          <TrendingUp size={32} />
          <div className="stat-value">{stats?.topSearches?.length || 0}</div>
          <div className="stat-label">Search Queries</div>
          <div className="stat-sublabel">Unique searches</div>
        </div>
      </div>

      {/* Scraper Control */}
      <ScraperControl onScrapeComplete={fetchStats} />

      {/* Top Searches */}
      <div className="card">
        <h2 className="card-header">Top Searches</h2>
        {stats?.topSearches && stats.topSearches.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Query</th>
                <th>Count</th>
                <th>Last Searched</th>
              </tr>
            </thead>
            <tbody>
              {stats.topSearches.map((search, index) => (
                <tr key={index}>
                  <td><strong>{search._id}</strong></td>
                  <td>{search.count}</td>
                  <td>{new Date(search.lastSearched).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No search data yet</p>
        )}
      </div>

      {/* Recent User Activity */}
      <div className="card">
        <h2 className="card-header">Recent User Activity</h2>
        {stats?.recentActivity && stats.recentActivity.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>WhatsApp Number</th>
                <th>Messages</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivity.map((user) => (
                <tr key={user._id}>
                  <td>{user.whatsappNumber}</td>
                  <td>{user.messageCount}</td>
                  <td>{new Date(user.lastActive).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No user activity yet</p>
        )}
      </div>

      {/* Cleanup Tools */}
      <div className="card">
        <h2 className="card-header">Cleanup Tools</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleCleanJobs} className="btn btn-danger">
            <Trash2 size={16} />
            Clean Old Jobs (30+ days)
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

import React, { useState } from 'react';
import { Search, Loader } from 'lucide-react';
import { triggerScraping } from '../services/api';
import './ScraperControl.css';

function ScraperControl({ onScrapeComplete }) {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [scraping, setScraping] = useState(false);
  const [message, setMessage] = useState('');

  const handleScrape = async (e) => {
    e.preventDefault();

    if (!keyword.trim()) {
      setMessage('Please enter a keyword');
      return;
    }

    try {
      setScraping(true);
      setMessage('Scraping in progress...');

      await triggerScraping(keyword, location);

      setMessage('Scraping started successfully! Jobs will be updated in the background.');
      setKeyword('');
      setLocation('');

      // Refresh stats after 10 seconds
      setTimeout(() => {
        if (onScrapeComplete) {
          onScrapeComplete();
        }
        setMessage('');
      }, 10000);

    } catch (err) {
      setMessage('Error: ' + err.message);
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-header">Scraper Control</h2>

      <form onSubmit={handleScrape} className="scraper-form">
        <div className="form-group">
          <label>Keyword *</label>
          <input
            type="text"
            className="input"
            placeholder="e.g., developer, nurse, engineer"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            disabled={scraping}
          />
        </div>

        <div className="form-group">
          <label>Location (optional)</label>
          <input
            type="text"
            className="input"
            placeholder="e.g., Johannesburg, Cape Town"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            disabled={scraping}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={scraping}
        >
          {scraping ? (
            <>
              <Loader size={16} className="spinning" />
              Scraping...
            </>
          ) : (
            <>
              <Search size={16} />
              Start Scraping
            </>
          )}
        </button>
      </form>

      {message && (
        <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}
    </div>
  );
}

export default ScraperControl;

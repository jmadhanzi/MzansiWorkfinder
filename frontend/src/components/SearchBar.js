import React, { useState } from 'react';
import { Search, MapPin, Filter } from 'lucide-react';
import './SearchBar.css';

function SearchBar({ onSearch }) {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [source, setSource] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ search, location, source });
  };

  const handleClear = () => {
    setSearch('');
    setLocation('');
    setSource('');
    onSearch({ search: '', location: '', source: '' });
  };

  return (
    <div className="card search-bar">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-inputs">
          <div className="search-field">
            <Search size={18} />
            <input
              type="text"
              className="input"
              placeholder="Search by title or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="search-field">
            <MapPin size={18} />
            <input
              type="text"
              className="input"
              placeholder="Location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="search-field">
            <Filter size={18} />
            <select
              className="input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">All Sources</option>
              <option value="CareerJunction">CareerJunction</option>
              <option value="Pnet">Pnet</option>
              <option value="Indeed">Indeed</option>
              <option value="LinkedIn">LinkedIn</option>
            </select>
          </div>
        </div>

        <div className="search-actions">
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            Search
          </button>
          <button type="button" onClick={handleClear} className="btn btn-secondary">
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}

export default SearchBar;

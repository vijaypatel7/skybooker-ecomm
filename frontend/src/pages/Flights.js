import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchForm from '../components/SearchForm';
import FlightList from '../components/FlightList';
import { API } from '../context/AuthContext';
import { FiFilter, FiArrowUp, FiArrowDown } from 'react-icons/fi';

const Flights = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sort, setSort] = useState('price_low');
  const [filters, setFilters] = useState({
    stops: '',
    minPrice: '',
    maxPrice: ''
  });

  const searchValues = {
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
    date: searchParams.get('date') || new Date().toISOString().split('T')[0],
    passengers: searchParams.get('passengers') || '1',
    classType: searchParams.get('classType') || 'economy'
  };

  const fetchFlights = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchValues.from) params.set('from', searchValues.from);
      if (searchValues.to) params.set('to', searchValues.to);
      if (searchValues.date) params.set('date', searchValues.date);
      if (searchValues.passengers) params.set('passengers', searchValues.passengers);
      if (searchValues.classType) params.set('classType', searchValues.classType);
      if (sort) params.set('sort', sort);
      if (filters.stops !== '') params.set('stops', filters.stops);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);

      const hasSearchParams = searchValues.from || searchValues.to;
      const endpoint = hasSearchParams ? '/flights/search' : '/flights';
      const res = await API.get(`${endpoint}?${params.toString()}`);
      setFlights(res.data.flights);
    } catch (error) {
      console.error('Error fetching flights:', error);
      setFlights([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams, sort, filters]);

  useEffect(() => {
    fetchFlights();
  }, [fetchFlights]);

  const handleSearch = (form) => {
    setSearchParams(form);
  };

  const sortOptions = [
    { value: 'price_low', label: 'Price: Low → High', icon: <FiArrowUp size={14} /> },
    { value: 'price_high', label: 'Price: High → Low', icon: <FiArrowDown size={14} /> },
    { value: 'duration', label: 'Shortest Duration' },
    { value: 'departure', label: 'Departure Time' }
  ];

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh' }}>
      <div className="container">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <h1 style={{
            fontFamily: 'Space Grotesk',
            fontSize: '32px',
            fontWeight: 800,
            marginBottom: '8px',
            letterSpacing: '-1px'
          }}>
            {searchValues.from && searchValues.to
              ? `Flights from ${searchValues.from} to ${searchValues.to}`
              : 'Search Flights'
            }
          </h1>
          <p style={{ color: '#64748b', fontSize: '15px' }}>
            {flights.length} flights available
          </p>
        </motion.div>

        {/* Search Form */}
        <div style={{ marginBottom: '32px' }}>
          <SearchForm onSearch={handleSearch} initialValues={searchValues} />
        </div>

        {/* Filters & Sort Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              value={filters.stops}
              onChange={e => setFilters(prev => ({ ...prev, stops: e.target.value }))}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f8fafc',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              <option value="" style={{ background: '#1e293b' }}>All Stops</option>
              <option value="0" style={{ background: '#1e293b' }}>Non-stop</option>
              <option value="1" style={{ background: '#1e293b' }}>1 Stop</option>
              <option value="2" style={{ background: '#1e293b' }}>2 Stops</option>
            </select>

            <input
              type="number"
              placeholder="Min $"
              value={filters.minPrice}
              onChange={e => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
              style={{
                width: '100px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f8fafc',
                fontSize: '13px'
              }}
            />
            <input
              type="number"
              placeholder="Max $"
              value={filters.maxPrice}
              onChange={e => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
              style={{
                width: '100px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f8fafc',
                fontSize: '13px'
              }}
            />
          </div>

          {/* Sort */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {sortOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setSort(opt.value)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  color: sort === opt.value ? '#fff' : '#94a3b8',
                  background: sort === opt.value ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {opt.icon} {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Flight Results */}
        <div style={{ paddingBottom: '60px' }}>
          <FlightList
            flights={flights}
            classType={searchValues.classType}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default Flights;
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiCalendar, FiUsers, FiArrowRight } from 'react-icons/fi';
import { HiOutlineSwitchHorizontal } from 'react-icons/hi';
import { API } from '../context/AuthContext';

const SearchForm = ({ onSearch, initialValues = {} }) => {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [form, setForm] = useState({
    from: initialValues.from || '',
    to: initialValues.to || '',
    date: initialValues.date || new Date().toISOString().split('T')[0],
    passengers: initialValues.passengers || '1',
    classType: initialValues.classType || 'economy'
  });

  useEffect(() => {
    fetchAirports();
  }, []);

  const fetchAirports = async () => {
    try {
      const res = await API.get('/flights/data/airports');
      setAirports(res.data.airports);
    } catch (err) {
      console.error('Failed to fetch airports');
    }
  };

  const swapLocations = () => {
    setForm(prev => ({ ...prev, from: prev.to, to: prev.from }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(form);
    } else {
      const params = new URLSearchParams(form).toString();
      navigate(`/flights?${params}`);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={handleSubmit}
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px',
        padding: '32px',
        boxShadow: 'var(--shadow-xl)'
      }}
    >
      {/* Class Toggle */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        padding: '4px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '14px',
        width: 'fit-content'
      }}>
        {['economy', 'business', 'firstClass'].map(cls => (
          <button
            key={cls}
            type="button"
            onClick={() => setForm(prev => ({ ...prev, classType: cls }))}
            style={{
              padding: '8px 20px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              color: form.classType === cls ? '#fff' : '#64748b',
              background: form.classType === cls ? 'var(--gradient-1)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {cls === 'firstClass' ? 'First Class' : cls.charAt(0).toUpperCase() + cls.slice(1)}
          </button>
        ))}
      </div>

      {/* Search Fields */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr 1fr 1fr auto',
        gap: '12px',
        alignItems: 'end'
      }} className="search-grid">
        
        {/* From */}
        <div>
          <label className="input-label"><FiMapPin style={{ marginRight: '4px' }} />From</label>
          <select
            value={form.from}
            onChange={e => setForm(prev => ({ ...prev, from: e.target.value }))}
            className="input-field"
            required
            style={{ cursor: 'pointer' }}
          >
            <option value="">Select Origin</option>
            {airports.map(a => (
              <option key={a.code} value={a.code} style={{ background: '#1e293b' }}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </div>

        {/* Swap */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.1, rotate: 180 }}
          whileTap={{ scale: 0.9 }}
          onClick={swapLocations}
          style={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'rgba(99,102,241,0.15)',
            border: '1px solid rgba(99,102,241,0.3)',
            color: '#6366f1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            marginBottom: '2px'
          }}
        >
          <HiOutlineSwitchHorizontal size={18} />
        </motion.button>

        {/* To */}
        <div>
          <label className="input-label"><FiMapPin style={{ marginRight: '4px' }} />To</label>
          <select
            value={form.to}
            onChange={e => setForm(prev => ({ ...prev, to: e.target.value }))}
            className="input-field"
            required
            style={{ cursor: 'pointer' }}
          >
            <option value="">Select Destination</option>
            {airports.filter(a => a.code !== form.from).map(a => (
              <option key={a.code} value={a.code} style={{ background: '#1e293b' }}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="input-label"><FiCalendar style={{ marginRight: '4px' }} />Date</label>
          <input
            type="date"
            value={form.date}
            onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
            className="input-field"
            required
            min={new Date().toISOString().split('T')[0]}
            style={{ colorScheme: 'dark' }}
          />
        </div>

        {/* Passengers */}
        <div>
          <label className="input-label"><FiUsers style={{ marginRight: '4px' }} />Passengers</label>
          <select
            value={form.passengers}
            onChange={e => setForm(prev => ({ ...prev, passengers: e.target.value }))}
            className="input-field"
            style={{ cursor: 'pointer' }}
          >
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <option key={n} value={n} style={{ background: '#1e293b' }}>
                {n} {n === 1 ? 'Passenger' : 'Passengers'}
              </option>
            ))}
          </select>
        </div>

        {/* Search Button */}
        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="btn-primary"
          style={{
            height: '52px',
            padding: '0 28px',
            borderRadius: '14px',
            fontSize: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FiSearch size={18} />
          Search
        </motion.button>
      </div>

      <style>{`
        @media (max-width: 968px) {
          .search-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 580px) {
          .search-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.form>
  );
};

export default SearchForm;
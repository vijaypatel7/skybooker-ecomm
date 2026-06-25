import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiClock, FiArrowRight, FiWifi, FiMonitor } from 'react-icons/fi';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';

const FlightCard = ({ flight, index = 0, classType = 'economy' }) => {
  const navigate = useNavigate();

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDuration = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  const getStopsLabel = (stops) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
  };

  const price = flight.pricing[classType]?.price || flight.pricing.economy.price;
  const seats = flight.pricing[classType]?.seatsAvailable || flight.pricing.economy.seatsAvailable;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -4, boxShadow: '0 20px 60px rgba(99,102,241,0.15)' }}
      onClick={() => navigate(`/flights/${flight._id}`)}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '24px',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
      }}
    >
      {/* Top Row - Airline Info */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: '10px',
            background: 'rgba(99,102,241,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px'
          }}>
            {flight.airline.logo || '✈️'}
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: '14px' }}>{flight.airline.name}</p>
            <p style={{ color: '#64748b', fontSize: '12px' }}>{flight.flightNumber} • {flight.aircraft}</p>
          </div>
        </div>
        <div style={{
          padding: '4px 12px',
          borderRadius: '8px',
          background: flight.stops === 0 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          color: flight.stops === 0 ? '#10b981' : '#f59e0b',
          fontSize: '12px',
          fontWeight: 600
        }}>
          {getStopsLabel(flight.stops)}
        </div>
      </div>

      {/* Flight Route */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        gap: '20px',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        {/* Departure */}
        <div>
          <p style={{
            fontSize: '28px',
            fontWeight: 800,
            fontFamily: 'Space Grotesk',
            letterSpacing: '-1px'
          }}>
            {formatTime(flight.departure.time)}
          </p>
          <p style={{ fontSize: '18px', fontWeight: 700, marginTop: '2px' }}>{flight.departure.code}</p>
          <p style={{ color: '#64748b', fontSize: '13px' }}>{flight.departure.city}</p>
          <p style={{ color: '#475569', fontSize: '11px' }}>{formatDate(flight.departure.time)}</p>
        </div>

        {/* Duration */}
        <div style={{ textAlign: 'center', minWidth: '120px' }}>
          <p style={{ color: '#64748b', fontSize: '12px', marginBottom: '8px' }}>
            <FiClock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            {formatDuration(flight.duration)}
          </p>
          <div style={{ position: 'relative', padding: '0 8px' }}>
            <div style={{
              height: '2px',
              background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
              borderRadius: '1px'
            }} />
            <motion.div
              animate={{ x: [0, 80, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                top: '-8px',
                left: '0',
                fontSize: '14px'
              }}
            >
              <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)', color: '#6366f1' }} />
            </motion.div>
          </div>
          {flight.stops > 0 && (
            <p style={{ color: '#94a3b8', fontSize: '11px', marginTop: '8px' }}>
              via {flight.stopDetails?.map(s => s.code).join(', ')}
            </p>
          )}
        </div>

        {/* Arrival */}
        <div style={{ textAlign: 'right' }}>
          <p style={{
            fontSize: '28px',
            fontWeight: 800,
            fontFamily: 'Space Grotesk',
            letterSpacing: '-1px'
          }}>
            {formatTime(flight.arrival.time)}
          </p>
          <p style={{ fontSize: '18px', fontWeight: 700, marginTop: '2px' }}>{flight.arrival.code}</p>
          <p style={{ color: '#64748b', fontSize: '13px' }}>{flight.arrival.city}</p>
          <p style={{ color: '#475569', fontSize: '11px' }}>{formatDate(flight.arrival.time)}</p>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {flight.amenities?.slice(0, 3).map((amenity, i) => (
            <span key={i} style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.05)',
              fontSize: '11px',
              color: '#94a3b8'
            }}>
              {amenity}
            </span>
          ))}
        </div>

        <div style={{ textAlign: 'right' }}>
          <p style={{
            fontSize: '24px',
            fontWeight: 800,
            fontFamily: 'Space Grotesk',
            color: '#10b981'
          }}>
            ${price}
          </p>
          <p style={{ color: '#64748b', fontSize: '11px' }}>
            {seats} seats left
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default FlightCard;
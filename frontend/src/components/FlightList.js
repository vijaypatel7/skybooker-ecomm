import React from 'react';
import { motion } from 'framer-motion';
import FlightCard from './FlightCard';

const FlightList = ({ flights, classType, loading }) => {
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            height: '200px',
            borderRadius: '20px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.05)',
            animation: 'shimmer 2s infinite',
            backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.03) 100%)',
            backgroundSize: '200% 100%'
          }} />
        ))}
      </div>
    );
  }

  if (!flights || flights.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          textAlign: 'center',
          padding: '80px 20px',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '24px',
          border: '1px solid rgba(255,255,255,0.05)'
        }}
      >
        <p style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</p>
        <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>No Flights Found</h3>
        <p style={{ color: '#64748b' }}>Try adjusting your search criteria</p>
      </motion.div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {flights.map((flight, index) => (
        <FlightCard
          key={flight._id}
          flight={flight}
          index={index}
          classType={classType}
        />
      ))}
    </div>
  );
};

export default FlightList;
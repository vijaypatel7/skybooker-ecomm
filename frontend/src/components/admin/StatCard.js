import React from 'react';
import { motion } from 'framer-motion';
import AnimatedCounter from '../AnimatedCounter';

const StatCard = ({ icon, label, value, prefix = '', suffix = '', trend, gradient, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '20px',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease'
      }}
    >
      {/* Gradient accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: gradient
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <p style={{
            color: '#64748b',
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '12px'
          }}>
            {label}
          </p>
          <p style={{
            fontFamily: 'Space Grotesk',
            fontSize: '32px',
            fontWeight: 800,
            letterSpacing: '-1px'
          }}>
            <AnimatedCounter end={value} prefix={prefix} suffix={suffix} />
          </p>
          {trend !== undefined && (
            <p style={{
              fontSize: '12px',
              color: trend >= 0 ? '#10b981' : '#ef4444',
              fontWeight: 600,
              marginTop: '6px'
            }}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last week
            </p>
          )}
        </div>
        <div style={{
          width: 48,
          height: 48,
          borderRadius: '14px',
          background: gradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '20px'
        }}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
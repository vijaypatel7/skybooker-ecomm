import React from 'react';
import { motion } from 'framer-motion';

export const BarChart = ({ data, dataKey = 'bookings', label, color = '#6366f1' }) => {
  const max = Math.max(...data.map(d => d[dataKey])) || 1;

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '20px',
      padding: '24px'
    }}>
      <h3 style={{
        fontSize: '15px',
        fontWeight: 700,
        marginBottom: '20px'
      }}>
        {label}
      </h3>
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '8px',
        height: '200px',
        padding: '12px 0'
      }}>
        {data.map((item, i) => {
          const height = (item[dataKey] / max) * 100;
          return (
            <div key={i} style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              height: '100%'
            }}>
              <div style={{
                flex: 1,
                width: '100%',
                display: 'flex',
                alignItems: 'flex-end',
                position: 'relative'
              }}>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: i * 0.05, duration: 0.6, ease: 'easeOut' }}
                  whileHover={{ filter: 'brightness(1.2)' }}
                  style={{
                    width: '100%',
                    background: `linear-gradient(to top, ${color}, ${color}80)`,
                    borderRadius: '8px 8px 0 0',
                    minHeight: item[dataKey] > 0 ? '4px' : '0',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  title={`${item[dataKey]}`}
                >
                  {item[dataKey] > 0 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 + 0.5 }}
                      style={{
                        position: 'absolute',
                        top: '-22px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#94a3b8',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {dataKey === 'revenue' ? `$${item[dataKey]}` : item[dataKey]}
                    </motion.span>
                  )}
                </motion.div>
              </div>
              <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>
                {item.day || item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PieChart = ({ data, label }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const colors = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

  let cumulative = 0;
  const segments = data.map((item, i) => {
    const percentage = (item.count / total) * 100;
    const start = cumulative;
    cumulative += percentage;
    return {
      ...item,
      start,
      end: cumulative,
      percentage,
      color: colors[i % colors.length]
    };
  });

  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '20px',
      padding: '24px'
    }}>
      <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>
        {label}
      </h3>
      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        <svg width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="22" />
          {segments.map((seg, i) => {
            const offset = (seg.start / 100) * circumference;
            const length = (seg.percentage / 100) * circumference;
            return (
              <motion.circle
                key={i}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="22"
                strokeDasharray={`${length} ${circumference}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 80 80)"
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray: `${length} ${circumference}` }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                strokeLinecap="round"
              />
            );
          })}
          <text x="80" y="76" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700" fontFamily="Space Grotesk">
            {total}
          </text>
          <text x="80" y="94" textAnchor="middle" fill="#64748b" fontSize="11">
            Total
          </text>
        </svg>
        <div style={{ flex: 1 }}>
          {segments.map((seg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 + 0.3 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 0',
                fontSize: '13px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  width: 10, height: 10, borderRadius: '3px', background: seg.color
                }} />
                <span style={{ color: '#cbd5e1', textTransform: 'capitalize' }}>
                  {seg._id === 'firstClass' ? 'First Class' : seg._id}
                </span>
              </div>
              <span style={{ fontWeight: 600, color: '#94a3b8' }}>
                {seg.count} ({seg.percentage.toFixed(0)}%)
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
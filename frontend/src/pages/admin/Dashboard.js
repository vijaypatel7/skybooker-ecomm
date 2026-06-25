import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiUsers, FiSend, FiBookmark, FiDollarSign,
  FiTrendingUp, FiClock, FiCheckCircle, FiXCircle
} from 'react-icons/fi';
import StatCard from '../../components/admin/StatCard';
import { BarChart, PieChart } from '../../components/admin/Chart';
import LoadingSpinner from '../../components/LoadingSpinner';
import { API } from '../../context/AuthContext';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (!data) return null;

  const { stats, charts } = data;

  const statCards = [
    {
      icon: <FiUsers />, label: 'Total Users', value: stats.totalUsers,
      gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)'
    },
    {
      icon: <FiSend />, label: 'Active Flights', value: stats.activeFlights,
      gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)'
    },
    {
      icon: <FiBookmark />, label: 'Total Bookings', value: stats.totalBookings,
      gradient: 'linear-gradient(135deg, #10b981, #059669)'
    },
    {
      icon: <FiDollarSign />, label: 'Total Revenue', value: stats.totalRevenue,
      prefix: '$', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)'
    },
    {
      icon: <FiClock />, label: "Today's Bookings", value: stats.todayBookings,
      gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)'
    },
    {
      icon: <FiCheckCircle />, label: 'Confirmed', value: stats.confirmedBookings,
      gradient: 'linear-gradient(135deg, #10b981, #059669)'
    },
    {
      icon: <FiXCircle />, label: 'Cancelled', value: stats.cancelledBookings,
      gradient: 'linear-gradient(135deg, #ef4444, #dc2626)'
    },
    {
      icon: <FiTrendingUp />, label: 'Total Flights', value: stats.totalFlights,
      gradient: 'linear-gradient(135deg, #ec4899, #db2777)'
    }
  ];

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '32px' }}
      >
        <h1 style={{
          fontFamily: 'Space Grotesk',
          fontSize: '28px',
          fontWeight: 800,
          marginBottom: '6px',
          letterSpacing: '-1px'
        }}>
          Dashboard Overview
        </h1>
        <p style={{ color: '#64748b', fontSize: '14px' }}>
          Welcome back! Here's what's happening with SkyBooker today.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '32px'
      }} className="stats-grid">
        {statCards.map((card, i) => (
          <StatCard key={i} index={i} {...card} />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px',
        marginBottom: '20px'
      }} className="charts-grid">
        <BarChart
          data={charts.last7Days}
          dataKey="bookings"
          label="Bookings - Last 7 Days"
          color="#6366f1"
        />
        <PieChart
          data={charts.classDistribution}
          label="Class Distribution"
        />
      </div>

      {/* Charts Row 2 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '32px'
      }} className="charts-grid">
        <BarChart
          data={charts.last7Days}
          dataKey="revenue"
          label="Revenue - Last 7 Days"
          color="#10b981"
        />

        {/* Top Destinations */}
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '20px',
          padding: '24px'
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>
            Top Destinations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {charts.topDestinations.map((dest, i) => {
              const max = charts.topDestinations[0]?.count || 1;
              const width = (dest.count / max) * 100;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                    fontSize: '13px'
                  }}>
                    <span style={{ color: '#cbd5e1', fontWeight: 600 }}>
                      {dest.city} ({dest._id})
                    </span>
                    <span style={{ color: '#818cf8' }}>{dest.count}</span>
                  </div>
                  <div style={{
                    height: '6px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ delay: i * 0.1 + 0.2, duration: 0.6 }}
                      style={{
                        height: '100%',
                        background: 'linear-gradient(90deg, #6366f1, #818cf8)',
                        borderRadius: '3px'
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Airlines */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '20px',
          padding: '24px'
        }}
      >
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>
          Top Airlines by Revenue
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {charts.topAirlines.map((airline, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '10px',
                  background: 'rgba(99,102,241,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#818cf8', fontWeight: 700, fontSize: '13px'
                }}>
                  #{i + 1}
                </div>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{airline._id}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#10b981' }}>
                  ${airline.revenue.toLocaleString()}
                </p>
                <p style={{ fontSize: '11px', color: '#64748b' }}>
                  {airline.count} bookings
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 1200px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .charts-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
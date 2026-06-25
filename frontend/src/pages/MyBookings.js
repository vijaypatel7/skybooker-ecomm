import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiClock, FiUsers, FiX } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const { user, API } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [user]);

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings/my-bookings');
      setBookings(res.data.bookings);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    setCancellingId(bookingId);
    try {
      await API.put(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancellingId(null);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      confirmed: { bg: 'rgba(16,185,129,0.1)', color: '#10b981', border: 'rgba(16,185,129,0.2)' },
      pending: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'rgba(245,158,11,0.2)' },
      cancelled: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
      completed: { bg: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'rgba(99,102,241,0.2)' },
      refunded: { bg: 'rgba(139,92,246,0.1)', color: '#8b5cf6', border: 'rgba(139,92,246,0.2)' }
    };
    return colors[status] || colors.pending;
  };

  const filteredBookings = bookings.filter(b => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  if (loading) return <div style={{ paddingTop: '120px' }}><LoadingSpinner text="Loading your bookings..." /></div>;

  return (
    <div style={{ paddingTop: '100px', paddingBottom: '60px', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 style={{
            fontFamily: 'Space Grotesk',
            fontSize: '32px',
            fontWeight: 800,
            marginBottom: '8px',
            letterSpacing: '-1px'
          }}>
            My Bookings
          </h1>
          <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '32px' }}>
            {bookings.length} total booking{bookings.length !== 1 ? 's' : ''}
          </p>

          {/* Filter Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '28px',
            flexWrap: 'wrap'
          }}>
            {['all', 'pending','confirmed', 'cancelled', 'completed' , 'refunded' ].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  color: filter === f ? '#fff' : '#94a3b8',
                  background: filter === f ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s'
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Bookings List */}
          {filteredBookings.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '80px 20px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '24px',
              border: '1px solid rgba(255,255,255,0.05)'
            }}>
              <p style={{ fontSize: '48px', marginBottom: '16px' }}>🎫</p>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>No Bookings Found</h3>
              <p style={{ color: '#64748b', marginBottom: '24px' }}>
                {filter === 'all' ? "You haven't booked any flights yet" : `No ${filter} bookings`}
              </p>
              <button
                onClick={() => navigate('/flights')}
                className="btn-primary"
              >
                Search Flights ✈️
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <AnimatePresence>
                {filteredBookings.map((booking, i) => {
                  const statusStyle = getStatusColor(booking.status);
                  return (
                    <motion.div
                      key={booking._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: i * 0.05 }}
                      layout
                      className="glass-card"
                      style={{ padding: '24px', overflow: 'hidden' }}
                    >
                      {/* Top Row */}
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'flex-start', marginBottom: '16px',
                        flexWrap: 'wrap', gap: '12px'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                            <span style={{
                              fontFamily: 'Space Grotesk',
                              fontSize: '14px',
                              fontWeight: 700,
                              padding: '4px 12px',
                              borderRadius: '8px',
                              background: 'rgba(99,102,241,0.1)',
                              color: '#818cf8',
                              letterSpacing: '1px'
                            }}>
                              {booking.bookingReference}
                            </span>
                            <span style={{
                              padding: '4px 12px',
                              borderRadius: '8px',
                              background: statusStyle.bg,
                              color: statusStyle.color,
                              border: `1px solid ${statusStyle.border}`,
                              fontSize: '12px',
                              fontWeight: 600,
                              textTransform: 'capitalize'
                            }}>
                              {booking.status}
                            </span>
                          </div>
                          <p style={{ color: '#64748b', fontSize: '12px' }}>
                            Booked on {formatDate(booking.bookedAt)}
                          </p>
                        </div>
                        <p style={{
                          fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk',
                          color: '#10b981'
                        }}>
                          ${booking.pricing.totalPrice}
                        </p>
                      </div>

                      {/* Flight Info */}
                      {booking.flight && (
                        <div style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '16px 20px',
                          background: 'rgba(255,255,255,0.02)',
                          borderRadius: '14px',
                          marginBottom: '16px'
                        }}>
                          <div>
                            <p style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Space Grotesk' }}>
                              {booking.flight.departure.code}
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                              {formatTime(booking.flight.departure.time)}
                            </p>
                            <p style={{ fontSize: '11px', color: '#475569' }}>
                              {booking.flight.departure.city}
                            </p>
                          </div>
                          <div style={{ textAlign: 'center', flex: 1, padding: '0 20px' }}>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                              {booking.flight.airline.name} • {booking.flight.flightNumber}
                            </p>
                            <div style={{
                              height: '1px', margin: '8px 0',
                              background: 'linear-gradient(90deg, transparent, #6366f1, transparent)'
                            }} />
                            <p style={{ fontSize: '11px', color: '#475569' }}>
                              {formatDate(booking.flight.departure.time)}
                            </p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '20px', fontWeight: 700, fontFamily: 'Space Grotesk' }}>
                              {booking.flight.arrival.code}
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                              {formatTime(booking.flight.arrival.time)}
                            </p>
                            <p style={{ fontSize: '11px', color: '#475569' }}>
                              {booking.flight.arrival.city}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Bottom Row */}
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'center', flexWrap: 'wrap', gap: '10px'
                      }}>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8' }}>
                            <FiUsers size={13} /> {booking.totalPassengers} Passenger{booking.totalPassengers > 1 ? 's' : ''}
                          </span>
                          <span style={{
                            fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize'
                          }}>
                            {booking.class === 'firstClass' ? 'First Class' : booking.class}
                          </span>
                        </div>

                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancel(booking._id)}
                            disabled={cancellingId === booking._id}
                            className="btn-danger"
                            style={{ padding: '8px 20px', fontSize: '12px' }}
                          >
                            {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MyBookings;
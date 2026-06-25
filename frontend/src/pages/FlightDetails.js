import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiMapPin, FiWifi, FiMonitor, FiArrowLeft } from 'react-icons/fi';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingModal from '../components/BookingModal';
import BookingConfirmation from '../components/BookingConfirmation';
import { useAuth } from '../context/AuthContext';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const FlightDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('economy');
  const [showBooking, setShowBooking] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    fetchFlight();
  }, [id]);

  const fetchFlight = async () => {
    try {
      const res = await API.get(`/flights/${id}`);
      setFlight(res.data.flight);
    } catch (error) {
      toast.error('Flight not found');
      navigate('/flights');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
  };

  const formatDuration = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  const handleBookClick = () => {
    if (!user) {
      toast.error('Please login to book a flight');
      navigate('/login');
      return;
    }
    setShowBooking(true);
  };

  if (loading) return <div style={{ paddingTop: '120px' }}><LoadingSpinner text="Loading flight details..." /></div>;
  if (!flight) return null;

  const classes = [
    { key: 'economy', label: 'Economy', color: '#10b981' },
    { key: 'business', label: 'Business', color: '#6366f1' },
    { key: 'firstClass', label: 'First Class', color: '#f59e0b' }
  ];

  return (
    <div style={{ paddingTop: '100px', paddingBottom: '60px', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'none', border: 'none', color: '#94a3b8',
            fontSize: '14px', cursor: 'pointer', marginBottom: '24px',
            padding: '8px 0'
          }}
        >
          <FiArrowLeft /> Back to results
        </motion.button>

        {/* Flight Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: '32px', marginBottom: '24px' }}
        >
          {/* Airline */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '28px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: 50, height: 50, borderRadius: '14px',
                background: 'rgba(99,102,241,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px'
              }}>
                {flight.airline.logo || '✈️'}
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{flight.airline.name}</h2>
                <p style={{ color: '#64748b', fontSize: '13px' }}>
                  {flight.flightNumber} • {flight.aircraft}
                </p>
              </div>
            </div>
            <span style={{
              padding: '6px 16px', borderRadius: '10px',
              background: 'rgba(16,185,129,0.1)',
              color: '#10b981', fontSize: '13px', fontWeight: 600
            }}>
              {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)}
            </span>
          </div>

          {/* Route */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr auto 1fr',
            gap: '30px', alignItems: 'center'
          }}>
            <div>
              <p style={{
                fontSize: '36px', fontWeight: 800, fontFamily: 'Space Grotesk',
                letterSpacing: '-2px'
              }}>
                {formatTime(flight.departure.time)}
              </p>
              <p style={{ fontSize: '22px', fontWeight: 700, margin: '4px 0' }}>{flight.departure.code}</p>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>{flight.departure.city}</p>
              <p style={{ color: '#64748b', fontSize: '12px' }}>{flight.departure.airport}</p>
              <p style={{ color: '#475569', fontSize: '12px', marginTop: '4px' }}>
                Terminal {flight.departure.terminal} • Gate {flight.departure.gate}
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '8px' }}>
                <FiClock size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {formatDuration(flight.duration)}
              </p>
              <div style={{ position: 'relative', width: '160px' }}>
                <div style={{
                  height: '2px',
                  background: 'linear-gradient(90deg, #6366f1, #06b6d4)',
                  borderRadius: '1px'
                }} />
                {flight.stops > 0 && flight.stopDetails?.map((stop, i) => (
                  <div key={i} style={{
                    position: 'absolute',
                    top: '-4px',
                    left: `${((i + 1) / (flight.stops + 1)) * 100}%`,
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#f59e0b',
                    border: '2px solid #0f172a'
                  }} />
                ))}
              </div>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginTop: '8px' }}>
                {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
              </p>
              {flight.stopDetails?.map((stop, i) => (
                <p key={i} style={{ color: '#64748b', fontSize: '11px' }}>
                  {stop.city} ({stop.code}) - {Math.floor(stop.duration / 60)}h {stop.duration % 60}m
                </p>
              ))}
            </div>

            <div style={{ textAlign: 'right' }}>
              <p style={{
                fontSize: '36px', fontWeight: 800, fontFamily: 'Space Grotesk',
                letterSpacing: '-2px'
              }}>
                {formatTime(flight.arrival.time)}
              </p>
              <p style={{ fontSize: '22px', fontWeight: 700, margin: '4px 0' }}>{flight.arrival.code}</p>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>{flight.arrival.city}</p>
              <p style={{ color: '#64748b', fontSize: '12px' }}>{flight.arrival.airport}</p>
              <p style={{ color: '#475569', fontSize: '12px', marginTop: '4px' }}>
                Terminal {flight.arrival.terminal} • Gate {flight.arrival.gate}
              </p>
            </div>
          </div>

          <p style={{
            textAlign: 'center', color: '#64748b', fontSize: '13px',
            marginTop: '16px', paddingTop: '16px',
            borderTop: '1px solid rgba(255,255,255,0.05)'
          }}>
            {formatDate(flight.departure.time)}
          </p>
        </motion.div>

        {/* Class Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '24px' }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Select Your Class</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
            className="class-grid">
            {classes.map(cls => {
              const data = flight.pricing[cls.key];
              const isSelected = selectedClass === cls.key;
              return (
                <motion.div
                  key={cls.key}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedClass(cls.key)}
                  style={{
                    padding: '24px 20px',
                    borderRadius: '18px',
                    cursor: 'pointer',
                    border: isSelected
                      ? `2px solid ${cls.color}`
                      : '2px solid rgba(255,255,255,0.05)',
                    background: isSelected
                      ? `${cls.color}10`
                      : 'rgba(255,255,255,0.02)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <p style={{
                    fontSize: '15px', fontWeight: 700, marginBottom: '12px',
                    color: isSelected ? cls.color : '#f8fafc'
                  }}>
                    {cls.label}
                  </p>
                  <p style={{
                    fontSize: '28px', fontWeight: 800, fontFamily: 'Space Grotesk',
                    color: cls.color, marginBottom: '4px'
                  }}>
                    ${data.price}
                  </p>
                  <p style={{ color: '#64748b', fontSize: '12px' }}>per person</p>
                  <div style={{
                    marginTop: '12px', padding: '8px 0',
                    borderTop: '1px solid rgba(255,255,255,0.05)'
                  }}>
                    <p style={{
                      fontSize: '12px',
                      color: data.seatsAvailable < 10 ? '#ef4444' : '#64748b'
                    }}>
                      {data.seatsAvailable} seats left
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Amenities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card"
          style={{ padding: '28px', marginBottom: '24px' }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Amenities</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {flight.amenities.map((amenity, i) => (
              <span key={i} style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: 'rgba(99,102,241,0.08)',
                border: '1px solid rgba(99,102,241,0.15)',
                fontSize: '13px',
                color: '#94a3b8'
              }}>
                {amenity}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Book Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '24px 28px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px'
          }}
        >
          <div>
            <p style={{ color: '#64748b', fontSize: '13px' }}>
              Starting from
            </p>
            <p style={{
              fontSize: '32px', fontWeight: 800, fontFamily: 'Space Grotesk',
              color: '#10b981'
            }}>
              ${flight.pricing[selectedClass].price}
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 400 }}>/person</span>
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: '0 0 40px rgba(16,185,129,0.3)' }}
            whileTap={{ scale: 0.97 }}
            onClick={handleBookClick}
            style={{
              padding: '16px 40px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff',
              fontSize: '16px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)' }} />
            Book Now
          </motion.button>
        </motion.div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && (
          <BookingModal
            flight={flight}
            classType={selectedClass}
            onClose={() => setShowBooking(false)}
            onSuccess={(booking) => {
              setShowBooking(false);
              setBookingResult(booking);
            }}
          />
        )}
      </AnimatePresence>

      {/* Confirmation */}
      <AnimatePresence>
        {bookingResult && (
          <BookingConfirmation
            booking={bookingResult}
            onClose={() => setBookingResult(null)}
          />
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 640px) {
          .class-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default FlightDetails;
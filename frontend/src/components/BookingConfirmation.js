import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiDownload, FiArrowRight } from 'react-icons/fi';

const BookingConfirmation = ({ booking, onClose }) => {
  const navigate = useNavigate();

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(15px)',
        zIndex: 3000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ type: 'spring', damping: 15 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '28px',
          width: '100%',
          maxWidth: '500px',
          overflow: 'hidden'
        }}
      >
        {/* Success Animation */}
        <div style={{
          background: 'linear-gradient(135deg, #059669, #10b981)',
          padding: '40px 28px',
          textAlign: 'center'
        }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2, damping: 10 }}
            style={{
              width: 70,
              height: 70,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}
          >
            <FiCheck size={36} color="#fff" strokeWidth={3} />
          </motion.div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>Booking Confirmed!</h2>
          <p style={{ fontSize: '14px', opacity: 0.9 }}>Your flight has been booked successfully</p>
        </div>

        {/* Booking Details */}
        <div style={{ padding: '28px' }}>
          <div style={{
            textAlign: 'center',
            marginBottom: '24px',
            padding: '16px',
            background: 'rgba(99,102,241,0.08)',
            borderRadius: '14px',
            border: '1px solid rgba(99,102,241,0.2)'
          }}>
            <p style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>
              Booking Reference
            </p>
            <p style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'Space Grotesk', letterSpacing: '4px' }}>
              {booking.bookingReference}
            </p>
          </div>

          {/* Route */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <div>
              <p style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>
                {booking.flight.departure.code}
              </p>
              <p style={{ fontSize: '12px', color: '#64748b' }}>
                {formatTime(booking.flight.departure.time)}
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '18px' }}>✈️</p>
              <p style={{ fontSize: '11px', color: '#64748b' }}>
                {booking.flight.airline.name}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>
                {booking.flight.arrival.code}
              </p>
              <p style={{ fontSize: '12px', color: '#64748b' }}>
                {formatTime(booking.flight.arrival.time)}
              </p>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '20px'
          }}>
            <div style={{
              padding: '12px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px'
            }}>
              <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</p>
              <p style={{ fontSize: '13px', fontWeight: 600 }}>{formatDate(booking.flight.departure.time)}</p>
            </div>
            <div style={{
              padding: '12px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px'
            }}>
              <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Passengers</p>
              <p style={{ fontSize: '13px', fontWeight: 600 }}>{booking.totalPassengers}</p>
            </div>
            <div style={{
              padding: '12px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px'
            }}>
              <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Class</p>
              <p style={{ fontSize: '13px', fontWeight: 600, textTransform: 'capitalize' }}>
                {booking.class === 'firstClass' ? 'First Class' : booking.class}
              </p>
            </div>
            <div style={{
              padding: '12px',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '10px'
            }}>
              <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Total</p>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#10b981' }}>${booking.pricing.totalPrice}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => { onClose(); navigate('/my-bookings'); }}
              className="btn-primary"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              View My Bookings <FiArrowRight />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BookingConfirmation;
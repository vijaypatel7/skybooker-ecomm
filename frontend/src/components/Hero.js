import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ParticleBackground from './ParticleBackground';
import AnimatedCounter from './AnimatedCounter';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';

const Hero = () => {
  const navigate = useNavigate();
    const { user } = useAuth();

  const stats = [
    { value: 500, suffix: '+', label: 'Destinations' },
    { value: 50, suffix: 'K+', label: 'Happy Travelers' },
    { value: 200, suffix: '+', label: 'Airlines' },
    { value: 99, suffix: '%', label: 'Satisfaction' },
  ];

  return (
    <section style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      background: 'var(--gradient-hero)',
      overflow: 'hidden',
      paddingTop: '80px'
    }}>
      <ParticleBackground />

      {/* Gradient Orbs */}
      <div style={{
        position: 'absolute',
        top: '-20%',
        right: '-10%',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20%',
        left: '-10%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '60px',
          alignItems: 'center'
        }} className="hero-grid">
          
          {/* Left Content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 20px',
                  borderRadius: '100px',
                  background: 'rgba(99, 102, 241, 0.1)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                  marginBottom: '24px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--primary-light)'
                }}
              >
                <span style={{ fontSize: '16px' }}>✨</span>
                #1 Flight Booking Platform
              </motion.div>

              <h1 style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: 'clamp(40px, 5vw, 72px)',
                fontWeight: 800,
                lineHeight: 1.1,
                marginBottom: '24px',
                letterSpacing: '-2px'
              }}>
                Explore the{' '}
                <span className="gradient-text">World</span>
                <br />
                with Ease
              </h1>

              <p style={{
                fontSize: '18px',
                color: '#94a3b8',
                maxWidth: '500px',
                marginBottom: '40px',
                lineHeight: 1.7
              }}>
                Book flights to 500+ destinations worldwide. Experience seamless 
                booking with the best prices guaranteed.
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary"
                  onClick={() => navigate('/flights')}
                  style={{ padding: '16px 36px', fontSize: '16px', borderRadius: '16px' }}
                >
                  <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)' }} />
                  Search Flights
                </motion.button>
                {!user && (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="btn-secondary"
    style={{
      padding: '16px 36px',
      fontSize: '16px',
      borderRadius: '16px'
    }}
    onClick={() => navigate('/register')}
  >
    Create Account
  </motion.button>
)}
              </div>
            </motion.div>
          </div>

          {/* Right - 3D Card */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="hero-visual"
          >
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '24px',
                padding: '32px',
                boxShadow: 'var(--shadow-xl)'
              }}
            >
              {/* Boarding Pass Card */}
              <div style={{
                background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
                borderRadius: '20px',
                padding: '28px',
                marginBottom: '20px',
                border: '1px solid rgba(99,102,241,0.3)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '24px'
                }}>
                  <div>
                    <p style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>From</p>
                    <p style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>NYC</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>New York</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <motion.div
                      animate={{ x: [0, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ fontSize: '28px' }}
                    >
                      ✈️
                    </motion.div>
                    <div style={{
                      width: '100px',
                      height: '2px',
                      background: 'linear-gradient(90deg, #6366f1, transparent, #6366f1)',
                      margin: '8px auto'
                    }} />
                    <p style={{ fontSize: '11px', color: '#64748b' }}>8h 30m</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>To</p>
                    <p style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>LHR</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>London</p>
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '16px',
                  padding: '16px 0',
                  borderTop: '1px dashed rgba(255,255,255,0.1)'
                }}>
                  <div>
                    <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</p>
                    <p style={{ fontSize: '14px', fontWeight: 600 }}>Dec 15, 2024</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Gate</p>
                    <p style={{ fontSize: '14px', fontWeight: 600 }}>B42</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Seat</p>
                    <p style={{ fontSize: '14px', fontWeight: 600 }}>12A</p>
                  </div>
                </div>
              </div>

              {/* Mini Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  borderRadius: '14px',
                  padding: '16px',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '20px', fontWeight: 700, color: '#10b981' }}>$299</p>
                  <p style={{ fontSize: '11px', color: '#64748b' }}>Best Price</p>
                </div>
                <div style={{
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                  borderRadius: '14px',
                  padding: '16px',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '20px', fontWeight: 700, color: '#f59e0b' }}>Direct</p>
                  <p style={{ fontSize: '11px', color: '#64748b' }}>Non-stop</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '24px',
            marginTop: '80px',
            padding: '40px',
            background: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '24px'
          }}
          className="stats-grid"
        >
          {stats.map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <p style={{
                fontFamily: 'Space Grotesk',
                fontSize: '36px',
                fontWeight: 800,
                marginBottom: '4px'
              }} className="gradient-text">
                <AnimatedCounter end={stat.value} suffix={stat.suffix} />
              </p>
              <p style={{ color: '#64748b', fontSize: '14px', fontWeight: 500 }}>{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 968px) {
          .hero-grid { grid-template-columns: 1fr !important; text-align: center; }
          .hero-visual { display: none !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
};

export default Hero;
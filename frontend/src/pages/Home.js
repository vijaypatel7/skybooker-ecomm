import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import SearchForm from '../components/SearchForm';
import FlightCard from '../components/FlightCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { API } from '../context/AuthContext';
import { FiShield, FiDollarSign, FiHeadphones, FiGlobe } from 'react-icons/fi';

const Home = () => {
  const navigate = useNavigate();
  const [popularFlights, setPopularFlights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopular();
  }, []);

  const fetchPopular = async () => {
    try {
      const res = await API.get('/flights/data/popular');
      setPopularFlights(res.data.flights);
    } catch (err) {
      console.error('Failed to fetch popular flights');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (form) => {
    const params = new URLSearchParams(form).toString();
    navigate(`/flights?${params}`);
  };

  const features = [
    { icon: <FiDollarSign size={24} />, title: 'Best Prices', desc: 'We guarantee the lowest fares across 200+ airlines worldwide.', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
    { icon: <FiShield size={24} />, title: 'Secure Booking', desc: 'Your payment and personal data are protected with bank-level security.', gradient: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
    { icon: <FiHeadphones size={24} />, title: '24/7 Support', desc: 'Our travel experts are here to help you anytime, anywhere.', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
    { icon: <FiGlobe size={24} />, title: '500+ Destinations', desc: 'Fly to over 500 cities worldwide with our extensive network.', gradient: 'linear-gradient(135deg, #06b6d4, #0891b2)' }
  ];

  return (
    <div>
      <Hero />

      {/* Search Section */}
      <section style={{ padding: '0 0 80px', marginTop: '-60px', position: 'relative', zIndex: 10 }}>
        <div className="container">
          <SearchForm onSearch={handleSearch} />
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '40px 0 100px' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '60px' }}
          >
            <h2 style={{
              fontFamily: 'Space Grotesk',
              fontSize: '36px',
              fontWeight: 800,
              marginBottom: '12px',
              letterSpacing: '-1px'
            }}>
              Why Choose <span className="gradient-text">SkyBooker</span>?
            </h2>
            <p style={{ color: '#64748b', fontSize: '16px', maxWidth: '500px', margin: '0 auto' }}>
              Experience the future of flight booking with our premium features
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '24px'
          }} className="features-grid">
            {features.map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -8, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '20px',
                  padding: '32px 24px',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: '16px',
                  background: feat.gradient,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px',
                  color: '#fff'
                }}>
                  {feat.icon}
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px' }}>{feat.title}</h3>
                <p style={{ color: '#64748b', fontSize: '13px', lineHeight: 1.7 }}>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Flights */}
      <section style={{ padding: '40px 0 100px' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '40px' }}
          >
            <h2 style={{
              fontFamily: 'Space Grotesk',
              fontSize: '36px',
              fontWeight: 800,
              marginBottom: '12px',
              letterSpacing: '-1px'
            }}>
              Popular <span className="gradient-text">Flights</span>
            </h2>
            <p style={{ color: '#64748b', fontSize: '16px' }}>
              Trending routes with the best deals
            </p>
          </motion.div>

          {loading ? (
            <LoadingSpinner text="Loading popular flights..." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {popularFlights.map((flight, i) => (
                <FlightCard key={flight._id} flight={flight} index={i} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary"
              onClick={() => navigate('/flights')}
              style={{ padding: '16px 40px', fontSize: '16px' }}
            >
              View All Flights →
            </motion.button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            style={{
              background: 'linear-gradient(135deg, #1e1b4b, #312e81, #1e1b4b)',
              borderRadius: '28px',
              padding: '60px 40px',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid rgba(99,102,241,0.2)'
            }}
          >
            <div style={{
              position: 'absolute',
              top: '-50%', right: '-20%',
              width: '400px', height: '400px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
              filter: 'blur(40px)'
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{
                fontFamily: 'Space Grotesk',
                fontSize: '40px',
                fontWeight: 800,
                marginBottom: '16px',
                letterSpacing: '-1px'
              }}>
                Ready for Your Next Adventure?
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '17px', maxWidth: '500px', margin: '0 auto 32px' }}>
                Join thousands of happy travelers. Sign up today and get exclusive deals.
              </p>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary"
                onClick={() => navigate('/register')}
                style={{ padding: '18px 44px', fontSize: '17px', borderRadius: '18px' }}
              >
                Start Booking Now ✈️
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <style>{`
        @media (max-width: 968px) {
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 580px) {
          .features-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Home;
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer style={{
      background: 'rgba(15, 23, 42, 0.95)',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      padding: '60px 0 30px'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '40px',
          marginBottom: '40px'
        }} className="footer-grid">
          
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                width: 36, height: 36, borderRadius: '10px',
                background: 'var(--gradient-1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '16px'
              }}>
                <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)' }} />
              </div>
              <span style={{ fontFamily: 'Space Grotesk', fontSize: '18px', fontWeight: 700 }}>
                Sky<span style={{ color: '#818cf8' }}>Booker</span>
              </span>
            </div>
            <p style={{ color: '#64748b', fontSize: '13px', lineHeight: 1.7, maxWidth: '250px' }}>
              Your premium flight booking companion. Explore the world with the best prices and seamless experience.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: '#94a3b8' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { to: '/', label: 'Home' },
                { to: '/flights', label: 'Search Flights' },
                { to: '/my-bookings', label: 'My Bookings' },
              ].map(link => (
                <Link key={link.to} to={link.to} style={{
                  color: '#64748b', fontSize: '13px', transition: 'color 0.2s'
                }}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: '#94a3b8' }}>Support</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Help Center', 'Cancellation Policy', 'Travel Advisory', 'FAQ'].map(item => (
                <span key={item} style={{ color: '#64748b', fontSize: '13px', cursor: 'pointer' }}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: '#94a3b8' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px' }}>
                <FiMail size={14} /> support@skybooker.com
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px' }}>
                <FiPhone size={14} /> +1 (555) 123-4567
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '13px' }}>
                <FiMapPin size={14} /> New York, NY
              </div>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.05)',
          paddingTop: '24px',
          textAlign: 'center',
          color: '#475569',
          fontSize: '13px'
        }}>
          © {new Date().getFullYear()} SkyBooker. All rights reserved. Made with ✈️
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .footer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
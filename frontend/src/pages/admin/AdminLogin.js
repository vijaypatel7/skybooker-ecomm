import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form.email, form.password);
      console.log("LOGIN RETURN:", res);
console.log("LOGIN RETURN USER:", res?.user);
      if (res.user.role !== 'admin' && res.user.role !== 'super_admin') {
        toast.error('Access denied. Not an admin account.');
        setLoading(false);
        return;
      }
      toast.success('Welcome to Admin Panel 🛡️');
      navigate('/admin');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
          filter: 'blur(60px)'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: '28px',
          padding: '44px 36px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{
              width: 70, height: 70, borderRadius: '20px',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '32px', marginBottom: '20px',
              boxShadow: '0 20px 60px rgba(99,102,241,0.4)'
            }}
          >
            <FiShield />
          </motion.div>
          <h1 style={{
            fontFamily: 'Space Grotesk',
            fontSize: '28px',
            fontWeight: 800,
            marginBottom: '8px'
          }}>
            Admin Portal
          </h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            Sign in to access the control panel
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '18px' }}>
            <label className="input-label"><FiMail size={12} /> Admin Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
              className="input-field"
              placeholder="admin@skybooker.com"
              required
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label className="input-label"><FiLock size={12} /> Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="btn-primary"
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '16px',
              fontSize: '15px',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
          </motion.button>
        </form>

        <div style={{
          marginTop: '24px',
          padding: '14px',
          borderRadius: '12px',
          background: 'rgba(99,102,241,0.05)',
          border: '1px solid rgba(99,102,241,0.1)'
        }}>
          <p style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600, marginBottom: '6px', letterSpacing: '1px' }}>
            DEMO CREDENTIALS
          </p>
          <p style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }}>
            admin@skybooker.com / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
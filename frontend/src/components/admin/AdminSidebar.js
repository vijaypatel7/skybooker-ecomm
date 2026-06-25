import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiHome, FiSend, FiBookmark, FiUsers, FiLogOut, FiArrowLeft
} from 'react-icons/fi';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';
import { useAuth } from '../../context/AuthContext';

const AdminSidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const links = [
    { path: '/admin', icon: <FiHome size={18} />, label: 'Dashboard', exact: true },
    { path: '/admin/flights', icon: <FiSend size={18} />, label: 'Flights' },
    { path: '/admin/bookings', icon: <FiBookmark size={18} />, label: 'Bookings' },
    { path: '/admin/users', icon: <FiUsers size={18} />, label: 'Users' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        background: '#0a0f1f',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        overflow: 'hidden'
      }}
    >
      {/* Logo */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        minHeight: '78px'
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: '12px',
          background: 'var(--gradient-1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px',
          flexShrink: 0
        }}>
          <HiOutlinePaperAirplane style={{ transform: 'rotate(-45deg)' }} />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <p style={{
              fontFamily: 'Space Grotesk',
              fontSize: '17px',
              fontWeight: 700,
              letterSpacing: '-0.5px'
            }}>
              Sky<span style={{ color: '#818cf8' }}>Admin</span>
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>Control Panel</p>
          </motion.div>
        )}
      </div>

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '16px 12px', overflow: 'auto' }}>
        {links.map(link => {
          const active = isActive(link.path, link.exact);
          return (
            <Link
              key={link.path}
              to={link.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: '12px',
                marginBottom: '4px',
                color: active ? '#fff' : '#94a3b8',
                background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                border: active ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
                fontSize: '14px',
                fontWeight: active ? 600 : 500,
                transition: 'all 0.2s',
                position: 'relative'
              }}
            >
              <span style={{ flexShrink: 0, color: active ? '#818cf8' : 'inherit' }}>
                {link.icon}
              </span>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {link.label}
                </motion.span>
              )}
              {active && !collapsed && (
                <motion.div
                  layoutId="activeIndicator"
                  style={{
                    position: 'absolute',
                    right: '12px',
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#818cf8'
                  }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Info */}
      <div style={{
        padding: '16px 12px',
        borderTop: '1px solid rgba(255,255,255,0.05)'
      }}>
        {!collapsed && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.03)',
              marginBottom: '8px'
            }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: '10px',
              background: 'var(--gradient-1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '13px', fontWeight: 700
            }}>
              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.firstName} {user.lastName}
              </p>
              <p style={{ fontSize: '10px', color: '#818cf8', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
                {user.role?.replace('_', ' ')}
              </p>
            </div>
          </motion.div>
        )}

        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 14px',
          borderRadius: '10px',
          color: '#64748b',
          fontSize: '13px',
          marginBottom: '4px'
        }}>
          <FiArrowLeft size={16} />
          {!collapsed && <span>Back to Site</span>}
        </Link>

        <button onClick={handleLogout} style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 14px',
          borderRadius: '10px',
          color: '#ef4444',
          fontSize: '13px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer'
        }}>
          <FiLogOut size={16} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          position: 'absolute',
          top: '40px',
          right: '-12px',
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: '#1e293b',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#fff',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {collapsed ? '›' : '‹'}
      </button>
    </motion.aside>
  );
};

export default AdminSidebar;
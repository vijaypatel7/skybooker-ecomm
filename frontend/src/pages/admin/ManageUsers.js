import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiRefreshCw, FiTrash2, FiEye } from 'react-icons/fi';
import Modal from '../../components/admin/Modal';
import DataTable from '../../components/admin/DataTable';
import { API } from '../../context/AuthContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ManageUsers = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userBookings, setUserBookings] = useState([]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: 15,
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter })
      });
      const res = await API.get(`/admin/users?${params}`);
      setUsers(res.data.users);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (id, status) => {
    try {
      await API.patch(`/admin/users/${id}`, { status });
      toast.success('User status updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await API.patch(`/admin/users/${id}`, { role });
      toast.success('User role updated');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this user and all their bookings?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const viewUserDetails = async (user) => {
    try {
      const res = await API.get(`/admin/users/${user._id}`);
      setSelectedUser(res.data.user);
      setUserBookings(res.data.bookings);
    } catch (err) {
      toast.error('Failed to load user details');
    }
  };

  const roleColors = {
    super_admin: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
    admin: { bg: 'rgba(99,102,241,0.1)', color: '#818cf8' },
    user: { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8' }
  };

  const statusColors = {
    active: { bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
    suspended: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
    banned: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' }
  };

  const columns = [
    {
      label: 'User',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'var(--gradient-1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 700, flexShrink: 0
          }}>
            {row.firstName?.charAt(0)}{row.lastName?.charAt(0)}
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: '13px' }}>
              {row.firstName} {row.lastName}
            </p>
            <p style={{ fontSize: '11px', color: '#64748b' }}>{row.email}</p>
          </div>
        </div>
      )
    },
    {
      label: 'Phone',
      render: (row) => <span style={{ fontSize: '12px' }}>{row.phone || '—'}</span>
    },
    {
      label: 'Role',
      render: (row) => {
        const isSuperAdmin = currentUser?.role === 'super_admin';
        const isSelf = row._id === currentUser?._id;
        const c = roleColors[row.role];
        return isSuperAdmin && !isSelf ? (
          <select
            value={row.role}
            onChange={e => handleRoleChange(row._id, e.target.value)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: c.bg,
              color: c.color,
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize'
            }}
          >
            <option value="user" style={{background:'#1e293b', color:'#fff'}}>User</option>
            <option value="admin" style={{background:'#1e293b', color:'#fff'}}>Admin</option>
            <option value="super_admin" style={{background:'#1e293b', color:'#fff'}}>Super Admin</option>
          </select>
        ) : (
          <span style={{
            padding: '4px 10px',
            borderRadius: '6px',
            background: c.bg,
            color: c.color,
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'capitalize'
          }}>
            {row.role.replace('_', ' ')}
          </span>
        );
      }
    },
    {
      label: 'Bookings',
      render: (row) => (
        <span style={{ fontWeight: 600, color: '#818cf8' }}>
          {row.bookingsCount || 0}
        </span>
      )
    },
    {
      label: 'Spent',
      render: (row) => (
        <span style={{ color: '#10b981', fontWeight: 600 }}>
          ${row.totalSpent || 0}
        </span>
      )
    },
    {
      label: 'Status',
      render: (row) => {
        const c = statusColors[row.status] || statusColors.active;
        const isSelf = row._id === currentUser?._id;
        return isSelf ? (
          <span style={{
            padding: '4px 10px', borderRadius: '6px',
            background: c.bg, color: c.color,
            fontSize: '11px', fontWeight: 600, textTransform: 'capitalize'
          }}>
            {row.status}
          </span>
        ) : (
          <select
            value={row.status}
            onChange={e => handleStatusChange(row._id, e.target.value)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: c.bg,
              color: c.color,
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize'
            }}
          >
            <option value="active" style={{background:'#1e293b', color:'#fff'}}>Active</option>
            <option value="suspended" style={{background:'#1e293b', color:'#fff'}}>Suspended</option>
            <option value="banned" style={{background:'#1e293b', color:'#fff'}}>Banned</option>
          </select>
        );
      }
    },
    {
      label: 'Joined',
      render: (row) => (
        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
          {new Date(row.createdAt).toLocaleDateString()}
        </p>
      )
    },
    {
      label: 'Actions',
      render: (row) => {
        const canDelete = currentUser?.role === 'super_admin' && row._id !== currentUser._id;
        return (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => viewUserDetails(row)}
              style={{
                width: 30, height: 30, borderRadius: '8px',
                background: 'rgba(99,102,241,0.1)', border: 'none',
                color: '#818cf8', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
              title="View"
            >
              <FiEye size={13} />
            </button>
            {canDelete && (
              <button
                onClick={() => handleDelete(row._id)}
                style={{
                  width: 30, height: 30, borderRadius: '8px',
                  background: 'rgba(239,68,68,0.1)', border: 'none',
                  color: '#ef4444', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
                title="Delete"
              >
                <FiTrash2 size={13} />
              </button>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '24px' }}
      >
        <h1 style={{ fontFamily: 'Space Grotesk', fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>
          Manage Users
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px' }}>
          Manage user accounts, roles and permissions
        </p>
      </motion.div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <FiSearch style={{
            position: 'absolute', left: '14px', top: '50%',
            transform: 'translateY(-50%)', color: '#64748b'
          }} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..."
            style={{
              width: '100%',
              padding: '12px 14px 12px 40px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '13px'
            }}
          />
        </div>
        <select
          value={roleFilter}
          onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
          style={{
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            color: '#f8fafc',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          <option value="" style={{background:'#1e293b'}}>All Roles</option>
          <option value="user" style={{background:'#1e293b'}}>User</option>
          <option value="admin" style={{background:'#1e293b'}}>Admin</option>
          <option value="super_admin" style={{background:'#1e293b'}}>Super Admin</option>
        </select>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            color: '#f8fafc',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          <option value="" style={{background:'#1e293b'}}>All Status</option>
          <option value="active" style={{background:'#1e293b'}}>Active</option>
          <option value="suspended" style={{background:'#1e293b'}}>Suspended</option>
          <option value="banned" style={{background:'#1e293b'}}>Banned</option>
        </select>
        <button
          onClick={fetchUsers}
          style={{
            padding: '12px 16px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            color: '#f8fafc',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px'
          }}
        >
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      <DataTable columns={columns} data={users} loading={loading} emptyMessage="No users found" />

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '8px 16px', borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: '#f8fafc', fontSize: '13px',
              cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1
            }}
          >← Prev</button>
          <span style={{ padding: '8px 16px', color: '#94a3b8', fontSize: '13px' }}>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '8px 16px', borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: '#f8fafc', fontSize: '13px',
              cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.5 : 1
            }}
          >Next →</button>
        </div>
      )}

      {/* User Details Modal */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => { setSelectedUser(null); setUserBookings([]); }}
        title="User Details"
        size="md"
      >
        {selectedUser && (
          <div>
            {/* User Profile */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '20px',
              background: 'rgba(99,102,241,0.05)',
              borderRadius: '14px',
              border: '1px solid rgba(99,102,241,0.15)',
              marginBottom: '24px'
            }}>
              <div style={{
                width: 60, height: 60, borderRadius: '16px',
                background: 'var(--gradient-1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '20px', fontWeight: 700
              }}>
                {selectedUser.firstName?.charAt(0)}{selectedUser.lastName?.charAt(0)}
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
                  {selectedUser.firstName} {selectedUser.lastName}
                </h2>
                <p style={{ color: '#94a3b8', fontSize: '13px' }}>{selectedUser.email}</p>
                <p style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>
                  {selectedUser.phone || 'No phone'}
                </p>
              </div>
            </div>

            {/* Recent Bookings */}
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8', marginBottom: '12px' }}>
              RECENT BOOKINGS ({userBookings.length})
            </h3>
            {userBookings.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                No bookings yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflow: 'auto' }}>
                {userBookings.map(booking => (
                  <div key={booking._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 14px',
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '10px'
                  }}>
                    <div>
                      <p style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#818cf8',
                        fontFamily: 'Space Grotesk',
                        letterSpacing: '1px'
                      }}>
                        {booking.bookingReference}
                      </p>
                      {booking.flight && (
                        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {booking.flight.departure.code} → {booking.flight.arrival.code}
                        </p>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#10b981' }}>
                        ${booking.pricing.totalPrice}
                      </p>
                      <p style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        display: 'inline-block',
                        background: statusColors[booking.status]?.bg || 'rgba(100,116,139,0.1)',
                        color: statusColors[booking.status]?.color || '#94a3b8',
                        textTransform: 'capitalize',
                        marginTop: '2px'
                      }}>
                        {booking.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageUsers;
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiRefreshCw, FiEye, FiTrash2 } from 'react-icons/fi';
import Modal from '../../components/admin/Modal';
import DataTable from '../../components/admin/DataTable';
import { API } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: 15,
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter })
      });
      const res = await API.get(`/admin/bookings?${params}`);
      setBookings(res.data.bookings);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (id, status) => {
    try {
      await API.patch(`/admin/bookings/${id}/status`, { status });
      toast.success('Status updated');
      fetchBookings();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this booking?')) return;
    try {
      await API.delete(`/admin/bookings/${id}`);
      toast.success('Booking deleted');
      fetchBookings();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const statusColors = {
    confirmed: { bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
    pending: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
    cancelled: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
    completed: { bg: 'rgba(99,102,241,0.1)', color: '#6366f1' },
    refunded: { bg: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }
  };

  const columns = [
    {
      label: 'Ref', key: 'bookingReference',
      render: (row) => (
        <span style={{
          fontFamily: 'Space Grotesk',
          fontWeight: 700,
          color: '#818cf8',
          fontSize: '13px',
          letterSpacing: '1px'
        }}>
          {row.bookingReference}
        </span>
      )
    },
    {
      label: 'User',
      render: (row) => (
        <div>
          <p style={{ fontWeight: 600 }}>
            {row.user?.firstName} {row.user?.lastName}
          </p>
          <p style={{ fontSize: '11px', color: '#64748b' }}>{row.user?.email}</p>
        </div>
      )
    },
    {
      label: 'Route',
      render: (row) => row.flight ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontWeight: 700 }}>{row.flight.departure.code}</span>
          <span style={{ color: '#64748b' }}>→</span>
          <span style={{ fontWeight: 700 }}>{row.flight.arrival.code}</span>
        </div>
      ) : <span style={{ color: '#64748b' }}>N/A</span>
    },
    {
      label: 'Class',
      render: (row) => (
        <span style={{ textTransform: 'capitalize', fontSize: '12px' }}>
          {row.class === 'firstClass' ? 'First Class' : row.class}
        </span>
      )
    },
    {
      label: 'Pax', key: 'totalPassengers'
    },
    {
      label: 'Total',
      render: (row) => (
        <span style={{ color: '#10b981', fontWeight: 700 }}>
          ${row.pricing.totalPrice}
        </span>
      )
    },
    {
      label: 'Status',
      render: (row) => {
        const st = statusColors[row.status] || statusColors.pending;
        return (
          <select
            value={row.status}
            onChange={e => handleStatusChange(row._id, e.target.value)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: st.bg,
              color: st.color,
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'capitalize'
            }}
          >
            <option value="confirmed" style={{background:'#1e293b', color:'#fff'}}>Confirmed</option>
            <option value="pending" style={{background:'#1e293b', color:'#fff'}}>Pending</option>
            <option value="completed" style={{background:'#1e293b', color:'#fff'}}>Completed</option>
            <option value="cancelled" style={{background:'#1e293b', color:'#fff'}}>Cancelled</option>
            <option value="refunded" style={{background:'#1e293b', color:'#fff'}}>Refunded</option>
          </select>
        );
      }
    },
    {
      label: 'Date',
      render: (row) => (
        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
          {new Date(row.bookedAt).toLocaleDateString()}
        </p>
      )
    },
    {
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => setSelectedBooking(row)}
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
        </div>
      )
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
          Manage Bookings
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px' }}>
          View and manage all flight bookings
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
            placeholder="Search by reference, user name, email..."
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
          <option value="confirmed" style={{background:'#1e293b'}}>Confirmed</option>
          <option value="pending" style={{background:'#1e293b'}}>Pending</option>
          <option value="completed" style={{background:'#1e293b'}}>Completed</option>
          <option value="cancelled" style={{background:'#1e293b'}}>Cancelled</option>
          <option value="refunded" style={{background:'#1e293b'}}>Refunded</option>
        </select>
        <button
          onClick={fetchBookings}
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

      <DataTable columns={columns} data={bookings} loading={loading} emptyMessage="No bookings found" />

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          marginTop: '20px'
        }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#f8fafc',
              cursor: page === 1 ? 'not-allowed' : 'pointer',
              opacity: page === 1 ? 0.5 : 1,
              fontSize: '13px'
            }}
          >
            ← Prev
          </button>
          <span style={{ padding: '8px 16px', color: '#94a3b8', fontSize: '13px' }}>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#f8fafc',
              cursor: page === totalPages ? 'not-allowed' : 'pointer',
              opacity: page === totalPages ? 0.5 : 1,
              fontSize: '13px'
            }}
          >
            Next →
          </button>
        </div>
      )}

      {/* Booking Details Modal */}
      <Modal
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        title="Booking Details"
        size="md"
      >
        {selectedBooking && (
          <div>
            {/* Reference */}
            <div style={{
              padding: '16px',
              background: 'rgba(99,102,241,0.08)',
              borderRadius: '14px',
              border: '1px solid rgba(99,102,241,0.2)',
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <p style={{ fontSize: '11px', color: '#818cf8', letterSpacing: '1px', fontWeight: 600 }}>
                BOOKING REFERENCE
              </p>
              <p style={{
                fontSize: '28px',
                fontWeight: 800,
                fontFamily: 'Space Grotesk',
                letterSpacing: '3px',
                marginTop: '4px'
              }}>
                {selectedBooking.bookingReference}
              </p>
            </div>

            {/* User Info */}
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8', marginBottom: '12px' }}>
              CUSTOMER
            </h3>
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', marginBottom: '16px' }}>
              <p style={{ fontWeight: 600 }}>
                {selectedBooking.user?.firstName} {selectedBooking.user?.lastName}
              </p>
              <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                {selectedBooking.contactInfo.email} • {selectedBooking.contactInfo.phone}
              </p>
            </div>

            {/* Flight */}
            {selectedBooking.flight && (
              <>
                <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8', marginBottom: '12px' }}>
                  FLIGHT
                </h3>
                <div style={{
                  padding: '16px',
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: '12px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>
                      {selectedBooking.flight.departure.code}
                    </p>
                    <p style={{ fontSize: '11px', color: '#64748b' }}>
                      {new Date(selectedBooking.flight.departure.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ fontSize: '18px' }}>✈️</p>
                    <p style={{ fontSize: '11px', color: '#64748b' }}>
                      {selectedBooking.flight.airline.name}
                    </p>
                    <p style={{ fontSize: '10px', color: '#475569' }}>
                      {selectedBooking.flight.flightNumber}
                    </p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'Space Grotesk' }}>
                      {selectedBooking.flight.arrival.code}
                    </p>
                    <p style={{ fontSize: '11px', color: '#64748b' }}>
                      {new Date(selectedBooking.flight.arrival.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Passengers */}
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8', marginBottom: '12px' }}>
              PASSENGERS ({selectedBooking.passengers.length})
            </h3>
            <div style={{ marginBottom: '16px' }}>
              {selectedBooking.passengers.map((p, i) => (
                <div key={i} style={{
                  padding: '10px 14px',
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: '10px',
                  marginBottom: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px'
                }}>
                  <span>{p.firstName} {p.lastName}</span>
                  <span style={{ color: '#94a3b8' }}>Seat {p.seatNumber}</span>
                </div>
              ))}
            </div>

            {/* Pricing */}
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#818cf8', marginBottom: '12px' }}>
              PRICING
            </h3>
            <div style={{ padding: '14px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Base Price</span>
                <span>${selectedBooking.pricing.basePrice}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Taxes</span>
                <span>${selectedBooking.pricing.taxes}</span>
              </div>
              {selectedBooking.pricing.fees > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ color: '#94a3b8' }}>Add-ons</span>
                  <span>${selectedBooking.pricing.fees}</span>
                </div>
              )}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                fontSize: '16px', fontWeight: 700, color: '#10b981',
                paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '8px'
              }}>
                <span>Total</span>
                <span>${selectedBooking.pricing.totalPrice}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageBookings;
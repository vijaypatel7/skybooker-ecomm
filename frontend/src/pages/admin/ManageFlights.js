import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiRefreshCw } from 'react-icons/fi';
import Modal from '../../components/admin/Modal';
import DataTable from '../../components/admin/DataTable';
import FlightForm from './FlightForm';
import { API } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ManageFlights = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchFlights = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: 15,
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter })
      });
      const res = await API.get(`/admin/flights?${params}`);
      setFlights(res.data.flights);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to load flights');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchFlights();
  }, [fetchFlights]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingFlight) {
        await API.put(`/admin/flights/${editingFlight._id}`, data);
        toast.success('Flight updated successfully');
      } else {
        await API.post('/admin/flights', data);
        toast.success('Flight created successfully');
      }
      setModalOpen(false);
      setEditingFlight(null);
      fetchFlights();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this flight?')) return;
    try {
      await API.delete(`/admin/flights/${id}`);
      toast.success('Flight deleted');
      fetchFlights();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.patch(`/admin/flights/${id}/status`, { status });
      toast.success('Status updated');
      fetchFlights();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const statusColors = {
    scheduled: { bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
    boarding: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
    departed: { bg: 'rgba(99,102,241,0.1)', color: '#6366f1' },
    arrived: { bg: 'rgba(6,182,212,0.1)', color: '#06b6d4' },
    cancelled: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
    delayed: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' }
  };

  const columns = [
    {
      label: 'Flight', key: 'flightNumber',
      render: (row) => (
        <div>
          <p style={{ fontWeight: 700, color: '#fff', fontFamily: 'Space Grotesk' }}>{row.flightNumber}</p>
          <p style={{ fontSize: '11px', color: '#64748b' }}>{row.airline.name}</p>
        </div>
      )
    },
    {
      label: 'Route',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: 700 }}>{row.departure.code}</span>
          <span style={{ color: '#64748b' }}>→</span>
          <span style={{ fontWeight: 700 }}>{row.arrival.code}</span>
        </div>
      )
    },
    {
      label: 'Departure',
      render: (row) => (
        <p style={{ fontSize: '12px' }}>{formatDateTime(row.departure.time)}</p>
      )
    },
    {
      label: 'Price',
      render: (row) => (
        <p style={{ color: '#10b981', fontWeight: 700 }}>
          ${row.pricing.economy.price}
        </p>
      )
    },
    {
      label: 'Seats',
      render: (row) => (
        <div style={{ fontSize: '11px' }}>
          <p>E: {row.pricing.economy.seatsAvailable}</p>
          <p style={{ color: '#64748b' }}>B: {row.pricing.business.seatsAvailable} | F: {row.pricing.firstClass.seatsAvailable}</p>
        </div>
      )
    },
    {
      label: 'Status',
      render: (row) => {
        const st = statusColors[row.status] || statusColors.scheduled;
        return (
          <select
            value={row.status}
            onChange={(e) => handleStatusChange(row._id, e.target.value)}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: st.bg,
              color: st.color,
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <option value="scheduled" style={{background:'#1e293b', color:'#fff'}}>Scheduled</option>
            <option value="boarding" style={{background:'#1e293b', color:'#fff'}}>Boarding</option>
            <option value="departed" style={{background:'#1e293b', color:'#fff'}}>Departed</option>
            <option value="arrived" style={{background:'#1e293b', color:'#fff'}}>Arrived</option>
            <option value="delayed" style={{background:'#1e293b', color:'#fff'}}>Delayed</option>
            <option value="cancelled" style={{background:'#1e293b', color:'#fff'}}>Cancelled</option>
          </select>
        );
      }
    },
    {
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => { setEditingFlight(row); setModalOpen(true); }}
            style={{
              width: 30, height: 30, borderRadius: '8px',
              background: 'rgba(99,102,241,0.1)', border: 'none',
              color: '#818cf8', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            title="Edit"
          >
            <FiEdit2 size={13} />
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
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <h1 style={{ fontFamily: 'Space Grotesk', fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>
            Manage Flights
          </h1>
          <p style={{ color: '#64748b', fontSize: '13px' }}>
            Create, edit and manage all flights
          </p>
        </div>
        <button
          onClick={() => { setEditingFlight(null); setModalOpen(true); }}
          className="btn-primary"
          style={{ padding: '12px 24px' }}
        >
          <FiPlus /> Add Flight
        </button>
      </motion.div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px' }}>
          <FiSearch style={{
            position: 'absolute', left: '14px', top: '50%',
            transform: 'translateY(-50%)', color: '#64748b'
          }} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by flight number, airline, city..."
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
          <option value="scheduled" style={{background:'#1e293b'}}>Scheduled</option>
          <option value="boarding" style={{background:'#1e293b'}}>Boarding</option>
          <option value="departed" style={{background:'#1e293b'}}>Departed</option>
          <option value="cancelled" style={{background:'#1e293b'}}>Cancelled</option>
        </select>
        <button
          onClick={fetchFlights}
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

      {/* Table */}
      <DataTable columns={columns} data={flights} loading={loading} emptyMessage="No flights found" />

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
          <span style={{
            padding: '8px 16px',
            color: '#94a3b8',
            fontSize: '13px'
          }}>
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

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingFlight(null); }}
        title={editingFlight ? 'Edit Flight' : 'Add New Flight'}
        size="lg"
        footer={
          <>
            <button onClick={() => { setModalOpen(false); setEditingFlight(null); }} className="btn-secondary" style={{ padding: '10px 20px' }}>
              Cancel
            </button>
            <button
              type="submit"
              form="flight-form"
              disabled={submitting}
              className="btn-primary"
              style={{ padding: '10px 24px', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Saving...' : (editingFlight ? 'Update Flight' : 'Create Flight')}
            </button>
          </>
        }
      >
        <FlightForm
          flight={editingFlight}
          onSubmit={handleSubmit}
          onCancel={() => { setModalOpen(false); setEditingFlight(null); }}
          loading={submitting}
        />
      </Modal>
    </div>
  );
};

export default ManageFlights;
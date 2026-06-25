import React, { useState, useEffect } from 'react';

const FlightForm = ({ flight, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState({
    flightNumber: '',
    airline: { name: '', code: '', logo: '✈️' },
    departure: { city: '', airport: '', code: '', time: '', terminal: '', gate: '' },
    arrival: { city: '', airport: '', code: '', time: '', terminal: '', gate: '' },
    duration: 120,
    stops: 0,
    aircraft: 'Boeing 737-800',
    pricing: {
      economy: { price: 200, seatsAvailable: 150, totalSeats: 180 },
      business: { price: 500, seatsAvailable: 30, totalSeats: 40 },
      firstClass: { price: 1000, seatsAvailable: 10, totalSeats: 12 }
    },
    amenities: ['In-flight WiFi', 'Entertainment System'],
    status: 'scheduled'
  });

  useEffect(() => {
    if (flight) {
      setForm({
        ...flight,
        departure: {
          ...flight.departure,
          time: new Date(flight.departure.time).toISOString().slice(0, 16)
        },
        arrival: {
          ...flight.arrival,
          time: new Date(flight.arrival.time).toISOString().slice(0, 16)
        }
      });
    }
  }, [flight]);

  const update = (path, value) => {
    setForm(prev => {
      const updated = { ...prev };
      const keys = path.split('.');
      let curr = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        curr[keys[i]] = { ...curr[keys[i]] };
        curr = curr[keys[i]];
      }
      curr[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    color: '#f8fafc',
    fontSize: '13px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '11px',
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  };

  const sectionTitle = {
    fontSize: '13px',
    fontWeight: 700,
    color: '#818cf8',
    marginBottom: '12px',
    marginTop: '20px',
    paddingBottom: '8px',
    borderBottom: '1px solid rgba(99,102,241,0.2)'
  };

  return (
    <form id="flight-form" onSubmit={handleSubmit}>
      {/* Basic Info */}
      <h3 style={{ ...sectionTitle, marginTop: 0 }}>Basic Information</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Flight Number</label>
          <input
            value={form.flightNumber}
            onChange={e => update('flightNumber', e.target.value.toUpperCase())}
            style={inputStyle}
            placeholder="SKB0001"
            required
            disabled={!!flight}
          />
        </div>
        <div>
          <label style={labelStyle}>Aircraft</label>
          <input
            value={form.aircraft}
            onChange={e => update('aircraft', e.target.value)}
            style={inputStyle}
            placeholder="Boeing 737-800"
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Airline Name</label>
          <input
            value={form.airline.name}
            onChange={e => update('airline.name', e.target.value)}
            style={inputStyle}
            placeholder="SkyBooker Airlines"
            required
          />
        </div>
        <div>
          <label style={labelStyle}>Airline Code</label>
          <input
            value={form.airline.code}
            onChange={e => update('airline.code', e.target.value.toUpperCase())}
            style={inputStyle}
            placeholder="SKB"
            required
          />
        </div>
        <div>
          <label style={labelStyle}>Status</label>
          <select
            value={form.status}
            onChange={e => update('status', e.target.value)}
            style={inputStyle}
          >
            <option value="scheduled" style={{background:'#1e293b'}}>Scheduled</option>
            <option value="boarding" style={{background:'#1e293b'}}>Boarding</option>
            <option value="departed" style={{background:'#1e293b'}}>Departed</option>
            <option value="arrived" style={{background:'#1e293b'}}>Arrived</option>
            <option value="delayed" style={{background:'#1e293b'}}>Delayed</option>
            <option value="cancelled" style={{background:'#1e293b'}}>Cancelled</option>
          </select>
        </div>
      </div>

      {/* Departure */}
      <h3 style={sectionTitle}>Departure Details</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>City</label>
          <input value={form.departure.city} onChange={e => update('departure.city', e.target.value)} style={inputStyle} placeholder="New York" required />
        </div>
        <div>
          <label style={labelStyle}>Airport Code (IATA)</label>
          <input value={form.departure.code} onChange={e => update('departure.code', e.target.value.toUpperCase())} style={inputStyle} placeholder="JFK" maxLength={3} required />
        </div>
        <div>
          <label style={labelStyle}>Airport Name</label>
          <input value={form.departure.airport} onChange={e => update('departure.airport', e.target.value)} style={inputStyle} placeholder="JFK International" required />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Departure Date & Time</label>
          <input type="datetime-local" value={form.departure.time} onChange={e => update('departure.time', e.target.value)} style={{...inputStyle, colorScheme: 'dark'}} required />
        </div>
        <div>
          <label style={labelStyle}>Terminal</label>
          <input value={form.departure.terminal} onChange={e => update('departure.terminal', e.target.value)} style={inputStyle} placeholder="T1" />
        </div>
        <div>
          <label style={labelStyle}>Gate</label>
          <input value={form.departure.gate} onChange={e => update('departure.gate', e.target.value)} style={inputStyle} placeholder="A12" />
        </div>
      </div>

      {/* Arrival */}
      <h3 style={sectionTitle}>Arrival Details</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>City</label>
          <input value={form.arrival.city} onChange={e => update('arrival.city', e.target.value)} style={inputStyle} placeholder="London" required />
        </div>
        <div>
          <label style={labelStyle}>Airport Code (IATA)</label>
          <input value={form.arrival.code} onChange={e => update('arrival.code', e.target.value.toUpperCase())} style={inputStyle} placeholder="LHR" maxLength={3} required />
        </div>
        <div>
          <label style={labelStyle}>Airport Name</label>
          <input value={form.arrival.airport} onChange={e => update('arrival.airport', e.target.value)} style={inputStyle} placeholder="Heathrow" required />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Arrival Date & Time</label>
          <input type="datetime-local" value={form.arrival.time} onChange={e => update('arrival.time', e.target.value)} style={{...inputStyle, colorScheme: 'dark'}} required />
        </div>
        <div>
          <label style={labelStyle}>Terminal</label>
          <input value={form.arrival.terminal} onChange={e => update('arrival.terminal', e.target.value)} style={inputStyle} placeholder="T2" />
        </div>
        <div>
          <label style={labelStyle}>Gate</label>
          <input value={form.arrival.gate} onChange={e => update('arrival.gate', e.target.value)} style={inputStyle} placeholder="B23" />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={labelStyle}>Duration (minutes)</label>
          <input type="number" value={form.duration} onChange={e => update('duration', parseInt(e.target.value))} style={inputStyle} required min={30} />
        </div>
        <div>
          <label style={labelStyle}>Number of Stops</label>
          <input type="number" value={form.stops} onChange={e => update('stops', parseInt(e.target.value))} style={inputStyle} min={0} max={3} />
        </div>
      </div>

      {/* Pricing */}
      <h3 style={sectionTitle}>Pricing & Seats</h3>
      {['economy', 'business', 'firstClass'].map(cls => (
        <div key={cls} style={{
          marginBottom: '12px',
          padding: '12px',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '12px'
        }}>
          <p style={{ fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px', textTransform: 'capitalize' }}>
            {cls === 'firstClass' ? 'First Class' : cls}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <div>
              <label style={labelStyle}>Price ($)</label>
              <input type="number" value={form.pricing[cls].price} onChange={e => update(`pricing.${cls}.price`, parseInt(e.target.value))} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>Available</label>
              <input type="number" value={form.pricing[cls].seatsAvailable} onChange={e => update(`pricing.${cls}.seatsAvailable`, parseInt(e.target.value))} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>Total Seats</label>
              <input type="number" value={form.pricing[cls].totalSeats} onChange={e => update(`pricing.${cls}.totalSeats`, parseInt(e.target.value))} style={inputStyle} required />
            </div>
          </div>
        </div>
      ))}

      {/* Amenities */}
      <h3 style={sectionTitle}>Amenities</h3>
      <div>
        <label style={labelStyle}>Comma-separated list</label>
        <input
          value={form.amenities.join(', ')}
          onChange={e => update('amenities', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
          style={inputStyle}
          placeholder="WiFi, Entertainment, Meals"
        />
      </div>
    </form>
  );
};

export default FlightForm;
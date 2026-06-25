import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiUser, FiMail, FiPhone, FiShield, FiPackage, FiStar, FiCoffee } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const BookingModal = ({ flight, classType, onClose, onSuccess }) => {
  const { user, API } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [passengers, setPassengers] = useState([{
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    dateOfBirth: '',
    passport: ''
  }]);
  const [contactInfo, setContactInfo] = useState({
    email: user?.email || '',
    phone: user?.phone || ''
  });
  const [addOns, setAddOns] = useState({
    extraBaggage: false,
    travelInsurance: false,
    priorityBoarding: false,
    mealUpgrade: false
  });

  const classData = flight.pricing[classType];
  const basePrice = classData.price * passengers.length;
  const taxes = Math.round(basePrice * 0.12);
  let fees = 0;
  if (addOns.extraBaggage) fees += 50 * passengers.length;
  if (addOns.travelInsurance) fees += 35 * passengers.length;
  if (addOns.priorityBoarding) fees += 25 * passengers.length;
  if (addOns.mealUpgrade) fees += 20 * passengers.length;
  const total = basePrice + taxes + fees;

  const addPassenger = () => {
    if (passengers.length >= 9) return;
    setPassengers([...passengers, { firstName: '', lastName: '', email: '', dateOfBirth: '', passport: '' }]);
  };

  const removePassenger = (idx) => {
    if (passengers.length <= 1) return;
    setPassengers(passengers.filter((_, i) => i !== idx));
  };

  const updatePassenger = (idx, field, value) => {
    const updated = [...passengers];
    updated[idx][field] = value;
    setPassengers(updated);
  };

const handleBook = async () => {
  try {
    setLoading(true);

    // 1. Create Razorpay order (NO bookingId here)
    const orderRes = await API.post('/payments/create-order', {
      amount: total
    });

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: orderRes.data.amount,
      currency: 'INR',
      name: 'SkyBooker',
      description: 'Flight Booking',
      order_id: orderRes.data.id,

      prefill: {
        name: `${user?.firstName || ''} ${user?.lastName || ''}`,
        email: contactInfo.email,
        contact: contactInfo.phone,
      },

      theme: { color: '#6366f1' },

      handler: async function (response) {
        try {
          // 2. Verify payment
          const verify = await API.post('/payments/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });

          if (!verify.data.success) {
            toast.error('Payment verification failed');
            return;
          }

          // 3. Create booking AFTER payment success
          const bookingRes = await API.post('/bookings', {
            flightId: flight._id,
            passengers,
            class: classType,
            contactInfo,
            addOns,
            paymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature
          });

          toast.success('Payment Successful ✈️');
          onSuccess(bookingRes.data.booking);

        } catch (err) {
          console.error(err);
          toast.error('Payment verification failed');
        }
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();

  } catch (err) {
    console.error(err);
    toast.error('Payment failed');
  } finally {
    setLoading(false);
  }
};

  const addOnOptions = [
    { key: 'extraBaggage', icon: <FiPackage />, label: 'Extra Baggage (23kg)', price: 50, desc: 'Additional checked bag' },
    { key: 'travelInsurance', icon: <FiShield />, label: 'Travel Insurance', price: 35, desc: 'Full trip coverage' },
    { key: 'priorityBoarding', icon: <FiStar />, label: 'Priority Boarding', price: 25, desc: 'Board first' },
    { key: 'mealUpgrade', icon: <FiCoffee />, label: 'Meal Upgrade', price: 20, desc: 'Premium dining' }
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(10px)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          onClick={e => e.stopPropagation()}
          style={{
            background: '#0f172a',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '700px',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: 'var(--shadow-xl)'
          }}
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '24px 28px',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            position: 'sticky',
            top: 0,
            background: '#0f172a',
            zIndex: 10,
            borderRadius: '24px 24px 0 0'
          }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Book Your Flight</h2>
              <p style={{ color: '#64748b', fontSize: '13px' }}>
                {flight.departure.code} → {flight.arrival.code} • {flight.flightNumber}
              </p>
            </div>
            <button onClick={onClose} style={{
              width: 36, height: 36, borderRadius: '10px',
              background: 'rgba(255,255,255,0.05)', border: 'none',
              color: '#94a3b8', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer'
            }}>
              <FiX size={18} />
            </button>
          </div>

          {/* Steps */}
          <div style={{
            display: 'flex',
            gap: '8px',
            padding: '16px 28px',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
          }}>
            {['Passengers', 'Add-ons', 'Review'].map((s, i) => (
              <div
                key={i}
                onClick={() => setStep(i + 1)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '10px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: step === i + 1 ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: step === i + 1 ? '#818cf8' : '#64748b',
                  border: step > i + 1 ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent'
                }}
              >
                {s}
              </div>
            ))}
          </div>

          {/* Content */}
          <div style={{ padding: '24px 28px' }}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                    Contact Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                    <div>
                      <label className="input-label"><FiMail size={12} /> Email</label>
                      <input
                        type="email"
                        value={contactInfo.email}
                        onChange={e => setContactInfo(prev => ({ ...prev, email: e.target.value }))}
                        className="input-field"
                        placeholder="email@example.com"
                        required
                      />
                    </div>
                    <div>
                      <label className="input-label"><FiPhone size={12} /> Phone</label>
                      <input
                        type="tel"
                        value={contactInfo.phone}
                        onChange={e => setContactInfo(prev => ({ ...prev, phone: e.target.value }))}
                        className="input-field"
                        placeholder="+1 234 567 890"
                        required
                      />
                    </div>
                  </div>

                  {passengers.map((p, idx) => (
                    <div key={idx} style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      borderRadius: '16px',
                      padding: '20px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '12px'
                      }}>
                        <p style={{ fontSize: '14px', fontWeight: 600 }}>
                          <FiUser style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                          Passenger {idx + 1}
                        </p>
                        {passengers.length > 1 && (
                          <button onClick={() => removePassenger(idx)} style={{
                            color: '#ef4444', background: 'none', border: 'none',
                            fontSize: '12px', cursor: 'pointer', fontWeight: 600
                          }}>
                            Remove
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input
                          value={p.firstName}
                          onChange={e => updatePassenger(idx, 'firstName', e.target.value)}
                          className="input-field"
                          placeholder="First Name"
                          required
                          style={{ fontSize: '14px', padding: '12px 14px' }}
                        />
                        <input
                          value={p.lastName}
                          onChange={e => updatePassenger(idx, 'lastName', e.target.value)}
                          className="input-field"
                          placeholder="Last Name"
                          required
                          style={{ fontSize: '14px', padding: '12px 14px' }}
                        />
                        <input
                          type="date"
                          value={p.dateOfBirth}
                          onChange={e => updatePassenger(idx, 'dateOfBirth', e.target.value)}
                          className="input-field"
                          style={{ fontSize: '14px', padding: '12px 14px', colorScheme: 'dark' }}
                        />
                        <input
                          value={p.passport}
                          onChange={e => updatePassenger(idx, 'passport', e.target.value)}
                          className="input-field"
                          placeholder="Passport Number"
                          style={{ fontSize: '14px', padding: '12px 14px' }}
                        />
                      </div>
                    </div>
                  ))}

                  {passengers.length < 9 && (
                    <button onClick={addPassenger} style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '12px',
                      border: '2px dashed rgba(99,102,241,0.3)',
                      background: 'transparent',
                      color: '#6366f1',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: '16px'
                    }}>
                      + Add Passenger
                    </button>
                  )}
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                    Enhance Your Journey
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {addOnOptions.map(opt => (
                      <motion.div
                        key={opt.key}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => setAddOns(prev => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '18px 20px',
                          borderRadius: '14px',
                          border: addOns[opt.key]
                            ? '2px solid rgba(99,102,241,0.5)'
                            : '2px solid rgba(255,255,255,0.05)',
                          background: addOns[opt.key]
                            ? 'rgba(99,102,241,0.08)'
                            : 'rgba(255,255,255,0.02)',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <div style={{
                            width: 40, height: 40, borderRadius: '12px',
                            background: addOns[opt.key] ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: addOns[opt.key] ? '#818cf8' : '#64748b',
                            fontSize: '18px'
                          }}>
                            {opt.icon}
                          </div>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '14px' }}>{opt.label}</p>
                            <p style={{ color: '#64748b', fontSize: '12px' }}>{opt.desc}</p>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontWeight: 700, fontSize: '15px', color: '#10b981' }}>
                            +${opt.price}
                          </p>
                          <p style={{ color: '#64748b', fontSize: '11px' }}>per person</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>
                    Review & Confirm
                  </h3>

                  {/* Flight Summary */}
                  <div style={{
                    background: 'rgba(99,102,241,0.05)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: '16px',
                    padding: '20px',
                    marginBottom: '16px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '18px' }}>
                          {flight.departure.code} → {flight.arrival.code}
                        </p>
                        <p style={{ color: '#64748b', fontSize: '13px' }}>
                          {flight.airline.name} • {flight.flightNumber}
                        </p>
                      </div>
                      <div style={{
                        padding: '6px 14px',
                        borderRadius: '8px',
                        background: 'rgba(99,102,241,0.15)',
                        color: '#818cf8',
                        fontSize: '12px',
                        fontWeight: 600,
                        textTransform: 'capitalize'
                      }}>
                        {classType === 'firstClass' ? 'First Class' : classType}
                      </div>
                    </div>
                  </div>

                  {/* Passengers Summary */}
                  <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '14px',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8', marginBottom: '8px' }}>
                      PASSENGERS ({passengers.length})
                    </p>
                    {passengers.map((p, i) => (
                      <p key={i} style={{ fontSize: '14px', padding: '4px 0' }}>
                        {p.firstName} {p.lastName}
                      </p>
                    ))}
                  </div>

                  {/* Price Breakdown */}
                  <div style={{
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '14px',
                    padding: '16px'
                  }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8', marginBottom: '12px' }}>
                      PRICE BREAKDOWN
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#94a3b8' }}>
                          Base fare ({passengers.length} × ${classData.price})
                        </span>
                        <span>${basePrice}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#94a3b8' }}>Taxes & Fees</span>
                        <span>${taxes}</span>
                      </div>
                      {fees > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                          <span style={{ color: '#94a3b8' }}>Add-ons</span>
                          <span>${fees}</span>
                        </div>
                      )}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '18px',
                        fontWeight: 700,
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255,255,255,0.05)',
                        color: '#10b981'
                      }}>
                        <span>Total</span>
                        <span>${total}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 28px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            position: 'sticky',
            bottom: 0,
            background: '#0f172a',
            borderRadius: '0 0 24px 24px'
          }}>
            <div>
              <p style={{ fontSize: '12px', color: '#64748b' }}>Total Price</p>
              <p style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk', color: '#10b981' }}>
                ${total}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="btn-secondary"
                  style={{ padding: '12px 24px' }}
                >
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  className="btn-primary"
                  style={{ padding: '12px 28px' }}
                >
                  Continue
                </button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBook}
                  disabled={loading}
                  className="btn-primary"
                  style={{
                    padding: '12px 32px',
                    opacity: loading ? 0.7 : 1,
                    background: 'linear-gradient(135deg, #10b981, #059669)'
                  }}
                >
                  {loading ? 'Processing...' : 'Confirm & Pay'}
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BookingModal;
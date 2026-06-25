const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema({
  flightNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  airline: {
    name: { type: String, required: true },
    code: { type: String, required: true },
    logo: { type: String, default: '' }
  },
  departure: {
    city: { type: String, required: true },
    airport: { type: String, required: true },
    code: { type: String, required: true, uppercase: true },
    time: { type: Date, required: true },
    terminal: { type: String },
    gate: { type: String }
  },
  arrival: {
    city: { type: String, required: true },
    airport: { type: String, required: true },
    code: { type: String, required: true, uppercase: true },
    time: { type: Date, required: true },
    terminal: { type: String },
    gate: { type: String }
  },
  duration: {
    type: Number, // in minutes
    required: true
  },
  stops: {
    type: Number,
    default: 0
  },
  stopDetails: [{
    city: String,
    airport: String,
    code: String,
    duration: Number // layover in minutes
  }],
  aircraft: {
    type: String,
    default: 'Boeing 737'
  },
  pricing: {
    economy: {
      price: { type: Number, required: true },
      seatsAvailable: { type: Number, required: true },
      totalSeats: { type: Number, required: true }
    },
    business: {
      price: { type: Number, required: true },
      seatsAvailable: { type: Number, required: true },
      totalSeats: { type: Number, required: true }
    },
    firstClass: {
      price: { type: Number, required: true },
      seatsAvailable: { type: Number, required: true },
      totalSeats: { type: Number, required: true }
    }
  },
  amenities: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['scheduled', 'boarding', 'departed', 'arrived', 'cancelled', 'delayed'],
    default: 'scheduled'
  },
  recurring: {
    type: Boolean,
    default: true
  },
  daysOfOperation: [{
    type: String,
    enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

flightSchema.index({ 'departure.code': 1, 'arrival.code': 1, 'departure.time': 1 });
flightSchema.index({ flightNumber: 1 });
flightSchema.index({ 'pricing.economy.price': 1 });

module.exports = mongoose.model('Flight', flightSchema);
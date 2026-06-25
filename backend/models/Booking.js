const mongoose = require("mongoose");

const passengerSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  dateOfBirth: { type: Date },
  passport: { type: String },
  seatNumber: { type: String },
  meal: { type: String, default: "standard" },
});

const bookingSchema = new mongoose.Schema({
  bookingReference: {
    type: String,
    unique: true,
    uppercase: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  flight: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Flight",
    required: true,
  },
  passengers: [passengerSchema],
  class: {
    type: String,
    enum: ["economy", "business", "firstClass"],
    required: true,
  },
  totalPassengers: {
    type: Number,
    required: true,
    min: 1,
    max: 9,
  },
  pricing: {
    basePrice: { type: Number, required: true },
    taxes: { type: Number, required: true },
    fees: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },
  },
  contactInfo: {
    email: { type: String, required: true },
    phone: { type: String, required: true },
  },
  addOns: {
    extraBaggage: { type: Boolean, default: false },
    travelInsurance: { type: Boolean, default: false },
    priorityBoarding: { type: Boolean, default: false },
    mealUpgrade: { type: Boolean, default: false },
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "completed", "refunded"],
    default: "pending",
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "refunded", "failed"],
    default: "pending",
  },
  paymentMethod: {
    type: String,
    default: "razorpay",
  },
  paymentId: {
    type: String,
  },

  razorpayOrderId: {
    type: String,
  },

  razorpaySignature: {
    type: String,
  },
  bookedAt: {
    type: Date,
    default: Date.now,
  },
  cancelledAt: {
    type: Date,
  },
});

bookingSchema.pre("save", function (next) {
  if (!this.bookingReference) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let ref = "SKY";
    for (let i = 0; i < 6; i++) {
      ref += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.bookingReference = ref;
  }
  next();
});

bookingSchema.index({ user: 1, bookedAt: -1 });
bookingSchema.index({ bookingReference: 1 });

module.exports = mongoose.model("Booking", bookingSchema);

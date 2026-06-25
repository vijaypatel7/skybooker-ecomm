const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Booking = require("../models/Booking");
const Flight = require("../models/Flight");
const auth = require("../middleware/auth");

// Create booking
router.post(
  "/",
  auth,
  [
    body("flightId").notEmpty().withMessage("Flight ID is required"),
    body("passengers")
      .isArray({ min: 1 })
      .withMessage("At least one passenger is required"),
    body("class")
      .isIn(["economy", "business", "firstClass"])
      .withMessage("Invalid class"),
    body("contactInfo.email")
      .isEmail()
      .withMessage("Valid contact email is required"),
    body("contactInfo.phone")
      .notEmpty()
      .withMessage("Contact phone is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        flightId,
        passengers,
        class: travelClass,
        contactInfo,
        addOns,
        paymentId,
        razorpayOrderId,
        razorpaySignature,
      } = req.body;

      const flight = await Flight.findById(flightId);
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }

      const classData = flight.pricing[travelClass];
      if (!classData || classData.seatsAvailable < passengers.length) {
        return res.status(400).json({ message: "Not enough seats available" });
      }

      // Calculate pricing
      const basePrice = classData.price * passengers.length;
      const taxes = Math.round(basePrice * 0.12);
      let fees = 0;

      if (addOns?.extraBaggage) fees += 50 * passengers.length;
      if (addOns?.travelInsurance) fees += 35 * passengers.length;
      if (addOns?.priorityBoarding) fees += 25 * passengers.length;
      if (addOns?.mealUpgrade) fees += 20 * passengers.length;

      const totalPrice = basePrice + taxes + fees;

      // Assign seats
      const assignedPassengers = passengers.map((p, idx) => ({
        ...p,
        seatNumber: `${Math.floor(Math.random() * 30) + 1}${String.fromCharCode(65 + idx)}`,
      }));

      const booking = new Booking({
        user: req.user._id,
        flight: flightId,
        passengers: assignedPassengers,
        class: travelClass,
        totalPassengers: passengers.length,
        pricing: { basePrice, taxes, fees, totalPrice },
        contactInfo,
        addOns: addOns || {},
        paymentStatus: "pending",
  status: "pending",
      });

      await booking.save();

      // Update available seats
      flight.pricing[travelClass].seatsAvailable -= passengers.length;
      await flight.save();

      const populatedBooking = await Booking.findById(booking._id).populate(
        "flight",
      );

      res.status(201).json({ booking: populatedBooking });
    } catch (error) {
      console.error("Booking error:", error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

// Get user bookings
router.get("/my-bookings", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("flight")
      .sort({ bookedAt: -1 });

    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get booking by ID
router.get("/:id", auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("flight");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get booking by reference
router.get("/reference/:ref", auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      bookingReference: req.params.ref.toUpperCase(),
      user: req.user._id,
    }).populate("flight");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Cancel booking
router.put("/:id/cancel", auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    booking.cancelledAt = new Date();
    await booking.save();

    // Restore seats
    const flight = await Flight.findById(booking.flight);
    if (flight) {
      flight.pricing[booking.class].seatsAvailable += booking.totalPassengers;
      await flight.save();
    }

    const updatedBooking = await Booking.findById(booking._id).populate(
      "flight",
    );
    res.json({
      booking: updatedBooking,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const Booking = require('../models/Booking');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { adminAuth, superAdminAuth } = require('../middleware/admin');

// Apply auth + admin middleware to all routes
router.use(auth);
router.use(adminAuth);

// ============ DASHBOARD STATS ============
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalFlights,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      revenueAgg,
      todayBookings,
      activeFlights
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Flight.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$pricing.totalPrice' } } }
      ]),
      Booking.countDocuments({
        bookedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }),
      Flight.countDocuments({ status: { $in: ['scheduled', 'boarding'] } })
    ]);

    // Last 7 days bookings
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = await Booking.countDocuments({
        bookedAt: { $gte: date, $lt: nextDate }
      });
      
      const revenue = await Booking.aggregate([
        {
          $match: {
            bookedAt: { $gte: date, $lt: nextDate },
            status: { $ne: 'cancelled' }
          }
        },
        { $group: { _id: null, total: { $sum: '$pricing.totalPrice' } } }
      ]);

      last7Days.push({
        date: date.toISOString().split('T')[0],
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        bookings: count,
        revenue: revenue[0]?.total || 0
      });
    }

    // Top destinations
    const topDestinations = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $lookup: { from: 'flights', localField: 'flight', foreignField: '_id', as: 'flightData' } },
      { $unwind: '$flightData' },
      {
        $group: {
          _id: '$flightData.arrival.code',
          city: { $first: '$flightData.arrival.city' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Top airlines
    const topAirlines = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $lookup: { from: 'flights', localField: 'flight', foreignField: '_id', as: 'flightData' } },
      { $unwind: '$flightData' },
      {
        $group: {
          _id: '$flightData.airline.name',
          count: { $sum: 1 },
          revenue: { $sum: '$pricing.totalPrice' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Class distribution
    const classDistribution = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: '$class', count: { $sum: 1 } } }
    ]);

    res.json({
      stats: {
        totalUsers,
        totalFlights,
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        totalRevenue: revenueAgg[0]?.total || 0,
        todayBookings,
        activeFlights
      },
      charts: {
        last7Days,
        topDestinations,
        topAirlines,
        classDistribution
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ FLIGHT MANAGEMENT ============

// Get all flights with pagination & search
router.get('/flights', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const status = req.query.status || '';

    let query = {};
    if (search) {
      query.$or = [
        { flightNumber: { $regex: search, $options: 'i' } },
        { 'airline.name': { $regex: search, $options: 'i' } },
        { 'departure.code': { $regex: search, $options: 'i' } },
        { 'arrival.code': { $regex: search, $options: 'i' } },
        { 'departure.city': { $regex: search, $options: 'i' } },
        { 'arrival.city': { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.status = status;

    const flights = await Flight.find(query)
      .sort({ 'departure.time': -1 })
      .skip(skip)
      .limit(limit);

    const total = await Flight.countDocuments(query);

    res.json({
      flights,
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create flight
router.post('/flights', async (req, res) => {
  try {
    const flight = new Flight(req.body);
    await flight.save();
    res.status(201).json({ flight, message: 'Flight created successfully' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Flight number already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

// Update flight
router.put('/flights/:id', async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json({ flight, message: 'Flight updated successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete flight
router.delete('/flights/:id', async (req, res) => {
  try {
    const bookings = await Booking.countDocuments({
      flight: req.params.id,
      status: 'confirmed'
    });

    if (bookings > 0) {
      return res.status(400).json({
        message: `Cannot delete flight with ${bookings} active bookings. Cancel them first.`
      });
    }

    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json({ message: 'Flight deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update flight status (quick action)
router.patch('/flights/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const flight = await Flight.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json({ flight, message: `Flight status updated to ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ BOOKING MANAGEMENT ============

// Get all bookings
router.get('/bookings', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const status = req.query.status || '';

    let query = {};
    if (status) query.status = status;

    let bookings;
    let total;

    if (search) {
      // Get matching users first
      const users = await User.find({
        $or: [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      const userIds = users.map(u => u._id);

      query.$or = [
        { bookingReference: { $regex: search.toUpperCase(), $options: 'i' } },
        { user: { $in: userIds } }
      ];
    }

    bookings = await Booking.find(query)
      .populate('user', 'firstName lastName email')
      .populate('flight')
      .sort({ bookedAt: -1 })
      .skip(skip)
      .limit(limit);

    total = await Booking.countDocuments(query);

    res.json({
      bookings,
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Booking fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const oldStatus = booking.status;
    booking.status = status;

    if (status === 'cancelled' && oldStatus !== 'cancelled') {
      booking.cancelledAt = new Date();
      booking.paymentStatus = 'refunded';

      // Restore seats
      const flight = await Flight.findById(booking.flight);
      if (flight) {
        flight.pricing[booking.class].seatsAvailable += booking.totalPassengers;
        await flight.save();
      }
    }

    await booking.save();
    const updated = await Booking.findById(booking._id)
      .populate('user', 'firstName lastName email')
      .populate('flight');

    res.json({ booking: updated, message: 'Booking status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete booking
router.delete('/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Restore seats if booking was active
    if (booking.status !== 'cancelled') {
      const flight = await Flight.findById(booking.flight);
      if (flight) {
        flight.pricing[booking.class].seatsAvailable += booking.totalPassengers;
        await flight.save();
      }
    }

    await booking.deleteOne();
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ USER MANAGEMENT ============

// Get all users
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';
    const status = req.query.status || '';

    let query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Add booking count for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const bookingsCount = await Booking.countDocuments({ user: user._id });
        const totalSpent = await Booking.aggregate([
          { $match: { user: user._id, status: { $ne: 'cancelled' } } },
          { $group: { _id: null, total: { $sum: '$pricing.totalPrice' } } }
        ]);
        return {
          ...user.toObject(),
          bookingsCount,
          totalSpent: totalSpent[0]?.total || 0
        };
      })
    );

    const total = await User.countDocuments(query);

    res.json({
      users: usersWithStats,
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user (status, role)
router.patch('/users/:id', async (req, res) => {
  try {
    const { status, role } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (role && req.user.role === 'super_admin') updates.role = role;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user, message: 'User updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user (super admin only)
router.delete('/users/:id', superAdminAuth, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all user's bookings
    await Booking.deleteMany({ user: req.params.id });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user details
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const bookings = await Booking.find({ user: req.params.id })
      .populate('flight')
      .sort({ bookedAt: -1 })
      .limit(10);

    res.json({ user, bookings });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
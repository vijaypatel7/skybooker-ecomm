const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');

// Search flights
router.get('/search', async (req, res) => {
  try {
    const { from, to, date, passengers, classType, sort, minPrice, maxPrice, stops, airline } = req.query;

    let query = {};

    if (from) {
      query['departure.code'] = from.toUpperCase();
    }
    if (to) {
      query['arrival.code'] = to.toUpperCase();
    }
    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query['departure.time'] = { $gte: searchDate, $lt: nextDay };
    }
    if (stops !== undefined && stops !== '') {
      query.stops = parseInt(stops);
    }
    if (airline) {
      query['airline.name'] = { $regex: airline, $options: 'i' };
    }

    const priceField = `pricing.${classType || 'economy'}.price`;
    if (minPrice || maxPrice) {
      query[priceField] = {};
      if (minPrice) query[priceField].$gte = parseInt(minPrice);
      if (maxPrice) query[priceField].$lte = parseInt(maxPrice);
    }

    // Check seat availability
    const seatsField = `pricing.${classType || 'economy'}.seatsAvailable`;
    query[seatsField] = { $gte: parseInt(passengers) || 1 };

    query.status = { $in: ['scheduled', 'boarding'] };

    let sortOption = {};
    switch (sort) {
      case 'price_low':
        sortOption[priceField] = 1;
        break;
      case 'price_high':
        sortOption[priceField] = -1;
        break;
      case 'duration':
        sortOption.duration = 1;
        break;
      case 'departure':
        sortOption['departure.time'] = 1;
        break;
      default:
        sortOption[priceField] = 1;
    }

    const flights = await Flight.find(query).sort(sortOption).limit(50);

    res.json({
      count: flights.length,
      flights
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all flights (with pagination)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const flights = await Flight.find({ status: { $in: ['scheduled', 'boarding'] } })
      .sort({ 'departure.time': 1 })
      .skip(skip)
      .limit(limit);

    const total = await Flight.countDocuments({ status: { $in: ['scheduled', 'boarding'] } });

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

// Get flight by ID
router.get('/:id', async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json({ flight });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unique airports
router.get('/data/airports', async (req, res) => {
  try {
    const departures = await Flight.distinct('departure.code');
    const arrivals = await Flight.distinct('arrival.code');
    const allCodes = [...new Set([...departures, ...arrivals])];
    
    const airports = await Flight.aggregate([
      {
        $group: {
          _id: '$departure.code',
          city: { $first: '$departure.city' },
          airport: { $first: '$departure.airport' },
          code: { $first: '$departure.code' }
        }
      }
    ]);

    const arrivalAirports = await Flight.aggregate([
      {
        $group: {
          _id: '$arrival.code',
          city: { $first: '$arrival.city' },
          airport: { $first: '$arrival.airport' },
          code: { $first: '$arrival.code' }
        }
      }
    ]);

    const allAirports = [...airports, ...arrivalAirports];
    const uniqueAirports = Array.from(new Map(allAirports.map(a => [a.code, a])).values());

    res.json({ airports: uniqueAirports });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get popular routes
router.get('/data/popular', async (req, res) => {
  try {
    const flights = await Flight.find({ status: 'scheduled' })
      .sort({ 'pricing.economy.price': 1 })
      .limit(6);
    res.json({ flights });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
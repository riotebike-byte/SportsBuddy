const express = require('express');
const router = express.Router();
const Venue = require('../models/Venue');
const authMiddleware = require('../middleware/auth');

// GET /api/venues - Get venues with filters
router.get('/', async (req, res) => {
  try {
    const {
      sport,
      district,
      lat,
      lng,
      maxDistance = 10,
      minRating,
      sortBy = 'rating',
      page = 1,
      limit = 20
    } = req.query;

    let query = {
      status: 'active',
      isActive: true
    };

    // Apply filters
    if (sport) {
      query.sports = sport;
    }

    if (district) {
      query['location.district'] = district;
    }

    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    let venues;

    // Location-based search
    if (lat && lng) {
      venues = await Venue.findNearby(
        parseFloat(lat),
        parseFloat(lng),
        parseFloat(maxDistance),
        sport
      );
    } else {
      venues = await Venue.find(query);
    }

    // Sort results
    const sortOptions = {
      rating: { 'rating.average': -1, featured: -1 },
      distance: lat && lng ? {} : { createdAt: -1 },
      price: { 'pricing.basePrice': 1 },
      newest: { createdAt: -1 }
    };

    if (sortBy !== 'distance' || !lat || !lng) {
      venues = venues.sort((a, b) => {
        const sort = sortOptions[sortBy] || sortOptions.rating;
        const keys = Object.keys(sort);
        for (const key of keys) {
          const aVal = key.split('.').reduce((obj, k) => obj?.[k], a);
          const bVal = key.split('.').reduce((obj, k) => obj?.[k], b);
          const direction = sort[key];
          if (aVal !== bVal) {
            return direction === 1 ? aVal - bVal : bVal - aVal;
          }
        }
        return 0;
      });
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedVenues = venues.slice(skip, skip + parseInt(limit));

    // Add distance calculation if coordinates provided
    if (lat && lng) {
      paginatedVenues.forEach(venue => {
        venue.distance = venue.calculateDistance(parseFloat(lat), parseFloat(lng));
      });
    }

    res.json({
      success: true,
      data: paginatedVenues,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(venues.length / parseInt(limit)),
        totalVenues: venues.length,
        hasNext: skip + parseInt(limit) < venues.length,
        hasPrev: parseInt(page) > 1
      },
      filters: {
        availableSports: ['padel', 'kitesurf', 'wavesurf', 'cycling', 'basketball'],
        availableDistricts: [
          'Beyoğlu', 'Şişli', 'Beşiktaş', 'Kadıköy', 'Üsküdar', 'Fatih',
          'Bakırköy', 'Ataşehir', 'Maltepe', 'Kartal', 'Sarıyer'
        ]
      }
    });
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching venues',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/venues/:id - Get single venue details
router.get('/:id', async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id)
      .populate('owner', 'name email profile');

    if (!venue || venue.status !== 'active' || !venue.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    // Calculate distance if user location provided
    const { lat, lng } = req.query;
    if (lat && lng) {
      venue.distance = venue.calculateDistance(parseFloat(lat), parseFloat(lng));
    }

    res.json({
      success: true,
      data: venue
    });
  } catch (error) {
    console.error('Error fetching venue:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching venue details'
    });
  }
});

// POST /api/venues - Create new venue (requires authentication)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const venueData = {
      ...req.body,
      owner: req.user.userId
    };

    const venue = new Venue(venueData);
    await venue.save();

    res.status(201).json({
      success: true,
      message: 'Venue created successfully',
      data: venue
    });
  } catch (error) {
    console.error('Error creating venue:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.keys(error.errors).reduce((acc, key) => {
          acc[key] = error.errors[key].message;
          return acc;
        }, {})
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating venue'
    });
  }
});

// PUT /api/venues/:id - Update venue (requires authentication and ownership)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    // Check ownership
    if (venue.owner.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this venue'
      });
    }

    const updatedVenue = await Venue.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Venue updated successfully',
      data: updatedVenue
    });
  } catch (error) {
    console.error('Error updating venue:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.keys(error.errors).reduce((acc, key) => {
          acc[key] = error.errors[key].message;
          return acc;
        }, {})
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating venue'
    });
  }
});

// DELETE /api/venues/:id - Delete venue (requires authentication and ownership)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    // Check ownership
    if (venue.owner.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this venue'
      });
    }

    // Soft delete by setting status to inactive
    venue.isActive = false;
    venue.status = 'inactive';
    await venue.save();

    res.json({
      success: true,
      message: 'Venue deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting venue:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting venue'
    });
  }
});

// GET /api/venues/:id/availability - Check venue availability
router.get('/:id/availability', async (req, res) => {
  try {
    const { date, facilityId } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date parameter is required'
      });
    }

    const venue = await Venue.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    const Booking = require('../models/Booking');

    // Get existing bookings for the date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    let bookingQuery = {
      venue: req.params.id,
      'dateTime.start': {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $in: ['confirmed', 'pending'] }
    };

    if (facilityId) {
      bookingQuery.facility = facilityId;
    }

    const existingBookings = await Booking.find(bookingQuery);

    // Generate availability slots (30-minute intervals)
    const dayOfWeek = startOfDay.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const operatingHours = venue.operatingHours.find(oh => oh.day === dayOfWeek);

    if (!operatingHours || operatingHours.isClosed) {
      return res.json({
        success: true,
        data: {
          date: date,
          isOpen: false,
          availableSlots: [],
          message: 'Venue is closed on this day'
        }
      });
    }

    // Generate time slots
    const availableSlots = [];
    const [openHour, openMinute] = operatingHours.open.split(':').map(Number);
    const [closeHour, closeMinute] = operatingHours.close.split(':').map(Number);

    for (let hour = openHour; hour < closeHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === closeHour && minute >= closeMinute) break;

        const slotStart = new Date(startOfDay);
        slotStart.setHours(hour, minute, 0, 0);

        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + 30);

        // Check if slot is available
        const isBooked = existingBookings.some(booking => {
          return slotStart >= booking.dateTime.start && slotStart < booking.dateTime.end;
        });

        if (!isBooked) {
          const slotDateTime = new Date(slotStart);
          const price = venue.getCurrentPrice(facilityId, slotDateTime);

          availableSlots.push({
            startTime: slotStart.toTimeString().substring(0, 5),
            endTime: slotEnd.toTimeString().substring(0, 5),
            dateTime: slotStart,
            price: price || venue.pricing.basePrice,
            available: true
          });
        }
      }
    }

    res.json({
      success: true,
      data: {
        date: date,
        isOpen: true,
        operatingHours: {
          open: operatingHours.open,
          close: operatingHours.close
        },
        availableSlots,
        facilities: venue.facilities.map(f => ({
          id: f._id,
          name: f.name,
          capacity: f.capacity,
          pricePerHour: f.pricePerHour
        }))
      }
    });
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking availability'
    });
  }
});

// POST /api/venues/:id/review - Add venue review (requires authentication)
router.post('/:id/review', authMiddleware, async (req, res) => {
  try {
    const { rating, review, categories } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Valid rating (1-5) is required'
      });
    }

    const venue = await Venue.findById(req.params.id);
    if (!venue) {
      return res.status(404).json({
        success: false,
        message: 'Venue not found'
      });
    }

    // Update venue rating
    await venue.updateRating(rating);

    res.json({
      success: true,
      message: 'Review submitted successfully',
      data: {
        newAverageRating: venue.rating.average,
        totalReviews: venue.rating.count
      }
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting review'
    });
  }
});

// GET /api/venues/districts/:district - Get venues by district
router.get('/districts/:district', async (req, res) => {
  try {
    const { district } = req.params;
    const { sport } = req.query;

    const venues = await Venue.findByDistrict(district, sport);

    res.json({
      success: true,
      data: venues,
      count: venues.length
    });
  } catch (error) {
    console.error('Error fetching venues by district:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching venues'
    });
  }
});

module.exports = router;
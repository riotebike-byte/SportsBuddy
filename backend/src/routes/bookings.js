const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Venue = require('../models/Venue');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// GET /api/bookings - Get user's bookings
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, upcoming, sport } = req.query;

    let query = {
      'participants.user': req.user.userId
    };

    if (status) {
      query.status = status;
    }

    if (upcoming === 'true') {
      query['dateTime.start'] = { $gt: new Date() };
    }

    if (sport) {
      query.sport = sport;
    }

    const bookings = await Booking.find(query)
      .populate('venue', 'name location contact images rating')
      .populate('participants.user', 'name profile.avatar email')
      .sort({ 'dateTime.start': upcoming === 'true' ? 1 : -1 });

    res.json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
});

// GET /api/bookings/open-games - Find open games to join
router.get('/open-games', async (req, res) => {
  try {
    const {
      sport,
      district,
      skillLevel,
      date,
      lat,
      lng,
      maxDistance = 10,
      page = 1,
      limit = 20
    } = req.query;

    let query = {
      openSlots: { $gt: 0 },
      status: 'confirmed',
      'dateTime.start': { $gt: new Date() },
      isPrivate: false
    };

    if (sport) {
      query.sport = sport;
    }

    if (skillLevel) {
      query['gameDetails.skillLevel'] = skillLevel;
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query['dateTime.start'] = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    let bookings = await Booking.find(query)
      .populate({
        path: 'venue',
        select: 'name location rating images contact',
        match: district ? { 'location.district': district } : {}
      })
      .populate({
        path: 'participants.user',
        select: 'name profile.avatar profile.skillLevels'
      })
      .sort({ 'dateTime.start': 1 });

    // Filter out bookings where venue didn't match district filter
    if (district) {
      bookings = bookings.filter(booking => booking.venue);
    }

    // Add distance calculation if coordinates provided
    if (lat && lng) {
      bookings = bookings
        .map(booking => {
          if (booking.venue && booking.venue.location && booking.venue.location.coordinates) {
            const distance = booking.venue.calculateDistance(parseFloat(lat), parseFloat(lng));
            booking.venue.distance = distance;
            return { booking, distance };
          }
          return { booking, distance: Infinity };
        })
        .filter(({ distance }) => distance <= parseFloat(maxDistance))
        .sort((a, b) => a.distance - b.distance)
        .map(({ booking }) => booking);
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedBookings = bookings.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: paginatedBookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(bookings.length / parseInt(limit)),
        totalBookings: bookings.length,
        hasNext: skip + parseInt(limit) < bookings.length,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Error fetching open games:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching open games'
    });
  }
});

// POST /api/bookings - Create new booking
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      venueId,
      facilityId,
      sport,
      dateTime,
      duration,
      capacity,
      skillLevel,
      gameType,
      description
    } = req.body;

    // Validate venue and facility
    const venue = await Venue.findById(venueId);
    if (!venue || venue.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Venue not found or inactive'
      });
    }

    const facility = venue.facilities.id(facilityId);
    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Facility not found'
      });
    }

    // Check if sport is supported
    if (!venue.sports.includes(sport)) {
      return res.status(400).json({
        success: false,
        message: 'This sport is not available at this venue'
      });
    }

    // Validate booking time
    const bookingStart = new Date(dateTime.start);
    const bookingEnd = new Date(dateTime.end);

    if (bookingStart <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book in the past'
      });
    }

    // Check for conflicts
    const conflictingBooking = await Booking.findOne({
      venue: venueId,
      facility: facilityId,
      status: { $in: ['confirmed', 'pending'] },
      $or: [
        {
          'dateTime.start': { $lt: bookingEnd },
          'dateTime.end': { $gt: bookingStart }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message: 'Time slot is already booked'
      });
    }

    // Calculate pricing
    const basePrice = facility.pricePerHour * (duration / 60);
    const currentPrice = venue.getCurrentPrice(facilityId, bookingStart);
    const totalCost = (currentPrice || basePrice);

    // Create booking
    const booking = new Booking({
      venue: venueId,
      facility: facilityId,
      facilityName: facility.name,
      sport,
      dateTime: {
        start: bookingStart,
        end: bookingEnd,
        duration
      },
      participants: [{
        user: req.user.userId,
        role: 'organizer',
        shareOfCost: totalCost / capacity,
        paymentStatus: 'pending'
      }],
      capacity,
      openSlots: capacity - 1,
      gameDetails: {
        skillLevel,
        gameType,
        description
      },
      pricing: {
        totalCost,
        basePrice,
        peakHourMultiplier: currentPrice ? currentPrice / basePrice : 1
      },
      costSharing: {
        isEnabled: true,
        strategy: 'equal_split'
      },
      status: 'confirmed'
    });

    await booking.save();

    // Populate the response
    await booking.populate([
      { path: 'venue', select: 'name location contact images' },
      { path: 'participants.user', select: 'name profile.avatar email' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);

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
      message: 'Server error while creating booking'
    });
  }
});

// GET /api/bookings/:id - Get booking details
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('venue', 'name location contact images rating')
      .populate('participants.user', 'name profile.avatar email profile.skillLevels');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching booking'
    });
  }
});

// POST /api/bookings/:id/join - Join an open booking
router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (!booking.canJoin) {
      return res.status(400).json({
        success: false,
        message: 'Cannot join this booking'
      });
    }

    // Check if user already participating
    const isAlreadyParticipating = booking.participants.some(p =>
      p.user.toString() === req.user.userId
    );

    if (isAlreadyParticipating) {
      return res.status(400).json({
        success: false,
        message: 'Already participating in this booking'
      });
    }

    await booking.addParticipant(req.user.userId);

    // Populate the updated booking
    await booking.populate([
      { path: 'venue', select: 'name location contact' },
      { path: 'participants.user', select: 'name profile.avatar email' }
    ]);

    res.json({
      success: true,
      message: 'Successfully joined the booking',
      data: booking
    });
  } catch (error) {
    console.error('Error joining booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while joining booking'
    });
  }
});

// POST /api/bookings/:id/leave - Leave a booking
router.post('/:id/leave', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const participant = booking.participants.find(p =>
      p.user.toString() === req.user.userId
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: 'Not participating in this booking'
      });
    }

    // Organizer cannot leave
    if (participant.role === 'organizer') {
      return res.status(400).json({
        success: false,
        message: 'Organizer cannot leave the booking. Cancel the booking instead.'
      });
    }

    await booking.removeParticipant(req.user.userId);

    res.json({
      success: true,
      message: 'Successfully left the booking',
      data: booking
    });
  } catch (error) {
    console.error('Error leaving booking:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while leaving booking'
    });
  }
});

// POST /api/bookings/:id/cancel - Cancel booking
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the organizer
    const organizer = booking.participants.find(p => p.role === 'organizer');
    if (!organizer || organizer.user.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer can cancel the booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking at this time'
      });
    }

    // Calculate refund
    const refundAmount = booking.calculateRefund();

    booking.status = 'cancelled_by_user';
    booking.cancellation = {
      cancelledBy: req.user.userId,
      reason: reason || 'personal',
      cancelledAt: new Date(),
      refundAmount,
      refundStatus: refundAmount > 0 ? 'pending' : 'not_applicable'
    };

    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: {
        bookingId: booking._id,
        refundAmount,
        refundStatus: booking.cancellation.refundStatus
      }
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling booking'
    });
  }
});

// POST /api/bookings/:id/rate - Rate a completed booking
router.post('/:id/rate', authMiddleware, async (req, res) => {
  try {
    const { venueRating, venueReview, participantRatings } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user participated
    const participant = booking.participants.find(p =>
      p.user.toString() === req.user.userId
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: 'Can only rate bookings you participated in'
      });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed bookings'
      });
    }

    // Rate venue
    if (venueRating && venueRating >= 1 && venueRating <= 5) {
      booking.rating.venue = {
        rating: venueRating,
        review: venueReview || '',
        ratedAt: new Date()
      };

      // Update venue's overall rating
      const venue = await Venue.findById(booking.venue);
      if (venue) {
        await venue.updateRating(venueRating);
      }
    }

    // Rate other participants
    if (participantRatings && Array.isArray(participantRatings)) {
      participantRatings.forEach(rating => {
        if (rating.userId !== req.user.userId && rating.rating >= 1 && rating.rating <= 5) {
          booking.rating.participants.push({
            ratedBy: req.user.userId,
            ratedUser: rating.userId,
            rating: rating.rating,
            review: rating.review || '',
            categories: rating.categories || {},
            ratedAt: new Date()
          });
        }
      });
    }

    await booking.save();

    res.json({
      success: true,
      message: 'Ratings submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting ratings'
    });
  }
});

// GET /api/bookings/stats/user - Get user booking statistics
router.get('/stats/user', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stats = await Booking.aggregate([
      {
        $match: {
          'participants.user': mongoose.Types.ObjectId(userId)
        }
      },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          completedBookings: {
            $sum: {
              $cond: [{ $eq: ['$status', 'completed'] }, 1, 0]
            }
          },
          cancelledBookings: {
            $sum: {
              $cond: [{ $in: ['$status', ['cancelled_by_user', 'cancelled_by_venue']] }, 1, 0]
            }
          },
          totalSpent: {
            $sum: {
              $let: {
                vars: {
                  userParticipant: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$participants',
                          cond: { $eq: ['$$this.user', mongoose.Types.ObjectId(userId)] }
                        }
                      },
                      0
                    ]
                  }
                },
                in: '$$userParticipant.shareOfCost'
              }
            }
          },
          sportsPlayed: { $addToSet: '$sport' }
        }
      }
    ]);

    const userStats = stats[0] || {
      totalBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      totalSpent: 0,
      sportsPlayed: []
    };

    res.json({
      success: true,
      data: userStats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
});

module.exports = router;
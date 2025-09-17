const mongoose = require('mongoose');

const bookingParticipantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['organizer', 'participant', 'invited'],
    default: 'participant'
  },
  status: {
    type: String,
    enum: ['confirmed', 'pending', 'declined', 'no_show'],
    default: 'confirmed'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  shareOfCost: {
    type: Number,
    required: true,
    min: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  }
});

const bookingSchema = new mongoose.Schema({
  // Basic booking info
  bookingId: {
    type: String,
    unique: true,
    required: true
  },

  // Venue and facility details
  venue: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Venue',
    required: true
  },
  facility: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  facilityName: {
    type: String,
    required: true
  },

  // Sport details
  sport: {
    type: String,
    required: true,
    enum: ['padel', 'kitesurf', 'wavesurf', 'cycling', 'basketball']
  },

  // Date and time
  dateTime: {
    start: {
      type: Date,
      required: true
    },
    end: {
      type: Date,
      required: true
    },
    duration: {
      type: Number, // in minutes
      required: true,
      min: 30
    }
  },

  // Participants management
  participants: [bookingParticipantSchema],

  capacity: {
    type: Number,
    required: true,
    min: 1
  },

  openSlots: {
    type: Number,
    required: true,
    min: 0
  },

  // Game details
  gameDetails: {
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'professional'],
      required: true
    },
    gameType: {
      type: String,
      enum: ['casual', 'competitive', 'training', 'tournament', 'lesson'],
      default: 'casual'
    },
    description: {
      type: String,
      maxlength: 500
    },
    rules: {
      type: String,
      maxlength: 300
    },
    equipment: {
      provided: [String],
      required: [String],
      optional: [String]
    }
  },

  // Pricing and payments
  pricing: {
    totalCost: {
      type: Number,
      required: true,
      min: 0
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    peakHourMultiplier: {
      type: Number,
      default: 1,
      min: 1
    },
    discounts: [{
      type: String,
      amount: Number,
      reason: String
    }],
    taxes: {
      type: Number,
      default: 0,
      min: 0
    },
    serviceFee: {
      type: Number,
      default: 0,
      min: 0
    }
  },

  // Cost sharing (Playtomic-style)
  costSharing: {
    isEnabled: {
      type: Boolean,
      default: true
    },
    strategy: {
      type: String,
      enum: ['equal_split', 'organizer_pays', 'custom'],
      default: 'equal_split'
    },
    organizerContribution: {
      type: Number,
      default: 0,
      min: 0
    }
  },

  // Weather conditions (for outdoor sports like kitesurf, wavesurf, cycling)
  weatherConditions: {
    forecast: {
      temperature: Number,
      windSpeed: Number,
      windDirection: String,
      waveHeight: Number, // For surf sports
      precipitation: Number,
      condition: String // sunny, cloudy, rainy, etc.
    },
    lastUpdated: Date,
    warnings: [String]
  },

  // Location specific data
  location: {
    meetingPoint: {
      type: String,
      maxlength: 200
    },
    specialInstructions: {
      type: String,
      maxlength: 300
    },
    transportationInfo: {
      type: String,
      maxlength: 200
    }
  },

  // Status and lifecycle
  status: {
    type: String,
    enum: [
      'pending', 'confirmed', 'in_progress', 'completed',
      'cancelled_by_user', 'cancelled_by_venue', 'no_show',
      'weather_cancelled', 'refunded'
    ],
    default: 'pending'
  },

  // Cancellation details
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: [
        'weather', 'personal', 'venue_issue', 'insufficient_participants',
        'safety_concern', 'equipment_failure', 'other'
      ]
    },
    cancelledAt: Date,
    refundAmount: {
      type: Number,
      min: 0
    },
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed', 'not_applicable'],
      default: 'not_applicable'
    }
  },

  // Communication
  groupChat: {
    isEnabled: {
      type: Boolean,
      default: true
    },
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat'
    },
    lastMessage: Date
  },

  // Check-in system
  checkIn: {
    isRequired: {
      type: Boolean,
      default: false
    },
    checkInTime: Date,
    checkInLocation: {
      latitude: Number,
      longitude: Number
    },
    checkedInParticipants: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      checkedInAt: Date
    }]
  },

  // Rating and review
  rating: {
    venue: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      ratedAt: Date
    },
    participants: [{
      ratedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      ratedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      categories: {
        sportsmanship: Number,
        punctuality: Number,
        friendliness: Number,
        skillLevel: Number
      },
      ratedAt: Date
    }]
  },

  // Analytics and tracking
  analytics: {
    views: {
      type: Number,
      default: 0
    },
    joinRequests: {
      type: Number,
      default: 0
    },
    source: {
      type: String,
      enum: ['web', 'mobile', 'api', 'recommendation'],
      default: 'web'
    },
    referrer: String
  },

  // Special flags
  isRecurring: {
    type: Boolean,
    default: false
  },

  recurringSettings: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
    },
    endDate: Date,
    recurringBookings: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    }]
  },

  isFeatured: {
    type: Boolean,
    default: false
  },

  isPrivate: {
    type: Boolean,
    default: false
  },

  // Automated systems
  reminders: {
    sent24h: {
      type: Boolean,
      default: false
    },
    sent2h: {
      type: Boolean,
      default: false
    },
    sentOnStart: {
      type: Boolean,
      default: false
    }
  },

  // Istanbul-specific data
  istanbulData: {
    trafficWarnings: [String],
    publicTransportAlerts: [String],
    localEvents: [String], // Events that might affect the booking
    weatherAlerts: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
bookingSchema.index({ 'dateTime.start': 1 });
bookingSchema.index({ venue: 1, 'dateTime.start': 1 });
bookingSchema.index({ sport: 1, 'dateTime.start': 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'participants.user': 1 });
bookingSchema.index({ bookingId: 1 }, { unique: true });
bookingSchema.index({ openSlots: 1, 'dateTime.start': 1, status: 1 });

// Compound index for finding open games
bookingSchema.index({
  sport: 1,
  'dateTime.start': 1,
  openSlots: 1,
  status: 1
});

// Virtual fields
bookingSchema.virtual('isUpcoming').get(function() {
  return this.dateTime.start > new Date();
});

bookingSchema.virtual('isToday').get(function() {
  const today = new Date();
  const bookingDate = this.dateTime.start;
  return bookingDate.toDateString() === today.toDateString();
});

bookingSchema.virtual('timeUntilStart').get(function() {
  return this.dateTime.start - new Date();
});

bookingSchema.virtual('canJoin').get(function() {
  return this.openSlots > 0 &&
         this.status === 'confirmed' &&
         this.dateTime.start > new Date();
});

bookingSchema.virtual('totalParticipants').get(function() {
  return this.participants.filter(p => p.status === 'confirmed').length;
});

// Generate unique booking ID
bookingSchema.pre('save', async function(next) {
  if (!this.bookingId) {
    const prefix = this.sport.substring(0, 2).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    this.bookingId = `${prefix}${timestamp}${random}`;
  }
  next();
});

// Update open slots when participants change
bookingSchema.pre('save', function(next) {
  const confirmedParticipants = this.participants.filter(p => p.status === 'confirmed').length;
  this.openSlots = Math.max(0, this.capacity - confirmedParticipants);
  next();
});

// Instance methods
bookingSchema.methods.addParticipant = async function(userId) {
  if (this.openSlots <= 0) {
    throw new Error('No open slots available');
  }

  // Check if user already participating
  const existingParticipant = this.participants.find(p =>
    p.user.toString() === userId.toString()
  );

  if (existingParticipant) {
    throw new Error('User already participating');
  }

  const costPerPerson = this.costSharing.strategy === 'equal_split'
    ? this.pricing.totalCost / this.capacity
    : 0;

  this.participants.push({
    user: userId,
    role: 'participant',
    shareOfCost: costPerPerson,
    paymentStatus: 'pending'
  });

  return this.save();
};

bookingSchema.methods.removeParticipant = async function(userId) {
  this.participants = this.participants.filter(p =>
    p.user.toString() !== userId.toString()
  );
  return this.save();
};

bookingSchema.methods.canBeCancelled = function() {
  const hoursUntilStart = (this.dateTime.start - new Date()) / (1000 * 60 * 60);
  return hoursUntilStart > 2 && ['pending', 'confirmed'].includes(this.status);
};

bookingSchema.methods.calculateRefund = function() {
  const hoursUntilStart = (this.dateTime.start - new Date()) / (1000 * 60 * 60);

  if (hoursUntilStart > 24) return this.pricing.totalCost;
  if (hoursUntilStart > 12) return this.pricing.totalCost * 0.8;
  if (hoursUntilStart > 2) return this.pricing.totalCost * 0.5;
  return 0;
};

// Static methods
bookingSchema.statics.findOpenGames = function(sport, location, skillLevel) {
  const query = {
    sport: sport,
    openSlots: { $gt: 0 },
    status: 'confirmed',
    'dateTime.start': { $gt: new Date() }
  };

  if (skillLevel) {
    query['gameDetails.skillLevel'] = skillLevel;
  }

  return this.find(query)
    .populate('venue', 'name location rating')
    .populate('participants.user', 'name profile.avatar')
    .sort({ 'dateTime.start': 1 });
};

bookingSchema.statics.findUserBookings = function(userId, status = null) {
  const query = {
    'participants.user': userId
  };

  if (status) {
    query.status = status;
  }

  return this.find(query)
    .populate('venue', 'name location contact images')
    .sort({ 'dateTime.start': -1 });
};

module.exports = mongoose.model('Booking', bookingSchema);
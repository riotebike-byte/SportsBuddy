const mongoose = require('mongoose');

const operatingHoursSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true
  },
  open: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ // HH:MM format
  },
  close: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ // HH:MM format
  },
  isClosed: {
    type: Boolean,
    default: false
  }
});

const facilitiesSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  pricePerHour: {
    type: Number,
    required: true,
    min: 0
  },
  equipment: [{
    item: String,
    included: Boolean,
    rentalPrice: Number
  }],
  amenities: [{
    type: String,
    enum: [
      'changing_rooms', 'showers', 'lockers', 'parking', 'wifi',
      'refreshments', 'equipment_rental', 'coaching', 'lighting',
      'air_conditioning', 'heating', 'sound_system', 'first_aid',
      'wheelchair_accessible', 'spectator_seating', 'pro_shop'
    ]
  }]
});

const venueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Location (Istanbul specific)
  location: {
    city: {
      type: String,
      default: 'Istanbul',
      required: true
    },
    district: {
      type: String,
      required: true,
      enum: [
        // European Side
        'Beyoğlu', 'Şişli', 'Beşiktaş', 'Kadıköy', 'Üsküdar', 'Fatih',
        'Bakırköy', 'Zeytinburnu', 'Kağıthane', 'Sarıyer', 'Eyüpsultan',
        'Gaziosmanpaşa', 'Bayrampaşa', 'Güngören', 'Esenler', 'Bağcılar',
        'Bahçelievler', 'Küçükçekmece', 'Avcılar', 'Esenyurt', 'Büyükçekmece',
        'Çatalca', 'Silivri', 'Arnavutköy', 'Başakşehir',
        // Asian Side
        'Ataşehir', 'Maltepe', 'Kartal', 'Pendik', 'Tuzla', 'Sancaktepe',
        'Sultanbeyli', 'Beykoz', 'Şile', 'Ümraniye', 'Çekmeköy'
      ]
    },
    neighborhood: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      required: true,
      maxlength: 200
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: 40.8, // Istanbul latitude range
        max: 41.5
      },
      longitude: {
        type: Number,
        required: true,
        min: 28.5, // Istanbul longitude range
        max: 29.8
      }
    },
    nearbyTransport: [{
      type: {
        type: String,
        enum: ['metro', 'bus', 'tram', 'ferry', 'metrobus', 'minibus']
      },
      name: String,
      distanceMinutes: Number
    }]
  },

  // Sports offered (limited to our 5 target sports)
  sports: [{
    type: String,
    required: true,
    enum: ['padel', 'kitesurf', 'wavesurf', 'cycling', 'basketball']
  }],

  // Facilities
  facilities: [facilitiesSchema],

  // Operating hours
  operatingHours: [operatingHoursSchema],

  // Pricing
  pricing: {
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    peakHours: [{
      start: String,
      end: String,
      multiplier: {
        type: Number,
        default: 1.5,
        min: 1
      }
    }],
    discounts: [{
      type: {
        type: String,
        enum: ['student', 'senior', 'group', 'membership', 'off_peak']
      },
      percentage: {
        type: Number,
        min: 0,
        max: 50
      },
      description: String
    }]
  },

  // Venue media
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Contact information
  contact: {
    phone: {
      type: String,
      required: true,
      match: /^(\+90|0)?[5][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/ // Turkish mobile format
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    website: {
      type: String,
      match: /^https?:\/\/.+/
    },
    socialMedia: {
      instagram: String,
      facebook: String,
      twitter: String
    }
  },

  // Reviews and ratings
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0,
      min: 0
    },
    breakdown: {
      facilities: { type: Number, default: 0 },
      staff: { type: Number, default: 0 },
      location: { type: Number, default: 0 },
      value: { type: Number, default: 0 },
      cleanliness: { type: Number, default: 0 }
    }
  },

  // Business settings
  settings: {
    advanceBookingDays: {
      type: Number,
      default: 30,
      min: 1,
      max: 90
    },
    cancellationPolicy: {
      hours: {
        type: Number,
        default: 24,
        min: 1
      },
      refundPercentage: {
        type: Number,
        default: 100,
        min: 0,
        max: 100
      }
    },
    minimumBookingDuration: {
      type: Number,
      default: 60, // minutes
      min: 30
    },
    autoConfirmBookings: {
      type: Boolean,
      default: true
    },
    allowWalkIns: {
      type: Boolean,
      default: false
    }
  },

  // Verification and status
  verification: {
    isVerified: {
      type: Boolean,
      default: false
    },
    verifiedAt: Date,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    documents: [{
      type: String,
      url: String,
      uploadedAt: Date,
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      }
    }]
  },

  // Activity tracking
  stats: {
    totalBookings: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageUtilization: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    peakDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    lastBookingDate: Date
  },

  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'pending_approval'],
    default: 'pending_approval'
  },

  isActive: {
    type: Boolean,
    default: true
  },

  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
venueSchema.index({ 'location.coordinates': '2dsphere' });
venueSchema.index({ sports: 1 });
venueSchema.index({ 'location.district': 1 });
venueSchema.index({ status: 1, isActive: 1 });
venueSchema.index({ 'rating.average': -1 });
venueSchema.index({ featured: -1, createdAt: -1 });

// Virtual for average distance calculation (to be populated by queries)
venueSchema.virtual('distance');

// Virtual for availability status
venueSchema.virtual('isCurrentlyOpen').get(function() {
  const now = new Date();
  const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase(); // 'monday', 'tuesday', etc.
  const currentTime = now.toTimeString().substring(0, 5); // 'HH:MM'

  const todayHours = this.operatingHours.find(h => h.day.startsWith(currentDay));
  if (!todayHours || todayHours.isClosed) return false;

  return currentTime >= todayHours.open && currentTime <= todayHours.close;
});

// Methods
venueSchema.methods.calculateDistance = function(userLat, userLng) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (userLat - this.location.coordinates.latitude) * Math.PI / 180;
  const dLng = (userLng - this.location.coordinates.longitude) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.location.coordinates.latitude * Math.PI / 180) *
    Math.cos(userLat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

venueSchema.methods.updateRating = async function(newRating) {
  const totalRating = this.rating.average * this.rating.count;
  this.rating.count += 1;
  this.rating.average = (totalRating + newRating) / this.rating.count;
  return this.save();
};

venueSchema.methods.getCurrentPrice = function(facilityId, dateTime) {
  const facility = this.facilities.id(facilityId);
  if (!facility) return null;

  let price = facility.pricePerHour;
  const hour = dateTime.getHours();
  const timeString = dateTime.toTimeString().substring(0, 5);

  // Check if it's peak hours
  const peakHour = this.pricing.peakHours.find(ph => {
    return timeString >= ph.start && timeString <= ph.end;
  });

  if (peakHour) {
    price *= peakHour.multiplier;
  }

  return price;
};

// Static methods
venueSchema.statics.findNearby = function(lat, lng, maxDistance = 10, sport = null) {
  const query = {
    'location.coordinates': {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxDistance * 1000 // Convert km to meters
      }
    },
    status: 'active',
    isActive: true
  };

  if (sport) {
    query.sports = sport;
  }

  return this.find(query);
};

venueSchema.statics.findByDistrict = function(district, sport = null) {
  const query = {
    'location.district': district,
    status: 'active',
    isActive: true
  };

  if (sport) {
    query.sports = sport;
  }

  return this.find(query).sort({ 'rating.average': -1, featured: -1 });
};

module.exports = mongoose.model('Venue', venueSchema);
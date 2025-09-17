const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
  start: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  end: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  }
});

const userSportSchema = new mongoose.Schema({
  sportId: {
    type: String,
    required: true
  },
  sportName: {
    type: String,
    required: true
  },
  skillLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true
  },
  category: {
    type: String,
    enum: ['Court Sports', 'Field Sports', 'Water Sports', 'Fitness', 'Indoor', 'Other'],
    required: true
  }
});

const locationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point'
  },
  coordinates: {
    type: [Number],
    required: true
  },
  city: {
    type: String,
    required: true
  },
  address: String
});

const availabilitySchema = new mongoose.Schema({
  weekdays: [timeSlotSchema],
  weekends: [timeSlotSchema],
  timezone: {
    type: String,
    default: 'UTC'
  }
});

const preferencesSchema = new mongoose.Schema({
  maxDistance: {
    type: Number,
    default: 50,
    min: 1,
    max: 200
  },
  ageRange: {
    min: {
      type: Number,
      default: 18,
      min: 18,
      max: 100
    },
    max: {
      type: Number,
      default: 65,
      min: 18,
      max: 100
    }
  },
  skillLevels: [{
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced']
  }]
});

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  age: {
    type: Number,
    min: 18,
    max: 100
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  profilePhoto: {
    type: String,
    default: null
  },
  photos: [String],
  location: {
    type: locationSchema,
    required: true
  },
  sports: [userSportSchema],
  availability: availabilitySchema,
  preferences: preferencesSchema,
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastSeen: {
    type: Date,
    default: Date.now
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  stats: {
    totalMatches: {
      type: Number,
      default: 0
    },
    totalGames: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0
    }
  },
  blockedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportedUsers: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes for efficient queries
userSchema.index({ location: '2dsphere' });
userSchema.index({ 'sports.sportId': 1 });
userSchema.index({ 'sports.skillLevel': 1 });
userSchema.index({ isActive: 1, lastSeen: -1 });
userSchema.index({ createdAt: -1 });

// Virtual for calculating distance (used in aggregation)
userSchema.virtual('distance');

// Methods
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  delete userObject.firebaseUid;
  delete userObject.blockedUsers;
  delete userObject.reportedUsers;
  delete userObject.__v;
  return userObject;
};

userSchema.methods.updateLastSeen = function() {
  this.lastSeen = new Date();
  return this.save();
};

userSchema.methods.addSport = function(sportData) {
  const existingSportIndex = this.sports.findIndex(s => s.sportId === sportData.sportId);
  if (existingSportIndex > -1) {
    this.sports[existingSportIndex] = sportData;
  } else {
    this.sports.push(sportData);
  }
  return this.save();
};

userSchema.methods.removeSport = function(sportId) {
  this.sports = this.sports.filter(s => s.sportId !== sportId);
  return this.save();
};

userSchema.methods.blockUser = function(userId) {
  if (!this.blockedUsers.includes(userId)) {
    this.blockedUsers.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

userSchema.methods.unblockUser = function(userId) {
  this.blockedUsers = this.blockedUsers.filter(id => !id.equals(userId));
  return this.save();
};

// Static methods
userSchema.statics.findNearby = function(coordinates, maxDistance = 50000, excludeUserId = null) {
  const query = {
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    isActive: true
  };

  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  return this.find(query);
};

userSchema.statics.findPotentialMatches = function(userId, filters = {}) {
  const pipeline = [
    {
      $match: {
        _id: { $ne: mongoose.Types.ObjectId(userId) },
        isActive: true,
        blockedUsers: { $nin: [mongoose.Types.ObjectId(userId)] }
      }
    }
  ];

  // Add location filter if coordinates provided
  if (filters.coordinates && filters.maxDistance) {
    pipeline.push({
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: filters.coordinates
        },
        distanceField: 'distance',
        maxDistance: filters.maxDistance * 1000, // Convert km to meters
        spherical: true
      }
    });
  }

  // Add other filters
  if (filters.sports && filters.sports.length > 0) {
    pipeline.push({
      $match: {
        'sports.sportId': { $in: filters.sports }
      }
    });
  }

  if (filters.skillLevels && filters.skillLevels.length > 0) {
    pipeline.push({
      $match: {
        'sports.skillLevel': { $in: filters.skillLevels }
      }
    });
  }

  if (filters.ageRange) {
    pipeline.push({
      $match: {
        age: {
          $gte: filters.ageRange.min,
          $lte: filters.ageRange.max
        }
      }
    });
  }

  // Sort by distance if geo query was applied, otherwise by last seen
  pipeline.push({
    $sort: filters.coordinates ? { distance: 1 } : { lastSeen: -1 }
  });

  return this.aggregate(pipeline);
};

module.exports = mongoose.model('User', userSchema);
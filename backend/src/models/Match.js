const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'expired'],
    default: 'pending'
  },
  matchedAt: {
    type: Date,
    default: Date.now
  },
  commonSports: [{
    type: String,
    required: true
  }],
  compatibility: {
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    factors: {
      location: Number,
      sports: Number,
      skillLevel: Number,
      availability: Number
    }
  },
  interactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      enum: ['like', 'pass', 'super_like'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  lastActivity: {
    type: Date,
    default: Date.now
  },
  meetingProposals: [{
    proposedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sport: String,
    datetime: Date,
    location: {
      name: String,
      address: String,
      coordinates: [Number]
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'expired'],
      default: 'pending'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  blockedAt: Date
}, {
  timestamps: true
});

// Indexes
matchSchema.index({ users: 1 });
matchSchema.index({ status: 1, matchedAt: -1 });
matchSchema.index({ lastActivity: -1 });
matchSchema.index({ 'users': 1, 'status': 1 });

// Virtual to check if match is mutual
matchSchema.virtual('isMutual').get(function() {
  const likeActions = this.interactions.filter(i => i.action === 'like');
  return likeActions.length === 2 && this.users.length === 2;
});

// Methods
matchSchema.methods.addInteraction = function(userId, action) {
  // Remove any existing interaction from this user
  this.interactions = this.interactions.filter(
    i => !i.userId.equals(userId)
  );

  // Add new interaction
  this.interactions.push({
    userId,
    action,
    timestamp: new Date()
  });

  this.lastActivity = new Date();

  // Check if this creates a mutual match
  if (action === 'like') {
    const otherUserLiked = this.interactions.some(
      i => !i.userId.equals(userId) && (i.action === 'like' || i.action === 'super_like')
    );

    if (otherUserLiked) {
      this.status = 'accepted';
    }
  }

  return this.save();
};

matchSchema.methods.getOtherUser = function(currentUserId) {
  return this.users.find(userId => !userId.equals(currentUserId));
};

matchSchema.methods.proposeMeeting = function(proposalData) {
  this.meetingProposals.push({
    ...proposalData,
    createdAt: new Date()
  });

  this.lastActivity = new Date();
  return this.save();
};

matchSchema.methods.respondToProposal = function(proposalId, status) {
  const proposal = this.meetingProposals.id(proposalId);
  if (proposal) {
    proposal.status = status;
    this.lastActivity = new Date();
    return this.save();
  }
  throw new Error('Proposal not found');
};

matchSchema.methods.blockMatch = function(blockedBy) {
  this.isBlocked = true;
  this.blockedBy = blockedBy;
  this.blockedAt = new Date();
  this.status = 'declined';
  return this.save();
};

// Static methods
matchSchema.statics.findByUser = function(userId, status = null) {
  const query = { users: userId };
  if (status) {
    query.status = status;
  }

  return this.find(query)
    .populate('users', 'name profilePhoto age location sports')
    .sort({ lastActivity: -1 });
};

matchSchema.statics.findMutualMatches = function(userId) {
  return this.find({
    users: userId,
    status: 'accepted'
  })
  .populate('users', 'name profilePhoto age location sports')
  .sort({ matchedAt: -1 });
};

matchSchema.statics.createMatch = function(user1Id, user2Id, commonSports = []) {
  return this.create({
    users: [user1Id, user2Id],
    commonSports,
    matchedAt: new Date()
  });
};

matchSchema.statics.findExistingMatch = function(user1Id, user2Id) {
  return this.findOne({
    users: { $all: [user1Id, user2Id] }
  });
};

// Calculate compatibility score based on various factors
matchSchema.methods.calculateCompatibility = async function() {
  await this.populate('users');

  if (this.users.length !== 2) {
    return this;
  }

  const [user1, user2] = this.users;
  let score = 0;
  const factors = {};

  // Sports compatibility (40% weight)
  const commonSportsCount = this.commonSports.length;
  const totalSports = [...new Set([
    ...user1.sports.map(s => s.sportId),
    ...user2.sports.map(s => s.sportId)
  ])].length;

  factors.sports = (commonSportsCount / Math.max(totalSports, 1)) * 100;
  score += factors.sports * 0.4;

  // Location proximity (30% weight)
  if (user1.location && user2.location) {
    const distance = this.calculateDistance(
      user1.location.coordinates,
      user2.location.coordinates
    );
    factors.location = Math.max(0, 100 - (distance / 1000)); // Convert to km
    score += factors.location * 0.3;
  }

  // Skill level compatibility (20% weight)
  let skillCompatibility = 0;
  let skillComparisons = 0;

  user1.sports.forEach(sport1 => {
    const sport2 = user2.sports.find(s => s.sportId === sport1.sportId);
    if (sport2) {
      const skillLevels = ['Beginner', 'Intermediate', 'Advanced'];
      const diff = Math.abs(skillLevels.indexOf(sport1.skillLevel) - skillLevels.indexOf(sport2.skillLevel));
      skillCompatibility += Math.max(0, 100 - (diff * 33));
      skillComparisons++;
    }
  });

  factors.skillLevel = skillComparisons > 0 ? skillCompatibility / skillComparisons : 50;
  score += factors.skillLevel * 0.2;

  // Age compatibility (10% weight)
  const ageDiff = Math.abs(user1.age - user2.age);
  factors.age = Math.max(0, 100 - (ageDiff * 2));
  score += factors.age * 0.1;

  this.compatibility = {
    score: Math.round(score),
    factors
  };

  return this.save();
};

// Helper method to calculate distance between two points
matchSchema.methods.calculateDistance = function(coords1, coords2) {
  const [lon1, lat1] = coords1;
  const [lon2, lat2] = coords2;

  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // Distance in meters
};

module.exports = mongoose.model('Match', matchSchema);
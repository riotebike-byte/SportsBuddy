const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'location', 'meeting_proposal', 'system'],
    default: 'text'
  },
  metadata: {
    imageUrl: String,
    imageCaption: String,
    location: {
      name: String,
      address: String,
      coordinates: [Number]
    },
    meetingProposal: {
      sport: String,
      datetime: Date,
      location: {
        name: String,
        address: String,
        coordinates: [Number]
      },
      status: {
        type: String,
        enum: ['pending', 'accepted', 'declined'],
        default: 'pending'
      }
    }
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  delivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: Date,
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
messageSchema.index({ matchId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, createdAt: -1 });
messageSchema.index({ receiverId: 1, read: 1 });
messageSchema.index({ createdAt: -1 });

// Virtual for formatted timestamp
messageSchema.virtual('formattedTime').get(function() {
  return this.createdAt.toISOString();
});

// Methods
messageSchema.methods.markAsRead = function() {
  if (!this.read) {
    this.read = true;
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

messageSchema.methods.markAsDelivered = function() {
  if (!this.delivered) {
    this.delivered = true;
    this.deliveredAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

messageSchema.methods.editContent = function(newContent) {
  this.content = newContent;
  this.isEdited = true;
  this.editedAt = new Date();
  return this.save();
};

messageSchema.methods.softDelete = function(deletedBy) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  return this.save();
};

messageSchema.methods.toSafeObject = function() {
  const messageObject = this.toObject();

  if (this.isDeleted) {
    messageObject.content = 'This message was deleted';
    delete messageObject.metadata;
  }

  delete messageObject.__v;
  return messageObject;
};

// Static methods
messageSchema.statics.findByMatch = function(matchId, limit = 50, skip = 0) {
  return this.find({
    matchId,
    isDeleted: false
  })
  .populate('senderId', 'name profilePhoto')
  .populate('receiverId', 'name profilePhoto')
  .sort({ createdAt: -1 })
  .limit(limit)
  .skip(skip);
};

messageSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    receiverId: userId,
    read: false,
    isDeleted: false
  });
};

messageSchema.statics.getUnreadCountByMatch = function(matchId, userId) {
  return this.countDocuments({
    matchId,
    receiverId: userId,
    read: false,
    isDeleted: false
  });
};

messageSchema.statics.markAllAsReadInMatch = function(matchId, userId) {
  return this.updateMany(
    {
      matchId,
      receiverId: userId,
      read: false,
      isDeleted: false
    },
    {
      $set: {
        read: true,
        readAt: new Date()
      }
    }
  );
};

messageSchema.statics.getLastMessageByMatch = function(matchId) {
  return this.findOne({
    matchId,
    isDeleted: false
  })
  .populate('senderId', 'name profilePhoto')
  .sort({ createdAt: -1 });
};

messageSchema.statics.createMessage = function(messageData) {
  const message = new this({
    matchId: messageData.matchId,
    senderId: messageData.senderId,
    receiverId: messageData.receiverId,
    content: messageData.content,
    messageType: messageData.messageType || 'text',
    metadata: messageData.metadata
  });

  return message.save();
};

messageSchema.statics.getConversationSummary = function(userId) {
  return this.aggregate([
    {
      $match: {
        $or: [
          { senderId: mongoose.Types.ObjectId(userId) },
          { receiverId: mongoose.Types.ObjectId(userId) }
        ],
        isDeleted: false
      }
    },
    {
      $sort: { createdAt: -1 }
    },
    {
      $group: {
        _id: '$matchId',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$receiverId', mongoose.Types.ObjectId(userId)] },
                  { $eq: ['$read', false] }
                ]
              },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $lookup: {
        from: 'matches',
        localField: '_id',
        foreignField: '_id',
        as: 'match'
      }
    },
    {
      $unwind: '$match'
    },
    {
      $sort: { 'lastMessage.createdAt': -1 }
    }
  ]);
};

// Pre-save middleware to set delivered status
messageSchema.pre('save', function(next) {
  if (this.isNew && !this.delivered) {
    this.delivered = true;
    this.deliveredAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Message', messageSchema);
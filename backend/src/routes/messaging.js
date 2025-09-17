const express = require('express');
const Match = require('../models/Match');
const Message = require('../models/Message');

const router = express.Router();

// Get user matches for messaging
router.get('/matches', async (req, res, next) => {
  try {
    const matches = await Match.findMutualMatches(req.user._id);

    // Get conversation summary with last messages
    const conversationSummary = await Message.getConversationSummary(req.user._id);

    // Merge match data with conversation data
    const matchesWithMessages = matches.map(match => {
      const conversation = conversationSummary.find(
        conv => conv._id.toString() === match._id.toString()
      );

      return {
        ...match.toObject(),
        lastMessage: conversation?.lastMessage || null,
        unreadCount: conversation?.unreadCount || 0
      };
    });

    res.json({
      success: true,
      data: matchesWithMessages
    });
  } catch (error) {
    next(error);
  }
});

// Get messages for a match
router.get('/matches/:matchId/messages', async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;

    // Verify user is part of this match
    const match = await Match.findById(matchId);
    if (!match || !match.users.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const messages = await Message.findByMatch(matchId, limit, skip);

    res.json({
      success: true,
      data: messages.reverse() // Return in chronological order
    });
  } catch (error) {
    next(error);
  }
});

// Send a message
router.post('/matches/:matchId/messages', async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const { content, messageType = 'text', metadata } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Verify user is part of this match
    const match = await Match.findById(matchId);
    if (!match || !match.users.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (match.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'This conversation has been blocked'
      });
    }

    // Get receiver ID
    const receiverId = match.getOtherUser(req.user._id);

    // Create message
    const message = await Message.createMessage({
      matchId,
      senderId: req.user._id,
      receiverId,
      content: content.trim(),
      messageType,
      metadata
    });

    await message.populate('senderId', 'name profilePhoto');
    await message.populate('receiverId', 'name profilePhoto');

    // Update match last activity
    match.lastActivity = new Date();
    await match.save();

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message.toSafeObject()
    });
  } catch (error) {
    next(error);
  }
});

// Mark messages as read
router.put('/matches/:matchId/read', async (req, res, next) => {
  try {
    const { matchId } = req.params;

    // Verify user is part of this match
    const match = await Match.findById(matchId);
    if (!match || !match.users.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await Message.markAllAsReadInMatch(matchId, req.user._id);

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    next(error);
  }
});

// Get unread message count
router.get('/unread-count', async (req, res, next) => {
  try {
    const unreadCount = await Message.getUnreadCount(req.user._id);

    res.json({
      success: true,
      data: { count: unreadCount }
    });
  } catch (error) {
    next(error);
  }
});

// Delete a message
router.delete('/messages/:messageId', async (req, res, next) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Only sender can delete message
    if (!message.senderId.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }

    await message.softDelete(req.user._id);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
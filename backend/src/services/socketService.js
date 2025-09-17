const Message = require('../models/Message');
const Match = require('../models/Match');

let io;

const initializeSocketHandlers = (socketIo) => {
  io = socketIo;

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join user to their personal room for notifications
    socket.on('join_user_room', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Join a specific match conversation
    socket.on('join_match', async (data) => {
      try {
        const { matchId, userId } = data;

        // Verify user is part of this match
        const match = await Match.findById(matchId);
        if (match && match.users.includes(userId)) {
          socket.join(`match_${matchId}`);
          console.log(`User ${userId} joined match ${matchId}`);

          // Send acknowledgment
          socket.emit('match_joined', { matchId });
        } else {
          socket.emit('error', { message: 'Access denied to this match' });
        }
      } catch (error) {
        console.error('Error joining match:', error);
        socket.emit('error', { message: 'Failed to join match' });
      }
    });

    // Leave a match conversation
    socket.on('leave_match', (matchId) => {
      socket.leave(`match_${matchId}`);
      console.log(`User left match ${matchId}`);
    });

    // Handle new message
    socket.on('send_message', async (data) => {
      try {
        const { matchId, senderId, content, messageType = 'text', metadata } = data;

        // Verify match exists and user is participant
        const match = await Match.findById(matchId);
        if (!match || !match.users.includes(senderId)) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        if (match.isBlocked) {
          socket.emit('error', { message: 'This conversation has been blocked' });
          return;
        }

        // Create and save message
        const receiverId = match.getOtherUser(senderId);
        const message = await Message.createMessage({
          matchId,
          senderId,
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

        // Send message to all participants in the match
        io.to(`match_${matchId}`).emit('new_message', message.toSafeObject());

        // Send notification to receiver if they're not in the match room
        const receiverRooms = Array.from(io.sockets.adapter.rooms.get(`user_${receiverId}`) || []);
        const isReceiverInMatchRoom = Array.from(io.sockets.adapter.rooms.get(`match_${matchId}`) || [])
          .some(socketId => receiverRooms.includes(socketId));

        if (!isReceiverInMatchRoom) {
          io.to(`user_${receiverId}`).emit('message_notification', {
            matchId,
            message: message.toSafeObject(),
            sender: {
              id: senderId,
              name: message.senderId.name,
              profilePhoto: message.senderId.profilePhoto
            }
          });
        }

        // Acknowledge message sent
        socket.emit('message_sent', { messageId: message._id });

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      const { matchId, userId } = data;
      socket.to(`match_${matchId}`).emit('user_typing', { userId, matchId });
    });

    socket.on('typing_stop', (data) => {
      const { matchId, userId } = data;
      socket.to(`match_${matchId}`).emit('user_stop_typing', { userId, matchId });
    });

    // Handle message read status
    socket.on('mark_messages_read', async (data) => {
      try {
        const { matchId, userId } = data;

        // Verify user is part of this match
        const match = await Match.findById(matchId);
        if (!match || !match.users.includes(userId)) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        // Mark messages as read
        await Message.markAllAsReadInMatch(matchId, userId);

        // Notify other participant that messages were read
        socket.to(`match_${matchId}`).emit('messages_read', { matchId, readBy: userId });

      } catch (error) {
        console.error('Error marking messages as read:', error);
        socket.emit('error', { message: 'Failed to mark messages as read' });
      }
    });

    // Handle user status updates
    socket.on('update_status', (data) => {
      const { userId, status } = data; // online, offline, away
      socket.to(`user_${userId}`).emit('status_update', { userId, status });
    });

    // Handle new match notifications
    socket.on('new_match', (data) => {
      const { matchId, users } = data;
      users.forEach(userId => {
        io.to(`user_${userId}`).emit('match_notification', {
          type: 'new_match',
          matchId,
          message: 'You have a new match!'
        });
      });
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`User disconnected: ${socket.id}, reason: ${reason}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  console.log('Socket.IO handlers initialized');
};

// Helper function to send notification to user
const sendNotificationToUser = (userId, notification) => {
  if (io) {
    io.to(`user_${userId}`).emit('notification', notification);
  }
};

// Helper function to send match notification
const sendMatchNotification = (users, matchData) => {
  if (io) {
    users.forEach(userId => {
      io.to(`user_${userId}`).emit('match_notification', {
        type: 'new_match',
        match: matchData,
        message: 'It\'s a match! 🎉'
      });
    });
  }
};

module.exports = {
  initializeSocketHandlers,
  sendNotificationToUser,
  sendMatchNotification
};
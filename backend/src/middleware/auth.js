const admin = require('firebase-admin');
const User = require('../models/User');

// Initialize Firebase Admin (you'll need to configure this with your service account)
// Temporarily disabled for testing
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert({
//       projectId: process.env.FIREBASE_PROJECT_ID,
//       clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
//       privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
//     }),
//   });
// }

const authMiddleware = async (req, res, next) => {
  try {
    // Temporarily disabled Firebase auth for testing
    // Use the seeded venue owner as mock user
    const user = await User.findOne({ email: 'venueowner@sportsbuddy.com' });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Test user not found'
      });
    }

    // Add user info to request for testing
    req.user = { userId: user._id };
    req.firebaseUser = { uid: user.firebaseUid };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Auth error',
      code: 'AUTH_ERROR'
    });
  }
};

module.exports = authMiddleware;
const express = require('express');
const { body, validationResult } = require('express-validator');
const admin = require('firebase-admin');
const User = require('../models/User');

const router = express.Router();

// Register new user
router.post('/register', [
  body('firebaseUid').notEmpty().withMessage('Firebase UID is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2-100 characters'),
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('Valid coordinates required'),
  body('location.city').notEmpty().withMessage('City is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      firebaseUid,
      email,
      name,
      age,
      bio,
      location,
      sports,
      availability,
      preferences
    } = req.body;

    // Verify Firebase token if provided
    if (req.headers.authorization) {
      try {
        const token = req.headers.authorization.replace('Bearer ', '');
        const decodedToken = await admin.auth().verifyIdToken(token);

        if (decodedToken.uid !== firebaseUid) {
          return res.status(401).json({
            success: false,
            message: 'Firebase UID mismatch'
          });
        }
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Firebase token'
        });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ firebaseUid }, { email }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create new user
    const userData = {
      firebaseUid,
      email: email.toLowerCase(),
      name,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        city: location.city,
        address: location.address
      }
    };

    if (age) userData.age = age;
    if (bio) userData.bio = bio;
    if (sports) userData.sports = sports;
    if (availability) userData.availability = availability;
    if (preferences) userData.preferences = preferences;

    const user = new User(userData);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user.toSafeObject()
    });

  } catch (error) {
    next(error);
  }
});

// Sync user data from Firebase
router.post('/sync', [
  body('firebaseUid').notEmpty().withMessage('Firebase UID is required')
], async (req, res, next) => {
  try {
    const { firebaseUid } = req.body;

    // Verify Firebase token
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token required'
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    if (decodedToken.uid !== firebaseUid) {
      return res.status(401).json({
        success: false,
        message: 'Firebase UID mismatch'
      });
    }

    // Find or create user
    let user = await User.findOne({ firebaseUid });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please complete registration first.',
        needsRegistration: true
      });
    }

    // Update last seen
    await user.updateLastSeen();

    res.json({
      success: true,
      message: 'User synced successfully',
      data: user.toSafeObject()
    });

  } catch (error) {
    next(error);
  }
});

// Delete user account
router.delete('/delete', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token required'
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);

    // Find and deactivate user
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Soft delete - just deactivate
    user.isActive = false;
    await user.save();

    // Optionally delete from Firebase Auth
    // await admin.auth().deleteUser(decodedToken.uid);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    next(error);
  }
});

// Verify token endpoint
router.post('/verify', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decodedToken.uid });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        needsRegistration: true
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    res.json({
      success: true,
      message: 'Token is valid',
      data: {
        user: user.toSafeObject(),
        firebaseUser: {
          uid: decodedToken.uid,
          email: decodedToken.email
        }
      }
    });

  } catch (error) {
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    next(error);
  }
});

module.exports = router;
const express = require('express');
const User = require('../models/User');
const Match = require('../models/Match');

const router = express.Router();

// Get potential matches
router.get('/potential', async (req, res, next) => {
  try {
    const filters = {
      coordinates: req.user.location.coordinates,
      maxDistance: req.query.maxDistance || req.user.preferences?.maxDistance || 50,
      sports: req.query.sports ? req.query.sports.split(',') : [],
      skillLevels: req.query.skillLevels ? req.query.skillLevels.split(',') : [],
      ageRange: {
        min: parseInt(req.query.minAge) || req.user.preferences?.ageRange?.min || 18,
        max: parseInt(req.query.maxAge) || req.user.preferences?.ageRange?.max || 65
      }
    };

    const potentialMatches = await User.findPotentialMatches(req.user._id, filters);

    res.json({
      success: true,
      data: potentialMatches.map(user => ({
        ...user,
        _id: user._id,
        name: user.name,
        age: user.age,
        bio: user.bio,
        profilePhoto: user.profilePhoto,
        location: user.location,
        sports: user.sports,
        distance: user.distance
      }))
    });
  } catch (error) {
    next(error);
  }
});

// Like a user
router.post('/like', async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot like yourself'
      });
    }

    // Check if match already exists
    let match = await Match.findExistingMatch(req.user._id, userId);

    if (!match) {
      // Create new match
      const targetUser = await User.findById(userId);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Find common sports
      const commonSports = req.user.sports
        .filter(userSport =>
          targetUser.sports.some(targetSport => targetSport.sportId === userSport.sportId)
        )
        .map(sport => sport.sportName);

      match = await Match.createMatch(req.user._id, userId, commonSports);
    }

    await match.addInteraction(req.user._id, 'like');

    const isMatch = match.status === 'accepted';

    res.json({
      success: true,
      data: {
        isMatch,
        match: isMatch ? match : null
      }
    });
  } catch (error) {
    next(error);
  }
});

// Pass a user
router.post('/pass', async (req, res, next) => {
  try {
    const { userId } = req.body;

    let match = await Match.findExistingMatch(req.user._id, userId);

    if (!match) {
      match = await Match.createMatch(req.user._id, userId);
    }

    await match.addInteraction(req.user._id, 'pass');

    res.json({
      success: true,
      message: 'User passed'
    });
  } catch (error) {
    next(error);
  }
});

// Get user's matches
router.get('/matches', async (req, res, next) => {
  try {
    const matches = await Match.findMutualMatches(req.user._id);

    res.json({
      success: true,
      data: matches
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
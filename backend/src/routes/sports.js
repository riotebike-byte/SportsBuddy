const express = require('express');

const router = express.Router();

// Sports data matching the frontend constants
const sportsData = [
  // Court Sports
  { id: 'tennis', name: 'Tennis', category: 'Court Sports', venueTypes: ['Court'], isTeamSport: false },
  { id: 'basketball', name: 'Basketball', category: 'Court Sports', venueTypes: ['Court', 'Gym'], isTeamSport: true },
  { id: 'badminton', name: 'Badminton', category: 'Court Sports', venueTypes: ['Court', 'Gym'], isTeamSport: false },
  { id: 'squash', name: 'Squash', category: 'Court Sports', venueTypes: ['Court'], isTeamSport: false },
  { id: 'volleyball', name: 'Volleyball', category: 'Court Sports', venueTypes: ['Court', 'Beach'], isTeamSport: true },

  // Field Sports
  { id: 'soccer', name: 'Soccer', category: 'Field Sports', venueTypes: ['Field', 'Park'], isTeamSport: true },
  { id: 'cricket', name: 'Cricket', category: 'Field Sports', venueTypes: ['Field'], isTeamSport: true },
  { id: 'baseball', name: 'Baseball', category: 'Field Sports', venueTypes: ['Field'], isTeamSport: true },
  { id: 'american-football', name: 'American Football', category: 'Field Sports', venueTypes: ['Field'], isTeamSport: true },

  // Water Sports
  { id: 'swimming', name: 'Swimming', category: 'Water Sports', venueTypes: ['Pool'], isTeamSport: false },
  { id: 'surfing', name: 'Surfing', category: 'Water Sports', venueTypes: ['Beach'], isTeamSport: false },
  { id: 'kayaking', name: 'Kayaking', category: 'Water Sports', venueTypes: ['Beach'], isTeamSport: false },
  { id: 'sailing', name: 'Sailing', category: 'Water Sports', venueTypes: ['Beach'], isTeamSport: false },

  // Fitness
  { id: 'running', name: 'Running', category: 'Fitness', venueTypes: ['Track', 'Park'], isTeamSport: false },
  { id: 'cycling', name: 'Cycling', category: 'Fitness', venueTypes: ['Track', 'Park'], isTeamSport: false },
  { id: 'hiking', name: 'Hiking', category: 'Fitness', venueTypes: ['Park'], isTeamSport: false },
  { id: 'gym', name: 'Gym workouts', category: 'Fitness', venueTypes: ['Gym'], isTeamSport: false },

  // Indoor
  { id: 'table-tennis', name: 'Table Tennis', category: 'Indoor', venueTypes: ['Gym', 'Studio'], isTeamSport: false },
  { id: 'bowling', name: 'Bowling', category: 'Indoor', venueTypes: ['Studio'], isTeamSport: false },
  { id: 'rock-climbing', name: 'Rock Climbing', category: 'Indoor', venueTypes: ['Gym'], isTeamSport: false },
  { id: 'martial-arts', name: 'Martial Arts', category: 'Indoor', venueTypes: ['Studio'], isTeamSport: false },

  // Other
  { id: 'golf', name: 'Golf', category: 'Other', venueTypes: ['Field'], isTeamSport: false },
  { id: 'skateboarding', name: 'Skateboarding', category: 'Other', venueTypes: ['Park'], isTeamSport: false },
  { id: 'yoga', name: 'Yoga', category: 'Other', venueTypes: ['Studio', 'Park'], isTeamSport: false },
  { id: 'dance', name: 'Dance', category: 'Other', venueTypes: ['Studio'], isTeamSport: false },
];

const sportCategories = {
  'Court Sports': ['Tennis', 'Basketball', 'Badminton', 'Squash', 'Volleyball'],
  'Field Sports': ['Soccer', 'Cricket', 'Baseball', 'American Football'],
  'Water Sports': ['Swimming', 'Surfing', 'Kayaking', 'Sailing'],
  'Fitness': ['Running', 'Cycling', 'Hiking', 'Gym workouts'],
  'Indoor': ['Table Tennis', 'Bowling', 'Rock Climbing', 'Martial Arts'],
  'Other': ['Golf', 'Skateboarding', 'Yoga', 'Dance']
};

// Get all sports
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: sportsData
  });
});

// Get sports by category
router.get('/categories', (req, res) => {
  res.json({
    success: true,
    data: sportCategories
  });
});

// Get sports by category name
router.get('/categories/:category', (req, res) => {
  const { category } = req.params;
  const categoryName = decodeURIComponent(category);

  if (!sportCategories[categoryName]) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  const categorySports = sportsData.filter(sport => sport.category === categoryName);

  res.json({
    success: true,
    data: {
      category: categoryName,
      sports: categorySports
    }
  });
});

// Get sport by ID
router.get('/:sportId', (req, res) => {
  const { sportId } = req.params;
  const sport = sportsData.find(s => s.id === sportId);

  if (!sport) {
    return res.status(404).json({
      success: false,
      message: 'Sport not found'
    });
  }

  res.json({
    success: true,
    data: sport
  });
});

// Search sports
router.get('/search/:query', (req, res) => {
  const { query } = req.params;
  const searchTerm = query.toLowerCase();

  const matchingSports = sportsData.filter(sport =>
    sport.name.toLowerCase().includes(searchTerm) ||
    sport.category.toLowerCase().includes(searchTerm)
  );

  res.json({
    success: true,
    data: matchingSports,
    count: matchingSports.length
  });
});

module.exports = router;
const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const User = require('../models/User');
require('dotenv').config();

// Sample venue data for Istanbul with 5 sports: padel, kitesurf, wavesurf, cycling, basketball
const istanbulVenues = [
  // PADEL VENUES
  {
    name: 'Padel Club Nişantaşı',
    description: 'Premium padel courts in the heart of Nişantaşı with professional coaching and equipment rental.',
    location: {
      city: 'Istanbul',
      district: 'Şişli',
      neighborhood: 'Nişantaşı',
      address: 'Valikonağı Caddesi, Nişantaşı Mahallesi, Şişli',
      coordinates: {
        latitude: 41.0501,
        longitude: 28.9913
      },
      nearbyTransport: [
        { type: 'metro', name: 'Osmanbey Metro', distanceMinutes: 5 },
        { type: 'bus', name: 'Valikonağı Bus Stop', distanceMinutes: 2 }
      ]
    },
    sports: ['padel'],
    facilities: [{
      name: 'Professional Padel Court 1',
      capacity: 4,
      pricePerHour: 150,
      equipment: [
        { item: 'Padel Rackets', included: false, rentalPrice: 25 },
        { item: 'Padel Balls', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'lockers', 'parking', 'wifi', 'refreshments', 'equipment_rental', 'coaching', 'lighting']
    }, {
      name: 'Professional Padel Court 2',
      capacity: 4,
      pricePerHour: 150,
      equipment: [
        { item: 'Padel Rackets', included: false, rentalPrice: 25 },
        { item: 'Padel Balls', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'lockers', 'parking', 'wifi', 'refreshments', 'equipment_rental', 'coaching', 'lighting']
    }],
    operatingHours: [
      { day: 'monday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'tuesday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'wednesday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'thursday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'friday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'saturday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'sunday', open: '08:00', close: '22:00', isClosed: false }
    ],
    pricing: {
      basePrice: 150,
      peakHours: [
        { start: '18:00', end: '21:00', multiplier: 1.5 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800', caption: 'Professional Padel Court', isPrimary: true }
    ],
    contact: {
      phone: '+905551234567',
      email: 'info@padelclubni.com',
      website: 'https://padelclub-nisantasi.com'
    },
    rating: { average: 4.5, count: 28 },
    status: 'active',
    featured: true
  },

  {
    name: 'Bebek Padel Center',
    description: 'Scenic padel courts with Bosphorus view in upscale Bebek district.',
    location: {
      city: 'Istanbul',
      district: 'Beşiktaş',
      neighborhood: 'Bebek',
      address: 'Bebek Sahili, Beşiktaş',
      coordinates: {
        latitude: 41.0751,
        longitude: 29.0431
      },
      nearbyTransport: [
        { type: 'bus', name: 'Bebek Bus Stop', distanceMinutes: 3 }
      ]
    },
    sports: ['padel'],
    facilities: [{
      name: 'Bosphorus View Court',
      capacity: 4,
      pricePerHour: 200,
      equipment: [
        { item: 'Professional Padel Rackets', included: false, rentalPrice: 30 },
        { item: 'Premium Padel Balls', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'parking', 'wifi', 'refreshments', 'equipment_rental', 'lighting', 'spectator_seating']
    }],
    operatingHours: [
      { day: 'monday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'tuesday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'wednesday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'thursday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'friday', open: '08:00', close: '23:00', isClosed: false },
      { day: 'saturday', open: '09:00', close: '23:00', isClosed: false },
      { day: 'sunday', open: '09:00', close: '22:00', isClosed: false }
    ],
    pricing: {
      basePrice: 200,
      peakHours: [
        { start: '17:00', end: '20:00', multiplier: 1.3 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800', caption: 'Court with Bosphorus View', isPrimary: true }
    ],
    contact: {
      phone: '+905552345678',
      email: 'contact@bebekpadel.com'
    },
    rating: { average: 4.7, count: 15 },
    status: 'active'
  },

  // KITESURF VENUES
  {
    name: 'Kilyos Kitesurf School',
    description: 'Professional kitesurf instruction and equipment rental on Kilyos Beach with perfect wind conditions.',
    location: {
      city: 'Istanbul',
      district: 'Sarıyer',
      neighborhood: 'Kilyos',
      address: 'Kilyos Sahili, Sarıyer',
      coordinates: {
        latitude: 41.2284,
        longitude: 29.0464
      },
      nearbyTransport: [
        { type: 'bus', name: 'Kilyos Beach Bus', distanceMinutes: 5 }
      ]
    },
    sports: ['kitesurf'],
    facilities: [{
      name: 'Kitesurf Launch Area',
      capacity: 8,
      pricePerHour: 120,
      equipment: [
        { item: 'Kite (9-14m)', included: false, rentalPrice: 80 },
        { item: 'Board', included: false, rentalPrice: 40 },
        { item: 'Harness', included: false, rentalPrice: 20 },
        { item: 'Wetsuit', included: false, rentalPrice: 30 }
      ],
      amenities: ['changing_rooms', 'showers', 'equipment_rental', 'coaching', 'first_aid', 'parking']
    }],
    operatingHours: [
      { day: 'monday', open: '09:00', close: '18:00', isClosed: false },
      { day: 'tuesday', open: '09:00', close: '18:00', isClosed: false },
      { day: 'wednesday', open: '09:00', close: '18:00', isClosed: false },
      { day: 'thursday', open: '09:00', close: '18:00', isClosed: false },
      { day: 'friday', open: '09:00', close: '19:00', isClosed: false },
      { day: 'saturday', open: '08:00', close: '19:00', isClosed: false },
      { day: 'sunday', open: '08:00', close: '19:00', isClosed: false }
    ],
    pricing: {
      basePrice: 120,
      peakHours: [
        { start: '12:00', end: '16:00', multiplier: 1.2 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800', caption: 'Kilyos Beach Kitesurf', isPrimary: true }
    ],
    contact: {
      phone: '+905553456789',
      email: 'info@kilyoskitesurf.com',
      website: 'https://kilyoskitesurf.com'
    },
    rating: { average: 4.4, count: 22 },
    status: 'active',
    featured: true
  },

  // WAVESURF VENUES
  {
    name: 'Şile Surf Point',
    description: 'Authentic wave surfing experience on the Black Sea coast with professional instruction.',
    location: {
      city: 'Istanbul',
      district: 'Şile',
      neighborhood: 'Şile Merkez',
      address: 'Şile Sahili, Şile',
      coordinates: {
        latitude: 41.1769,
        longitude: 29.6108
      },
      nearbyTransport: [
        { type: 'bus', name: 'Şile Terminal', distanceMinutes: 10 }
      ]
    },
    sports: ['wavesurf'],
    facilities: [{
      name: 'Surf Beach Access',
      capacity: 12,
      pricePerHour: 100,
      equipment: [
        { item: 'Surfboard (Longboard)', included: false, rentalPrice: 60 },
        { item: 'Surfboard (Shortboard)', included: false, rentalPrice: 60 },
        { item: 'Wetsuit (Full)', included: false, rentalPrice: 40 },
        { item: 'Surf Leash', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'equipment_rental', 'coaching', 'first_aid', 'refreshments']
    }],
    operatingHours: [
      { day: 'monday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'tuesday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'wednesday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'thursday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'friday', open: '08:00', close: '19:00', isClosed: false },
      { day: 'saturday', open: '07:00', close: '19:00', isClosed: false },
      { day: 'sunday', open: '07:00', close: '19:00', isClosed: false }
    ],
    pricing: {
      basePrice: 100,
      peakHours: [
        { start: '10:00', end: '14:00', multiplier: 1.3 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800', caption: 'Wave Surfing at Şile', isPrimary: true }
    ],
    contact: {
      phone: '+905554567890',
      email: 'waves@silesurfpoint.com'
    },
    rating: { average: 4.2, count: 18 },
    status: 'active'
  },

  // CYCLING VENUES
  {
    name: 'Belgrad Forest Bike Trails',
    description: 'Mountain bike trails and road cycling routes through the historic Belgrad Forest.',
    location: {
      city: 'Istanbul',
      district: 'Sarıyer',
      neighborhood: 'Bahçeköy',
      address: 'Belgrad Ormanı Giriş, Bahçeköy',
      coordinates: {
        latitude: 41.1689,
        longitude: 28.9856
      },
      nearbyTransport: [
        { type: 'bus', name: 'Bahçeköy Bus Station', distanceMinutes: 5 }
      ]
    },
    sports: ['cycling'],
    facilities: [{
      name: 'Mountain Bike Trail Access',
      capacity: 20,
      pricePerHour: 40,
      equipment: [
        { item: 'Mountain Bike', included: false, rentalPrice: 50 },
        { item: 'Road Bike', included: false, rentalPrice: 60 },
        { item: 'Helmet', included: true, rentalPrice: 0 },
        { item: 'Bike Lock', included: true, rentalPrice: 0 }
      ],
      amenities: ['equipment_rental', 'first_aid', 'refreshments', 'parking', 'coaching']
    }],
    operatingHours: [
      { day: 'monday', open: '06:00', close: '19:00', isClosed: false },
      { day: 'tuesday', open: '06:00', close: '19:00', isClosed: false },
      { day: 'wednesday', open: '06:00', close: '19:00', isClosed: false },
      { day: 'thursday', open: '06:00', close: '19:00', isClosed: false },
      { day: 'friday', open: '06:00', close: '20:00', isClosed: false },
      { day: 'saturday', open: '06:00', close: '20:00', isClosed: false },
      { day: 'sunday', open: '06:00', close: '20:00', isClosed: false }
    ],
    pricing: {
      basePrice: 40,
      peakHours: [
        { start: '16:00', end: '19:00', multiplier: 1.2 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', caption: 'Forest Cycling Trails', isPrimary: true }
    ],
    contact: {
      phone: '+905555678901',
      email: 'info@belgradcycling.com'
    },
    rating: { average: 4.6, count: 35 },
    status: 'active',
    featured: true
  },

  {
    name: 'Princes Islands Bike Tours',
    description: 'Scenic cycling tours around Büyükada and Heybeliada with bike rental service.',
    location: {
      city: 'Istanbul',
      district: 'Kartal',
      neighborhood: 'Büyükada',
      address: 'Büyükada İskele Meydanı',
      coordinates: {
        latitude: 40.8601,
        longitude: 29.1249
      },
      nearbyTransport: [
        { type: 'ferry', name: 'Büyükada Ferry Terminal', distanceMinutes: 2 }
      ]
    },
    sports: ['cycling'],
    facilities: [{
      name: 'Island Bike Tours',
      capacity: 15,
      pricePerHour: 35,
      equipment: [
        { item: 'City Bike', included: false, rentalPrice: 25 },
        { item: 'E-Bike', included: false, rentalPrice: 45 },
        { item: 'Helmet', included: true, rentalPrice: 0 }
      ],
      amenities: ['equipment_rental', 'refreshments', 'coaching']
    }],
    operatingHours: [
      { day: 'monday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'tuesday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'wednesday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'thursday', open: '08:00', close: '18:00', isClosed: false },
      { day: 'friday', open: '08:00', close: '19:00', isClosed: false },
      { day: 'saturday', open: '08:00', close: '19:00', isClosed: false },
      { day: 'sunday', open: '08:00', close: '19:00', isClosed: false }
    ],
    pricing: {
      basePrice: 35,
      peakHours: [
        { start: '14:00', end: '17:00', multiplier: 1.2 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1502744688674-c619d1586c9e?w=800', caption: 'Island Cycling Tour', isPrimary: true }
    ],
    contact: {
      phone: '+905556789012',
      email: 'tours@islandsbike.com'
    },
    rating: { average: 4.3, count: 42 },
    status: 'active'
  },

  // BASKETBALL VENUES
  {
    name: 'Beşiktaş Sports Complex',
    description: 'Professional indoor basketball courts with full amenities in central Beşiktaş.',
    location: {
      city: 'Istanbul',
      district: 'Beşiktaş',
      neighborhood: 'Beşiktaş',
      address: 'Barbaros Bulvarı, Beşiktaş',
      coordinates: {
        latitude: 41.0425,
        longitude: 29.0108
      },
      nearbyTransport: [
        { type: 'metro', name: 'Beşiktaş Metro', distanceMinutes: 3 },
        { type: 'ferry', name: 'Beşiktaş Ferry Pier', distanceMinutes: 5 }
      ]
    },
    sports: ['basketball'],
    facilities: [{
      name: 'Professional Basketball Court A',
      capacity: 10,
      pricePerHour: 180,
      equipment: [
        { item: 'Basketballs', included: true, rentalPrice: 0 },
        { item: 'Training Bibs', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'lockers', 'air_conditioning', 'sound_system', 'spectator_seating', 'parking', 'wifi']
    }, {
      name: 'Professional Basketball Court B',
      capacity: 10,
      pricePerHour: 180,
      equipment: [
        { item: 'Basketballs', included: true, rentalPrice: 0 },
        { item: 'Training Bibs', included: true, rentalPrice: 0 }
      ],
      amenities: ['changing_rooms', 'showers', 'lockers', 'air_conditioning', 'sound_system', 'spectator_seating', 'parking', 'wifi']
    }],
    operatingHours: [
      { day: 'monday', open: '06:00', close: '23:00', isClosed: false },
      { day: 'tuesday', open: '06:00', close: '23:00', isClosed: false },
      { day: 'wednesday', open: '06:00', close: '23:00', isClosed: false },
      { day: 'thursday', open: '06:00', close: '23:00', isClosed: false },
      { day: 'friday', open: '06:00', close: '23:00', isClosed: false },
      { day: 'saturday', open: '08:00', close: '22:00', isClosed: false },
      { day: 'sunday', open: '08:00', close: '22:00', isClosed: false }
    ],
    pricing: {
      basePrice: 180,
      peakHours: [
        { start: '18:00', end: '21:00', multiplier: 1.4 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800', caption: 'Professional Basketball Court', isPrimary: true }
    ],
    contact: {
      phone: '+905557890123',
      email: 'info@besiktasbasketball.com',
      website: 'https://besiktas-sports.com'
    },
    rating: { average: 4.8, count: 67 },
    status: 'active',
    featured: true
  },

  {
    name: 'Kadıköy Street Basketball',
    description: 'Outdoor street basketball courts in vibrant Kadıköy with city atmosphere.',
    location: {
      city: 'Istanbul',
      district: 'Kadıköy',
      neighborhood: 'Moda',
      address: 'Moda Sahili, Kadıköy',
      coordinates: {
        latitude: 40.9833,
        longitude: 29.0167
      },
      nearbyTransport: [
        { type: 'ferry', name: 'Kadıköy Ferry Terminal', distanceMinutes: 8 },
        { type: 'metro', name: 'Kadıköy Metro', distanceMinutes: 10 }
      ]
    },
    sports: ['basketball'],
    facilities: [{
      name: 'Street Basketball Court 1',
      capacity: 10,
      pricePerHour: 60,
      equipment: [
        { item: 'Basketballs', included: true, rentalPrice: 0 }
      ],
      amenities: ['lighting', 'first_aid']
    }, {
      name: 'Street Basketball Court 2',
      capacity: 10,
      pricePerHour: 60,
      equipment: [
        { item: 'Basketballs', included: true, rentalPrice: 0 }
      ],
      amenities: ['lighting', 'first_aid']
    }],
    operatingHours: [
      { day: 'monday', open: '06:00', close: '22:00', isClosed: false },
      { day: 'tuesday', open: '06:00', close: '22:00', isClosed: false },
      { day: 'wednesday', open: '06:00', close: '22:00', isClosed: false },
      { day: 'thursday', open: '06:00', close: '22:00', isClosed: false },
      { day: 'friday', open: '06:00', close: '22:00', isClosed: false },
      { day: 'saturday', open: '07:00', close: '23:00', isClosed: false },
      { day: 'sunday', open: '07:00', close: '23:00', isClosed: false }
    ],
    pricing: {
      basePrice: 60,
      peakHours: [
        { start: '17:00', end: '20:00', multiplier: 1.3 }
      ]
    },
    images: [
      { url: 'https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4?w=800', caption: 'Street Basketball Courts', isPrimary: true }
    ],
    contact: {
      phone: '+905558901234',
      email: 'streetball@kadikoy.com'
    },
    rating: { average: 4.1, count: 25 },
    status: 'active'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sportsbuddy', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('🔗 Connected to MongoDB');

    // Create a default owner user if it doesn't exist
    let owner = await User.findOne({ email: 'venueowner@sportsbuddy.com' });

    if (!owner) {
      owner = new User({
        firebaseUid: 'venue-owner-firebase-uid-123',
        name: 'Istanbul Venue Owner',
        email: 'venueowner@sportsbuddy.com',
        age: 35,
        bio: 'Sports venue owner in Istanbul',
        location: {
          type: 'Point',
          coordinates: [28.9784, 41.0082], // [longitude, latitude] for GeoJSON
          city: 'Istanbul',
          address: 'Venue Owner Location, Istanbul'
        },
        sports: [
          {
            sportId: 'padel',
            sportName: 'Padel',
            skillLevel: 'Advanced',
            category: 'Court Sports'
          },
          {
            sportId: 'basketball',
            sportName: 'Basketball',
            skillLevel: 'Intermediate',
            category: 'Court Sports'
          }
        ],
        isActive: true,
        isVerified: true
      });

      await owner.save();
      console.log('✅ Created default venue owner');
    }

    // Clear existing venues for Istanbul
    await Venue.deleteMany({ 'location.city': 'Istanbul' });
    console.log('🗑️  Cleared existing Istanbul venues');

    // Add owner ID to all venues
    const venuesWithOwner = istanbulVenues.map(venue => ({
      ...venue,
      owner: owner._id
    }));

    // Insert venue data
    const insertedVenues = await Venue.insertMany(venuesWithOwner);
    console.log(`✅ Inserted ${insertedVenues.length} venues for Istanbul`);

    // Display summary
    console.log('\n📊 VENUE SUMMARY:');
    const sportCounts = {};
    insertedVenues.forEach(venue => {
      venue.sports.forEach(sport => {
        sportCounts[sport] = (sportCounts[sport] || 0) + 1;
      });
    });

    Object.entries(sportCounts).forEach(([sport, count]) => {
      console.log(`   ${sport.toUpperCase()}: ${count} venues`);
    });

    console.log('\n🏟️  VENUES BY DISTRICT:');
    const districtCounts = {};
    insertedVenues.forEach(venue => {
      const district = venue.location.district;
      districtCounts[district] = (districtCounts[district] || 0) + 1;
    });

    Object.entries(districtCounts).forEach(([district, count]) => {
      console.log(`   ${district}: ${count} venues`);
    });

    console.log('\n🎯 SEED COMPLETED SUCCESSFULLY!');
    console.log('   You can now:');
    console.log('   • Start the backend server: npm start');
    console.log('   • Test API endpoints at http://localhost:3000/api/venues');
    console.log('   • Filter by sport: ?sport=padel');
    console.log('   • Filter by district: ?district=Beşiktaş');
    console.log('   • Search by location: ?lat=41.0082&lng=28.9784&maxDistance=10');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, istanbulVenues };
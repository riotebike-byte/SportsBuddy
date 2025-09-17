# SportsBuddy 🏆

A React Native mobile application for finding sports partners and organizing activities. Connect with athletes in your area, discover new sports partners, and build an active community.

## Features

### Core Features
- **User Authentication**: Firebase-based secure registration and login
- **Profile Management**: Complete profile setup with sports, skills, and preferences
- **Smart Matching**: Location and preference-based partner matching
- **Real-time Messaging**: In-app chat system for matched users
- **Sports Discovery**: Swipe-based interface to discover potential partners
- **Multi-sport Support**: 20+ sports across 6 categories

### Sports Categories
- **Court Sports**: Tennis, Basketball, Badminton, Squash, Volleyball
- **Field Sports**: Soccer, Cricket, Baseball, American Football
- **Water Sports**: Swimming, Surfing, Kayaking, Sailing
- **Fitness**: Running, Cycling, Hiking, Gym workouts
- **Indoor**: Table Tennis, Bowling, Rock Climbing, Martial Arts
- **Other**: Golf, Skateboarding, Yoga, Dance

### Key Capabilities
- GPS-based location matching
- Skill level compatibility
- Real-time notifications
- Safety features (report/block users)
- Activity scheduling
- Venue suggestions

## Tech Stack

### Frontend (React Native)
- **Framework**: Expo SDK
- **Navigation**: React Navigation v6
- **State Management**: Redux Toolkit
- **UI Components**: React Native Elements
- **Gestures**: React Native Gesture Handler
- **Animations**: React Native Reanimated
- **Maps**: React Native Maps
- **Authentication**: Firebase Auth
- **Storage**: AsyncStorage

### Backend (Node.js)
- **Runtime**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **Real-time**: Socket.IO
- **Authentication**: Firebase Admin SDK
- **File Storage**: Cloudinary
- **Security**: Helmet, CORS, Rate Limiting

## Project Structure

```
SportsBuddy/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── common/
│   │   ├── auth/
│   │   ├── profile/
│   │   ├── matching/
│   │   └── messaging/
│   ├── screens/             # Screen components
│   │   ├── auth/
│   │   ├── onboarding/
│   │   ├── profile/
│   │   ├── home/
│   │   ├── messaging/
│   │   └── settings/
│   ├── navigation/          # Navigation configuration
│   ├── services/            # API and external services
│   ├── store/               # Redux store and slices
│   │   └── slices/
│   ├── utils/               # Utility functions
│   ├── types/               # TypeScript definitions
│   └── constants/           # App constants and configs
├── backend/
│   └── src/
│       ├── models/          # Database models
│       ├── routes/          # API routes
│       ├── middleware/      # Express middleware
│       ├── services/        # Business logic services
│       └── config/          # Configuration files
└── assets/                  # Static assets
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- MongoDB (local or cloud instance)
- Firebase project with Authentication enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SportsBuddy
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Configure Firebase**
   - Create a Firebase project
   - Enable Authentication with Email/Password
   - Download service account key
   - Update `src/services/authService.ts` with your config

5. **Configure Backend**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

6. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod

   # Or use MongoDB Atlas (cloud)
   ```

7. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

8. **Start the Expo development server**
   ```bash
   # In the root directory
   npm start
   ```

### Running the App

- **iOS Simulator**: Press `i` in the terminal or use Expo Go app
- **Android Emulator**: Press `a` in the terminal or use Expo Go app
- **Physical Device**: Scan QR code with Expo Go app

## Configuration

### Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Authentication with Email/Password provider
3. Generate a service account key for the backend
4. Update the Firebase config in `src/services/authService.ts`

### Environment Variables

**Backend (.env)**
```env
MONGODB_URI=mongodb://localhost:27017/sportsbuddy
PORT=3000
NODE_ENV=development
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY="your-private-key"
```

### Database Setup
The app will automatically create the necessary MongoDB collections on first run. No manual database setup required.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/sync` - Sync user data
- `POST /api/auth/verify` - Verify token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/:id` - Get user by ID

### Matching
- `GET /api/matching/potential` - Get potential matches
- `POST /api/matching/like` - Like a user
- `POST /api/matching/pass` - Pass a user
- `GET /api/matching/matches` - Get user matches

### Messaging
- `GET /api/messaging/matches` - Get matches with messages
- `GET /api/messaging/matches/:id/messages` - Get messages for match
- `POST /api/messaging/matches/:id/messages` - Send message
- `PUT /api/messaging/matches/:id/read` - Mark messages as read

### Sports
- `GET /api/sports` - Get all sports
- `GET /api/sports/categories` - Get sport categories
- `GET /api/sports/categories/:category` - Get sports by category

## Features Implementation Status

### ✅ Completed (MVP)
- User authentication and registration
- Profile creation and management
- Sports selection and skill levels
- Location-based matching
- Swipe-based discovery interface
- Real-time messaging system
- Match notifications
- Basic safety features

### 🚧 In Progress
- Advanced filtering options
- Meeting proposal system
- Venue integration
- Photo upload functionality
- Push notifications

### 📋 Planned
- User reviews and ratings
- Activity history
- Social features
- Group activities
- Event creation
- Payment integration
- Advanced analytics

## Development

### Code Style
- ESLint and Prettier configured
- TypeScript for type safety
- Component-based architecture
- Redux for state management

### Testing
```bash
# Run frontend tests
npm test

# Run backend tests
cd backend && npm test
```

### Building for Production

**Frontend**
```bash
# Build for iOS
expo build:ios

# Build for Android
expo build:android
```

**Backend**
```bash
cd backend
npm run build
npm start
```

## Security

- Firebase Authentication for secure user management
- JWT token validation
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Environment variable protection
- User data anonymization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## Troubleshooting

### Common Issues

**Firebase Connection Issues**
- Verify Firebase configuration
- Check service account permissions
- Ensure Authentication is enabled

**Metro Bundler Issues**
```bash
npx react-native start --reset-cache
```

**MongoDB Connection**
- Check MongoDB is running
- Verify connection string
- Check network connectivity

**Expo Development Issues**
```bash
expo doctor
expo install --fix
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, please contact [support@sportsbuddy.app](mailto:support@sportsbuddy.app) or create an issue in the repository.

## Acknowledgments

- React Native and Expo team
- Firebase team
- Open source community
- Beta testers and contributors

---

Built with ❤️ for the sports community
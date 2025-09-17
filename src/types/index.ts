export interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  bio: string;
  profilePhoto?: string;
  location: Location;
  sports: UserSport[];
  availability: Availability;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSport {
  sportId: string;
  sportName: string;
  skillLevel: SkillLevel;
  category: SportCategory;
}

export interface Sport {
  id: string;
  name: string;
  category: SportCategory;
  venueTypes: VenueType[];
  isTeamSport: boolean;
}

export interface Location {
  latitude: number;
  longitude: number;
  city: string;
  address?: string;
}

export interface Availability {
  weekdays: TimeSlot[];
  weekends: TimeSlot[];
  timezone: string;
}

export interface TimeSlot {
  start: string; // HH:mm format
  end: string;   // HH:mm format
}

export interface UserPreferences {
  maxDistance: number; // in kilometers
  ageRange: {
    min: number;
    max: number;
  };
  skillLevels: SkillLevel[];
}

export interface Match {
  id: string;
  users: [string, string]; // user IDs
  matchedAt: Date;
  status: MatchStatus;
  commonSports: string[];
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  read: boolean;
}

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  location: Location;
  sports: string[];
  facilities: string[];
  rating: number;
  priceRange: PriceRange;
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SportCategory =
  | 'Court Sports'
  | 'Field Sports'
  | 'Water Sports'
  | 'Fitness'
  | 'Indoor'
  | 'Other';

export type VenueType =
  | 'Court'
  | 'Field'
  | 'Beach'
  | 'Gym'
  | 'Park'
  | 'Pool'
  | 'Track'
  | 'Studio';

export type MatchStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export type PriceRange = 'Free' | 'Budget' | 'Moderate' | 'Premium';

export interface AuthUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface FilterOptions {
  sports: string[];
  skillLevels: SkillLevel[];
  maxDistance: number;
  ageRange: {
    min: number;
    max: number;
  };
}
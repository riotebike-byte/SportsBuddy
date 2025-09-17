export interface Venue {
  id: string;
  name: string;
  description: string;
  type: VenueType;
  location: VenueLocation;
  sports: VenueSport[];
  amenities: Amenity[];
  photos: string[];
  rating: number;
  reviewCount: number;
  priceRange: PriceRange;
  operatingHours: OperatingHours;
  contact: ContactInfo;
  policies: VenuePolicy[];
  isVerified: boolean;
  isPartner: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface VenueSport {
  sportId: string;
  sportName: string;
  facilities: SportFacility[];
  pricePerHour: number;
  currency: string;
  equipment: EquipmentOption[];
}

export interface SportFacility {
  id: string;
  name: string;
  type: FacilityType;
  capacity: number;
  isIndoor: boolean;
  surface: SurfaceType;
  dimensions?: FacilityDimensions;
  features: string[];
  photos: string[];
  pricePerHour: number;
  availability: FacilityAvailability[];
}

export interface FacilityDimensions {
  length: number;
  width: number;
  height?: number;
  unit: 'meters' | 'feet';
}

export interface FacilityAvailability {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  timeSlots: TimeSlot[];
  isAvailable: boolean;
  specialPricing?: number;
}

export interface TimeSlot {
  startTime: string; // HH:mm format
  endTime: string;
  isAvailable: boolean;
  price: number;
  bookingId?: string;
}

export interface Booking {
  id: string;
  venueId: string;
  facilityId: string;
  userId: string;
  sport: string;
  date: Date;
  startTime: string;
  endTime: string;
  duration: number; // in minutes
  totalPrice: number;
  currency: string;
  status: BookingStatus;
  players: BookingPlayer[];
  maxPlayers: number;
  isPublic: boolean;
  skillLevelRequired?: SkillLevel;
  equipment: BookedEquipment[];
  notes?: string;
  cancellationPolicy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingPlayer {
  userId: string;
  name: string;
  skillLevel: SkillLevel;
  status: PlayerStatus;
  joinedAt: Date;
}

export interface BookedEquipment {
  itemId: string;
  name: string;
  quantity: number;
  pricePerItem: number;
}

export interface EquipmentOption {
  id: string;
  name: string;
  category: EquipmentCategory;
  description?: string;
  pricePerHour: number;
  pricePerDay?: number;
  isAvailable: boolean;
  quantity: number;
  photos: string[];
}

export interface VenueLocation {
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  coordinates: [number, number]; // [longitude, latitude]
  accessInstructions?: string;
  parkingInfo?: string;
  publicTransport?: string[];
}

export interface ContactInfo {
  phone?: string;
  email?: string;
  website?: string;
  socialMedia?: SocialMediaLinks;
}

export interface SocialMediaLinks {
  instagram?: string;
  facebook?: string;
  twitter?: string;
}

export interface Amenity {
  id: string;
  name: string;
  category: AmenityCategory;
  description?: string;
  isIncluded: boolean;
  additionalCost?: number;
  icon: string;
}

export interface OperatingHours {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
  holidays?: HolidaySchedule[];
}

export interface DaySchedule {
  isOpen: boolean;
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  breaks?: TimeBreak[];
}

export interface TimeBreak {
  startTime: string;
  endTime: string;
  reason: string;
}

export interface HolidaySchedule {
  date: Date;
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
  note?: string;
}

export interface VenuePolicy {
  type: PolicyType;
  title: string;
  description: string;
  isRequired: boolean;
}

export interface VenueReview {
  id: string;
  venueId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  title?: string;
  content: string;
  photos?: string[];
  sport?: string;
  facilityId?: string;
  visitDate: Date;
  createdAt: Date;
  updatedAt: Date;
  response?: VenueResponse;
  isVerified: boolean;
}

export interface VenueResponse {
  content: string;
  respondedAt: Date;
  respondedBy: string;
}

// Tournament and League Types
export interface Tournament {
  id: string;
  name: string;
  description: string;
  sport: string;
  venueId?: string;
  organizerId: string;
  format: TournamentFormat;
  type: TournamentType;
  skillLevel: SkillLevel[];
  maxParticipants: number;
  currentParticipants: number;
  entryFee: number;
  currency: string;
  prizes: Prize[];
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date;
  status: TournamentStatus;
  rules: string;
  schedule: TournamentMatch[];
  participants: TournamentParticipant[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TournamentParticipant {
  userId: string;
  name: string;
  skillLevel: SkillLevel;
  registeredAt: Date;
  status: ParticipantStatus;
  seed?: number;
}

export interface TournamentMatch {
  id: string;
  tournamentId: string;
  round: number;
  matchNumber: number;
  player1Id?: string;
  player2Id?: string;
  scheduledTime?: Date;
  venueId?: string;
  facilityId?: string;
  status: MatchStatus;
  score?: MatchScore;
  winnerId?: string;
  notes?: string;
}

export interface MatchScore {
  player1Score: number[];
  player2Score: number[];
  format: ScoreFormat;
}

export interface Prize {
  position: number;
  amount?: number;
  description: string;
  type: PrizeType;
}

// Enums
export type VenueType =
  | 'Sports Complex'
  | 'Tennis Club'
  | 'Golf Course'
  | 'Fitness Center'
  | 'Swimming Pool'
  | 'Basketball Court'
  | 'Soccer Field'
  | 'Baseball Diamond'
  | 'Volleyball Court'
  | 'Badminton Court'
  | 'Squash Court'
  | 'Racquetball Court'
  | 'Bowling Alley'
  | 'Ice Rink'
  | 'Rock Climbing Gym'
  | 'Martial Arts Dojo'
  | 'Yoga Studio'
  | 'Dance Studio'
  | 'Multi-Purpose Facility';

export type FacilityType =
  | 'Court'
  | 'Field'
  | 'Pool'
  | 'Track'
  | 'Gym'
  | 'Studio'
  | 'Rink'
  | 'Alley'
  | 'Range';

export type SurfaceType =
  | 'Grass'
  | 'Clay'
  | 'Hard Court'
  | 'Artificial Turf'
  | 'Wood'
  | 'Rubber'
  | 'Concrete'
  | 'Sand'
  | 'Water'
  | 'Ice'
  | 'Carpet';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'no_show';

export type PlayerStatus =
  | 'pending'
  | 'confirmed'
  | 'declined'
  | 'cancelled';

export type EquipmentCategory =
  | 'Rackets'
  | 'Balls'
  | 'Protective Gear'
  | 'Fitness Equipment'
  | 'Accessories'
  | 'Apparel';

export type AmenityCategory =
  | 'Facilities'
  | 'Services'
  | 'Equipment'
  | 'Food & Beverage'
  | 'Parking'
  | 'Accessibility';

export type PolicyType =
  | 'cancellation'
  | 'payment'
  | 'conduct'
  | 'safety'
  | 'equipment'
  | 'dress_code';

export type TournamentFormat =
  | 'single_elimination'
  | 'double_elimination'
  | 'round_robin'
  | 'swiss'
  | 'ladder';

export type TournamentType =
  | 'singles'
  | 'doubles'
  | 'mixed_doubles'
  | 'team';

export type TournamentStatus =
  | 'draft'
  | 'open'
  | 'full'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type ParticipantStatus =
  | 'registered'
  | 'confirmed'
  | 'withdrawn'
  | 'disqualified';

export type MatchStatus =
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'walkover'
  | 'cancelled';

export type ScoreFormat =
  | 'tennis'
  | 'table_tennis'
  | 'badminton'
  | 'squash'
  | 'time_based'
  | 'points';

export type PrizeType =
  | 'cash'
  | 'trophy'
  | 'medal'
  | 'merchandise'
  | 'voucher';

export type PriceRange = 'Budget' | 'Moderate' | 'Premium' | 'Luxury';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
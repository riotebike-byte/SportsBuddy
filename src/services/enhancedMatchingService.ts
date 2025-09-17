import { User, Match, FilterOptions, Booking } from '../types';
import { Venue, Tournament } from '../types/venue';
import { apiService } from './apiService';

export interface AdvancedFilterOptions extends FilterOptions {
  playStyle?: PlayStyle[];
  availability?: TimePreference[];
  venuePreferences?: VenuePreference[];
  groupSize?: GroupSizePreference;
  competitiveLevel?: CompetitiveLevel;
  priceRange?: PriceRangeFilter;
  pastPartners?: boolean; // Include players they've played with before
  verifiedOnly?: boolean;
  hasReviews?: boolean;
  minRating?: number;
}

export interface PlayStyle {
  style: 'Casual' | 'Competitive' | 'Social' | 'Training' | 'Tournament';
  weight: number; // 1-5 importance
}

export interface TimePreference {
  dayOfWeek: number; // 0-6
  timeSlots: string[]; // ['morning', 'afternoon', 'evening']
  preference: number; // 1-5
}

export interface VenuePreference {
  venueType: string;
  maxDistance: number;
  amenities: string[];
  priceImportance: number; // 1-5
}

export interface GroupSizePreference {
  preferred: number;
  acceptable: number[];
}

export interface CompetitiveLevel {
  level: 'Recreational' | 'Competitive' | 'Professional';
  importance: number; // 1-5
}

export interface PriceRangeFilter {
  min: number;
  max: number;
  currency: string;
  splitPreference: 'equal' | 'host_pays' | 'flexible';
}

export interface MatchCompatibility {
  overall: number;
  factors: {
    sports: number;
    skillLevel: number;
    location: number;
    schedule: number;
    playStyle: number;
    experience: number;
    social: number;
  };
  strengths: string[];
  concerns: string[];
}

export interface SmartRecommendation {
  user: User;
  compatibility: MatchCompatibility;
  suggestedActivity: ActivitySuggestion;
  mutualConnections: number;
  pastInteractions: number;
  confidence: number;
}

export interface ActivitySuggestion {
  type: 'match' | 'lesson' | 'tournament' | 'group_play';
  sport: string;
  venue?: Venue;
  timeSlot?: string;
  estimatedCost?: number;
  description: string;
}

export interface GameRecommendation {
  booking: Booking;
  reasons: string[];
  compatibility: number;
  costSavings: number;
  travelTime: number;
}

class EnhancedMatchingService {
  // Advanced matching algorithm inspired by Playtomic
  async getSmartRecommendations(
    userId: string,
    filters: AdvancedFilterOptions,
    limit: number = 10
  ): Promise<SmartRecommendation[]> {
    try {
      const currentUser = await this.getUserWithHistory(userId);
      const potentialMatches = await this.getPotentialMatches(userId, filters);

      const recommendations = await Promise.all(
        potentialMatches.map(async (user) => {
          const compatibility = await this.calculateAdvancedCompatibility(currentUser, user);
          const suggestion = await this.generateActivitySuggestion(currentUser, user);
          const mutualConnections = await this.getMutualConnections(userId, user.id);
          const pastInteractions = await this.getPastInteractions(userId, user.id);

          return {
            user,
            compatibility,
            suggestedActivity: suggestion,
            mutualConnections,
            pastInteractions,
            confidence: this.calculateConfidenceScore(compatibility, mutualConnections, pastInteractions),
          };
        })
      );

      return recommendations
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, limit);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get smart recommendations');
    }
  }

  // Find games that need players (Playtomic's core feature)
  async findOpenGames(
    userId: string,
    filters: AdvancedFilterOptions
  ): Promise<GameRecommendation[]> {
    try {
      const response = await apiService.get('/matching/open-games', { params: filters });
      const openBookings: Booking[] = response.data || [];

      const currentUser = await this.getUserWithHistory(userId);

      const recommendations = await Promise.all(
        openBookings.map(async (booking) => {
          const compatibility = await this.calculateGameCompatibility(currentUser, booking);
          const reasons = this.generateJoinReasons(currentUser, booking);
          const costSavings = this.calculateCostSavings(booking);
          const travelTime = await this.calculateTravelTime(currentUser.location, booking);

          return {
            booking,
            reasons,
            compatibility,
            costSavings,
            travelTime,
          };
        })
      );

      return recommendations
        .filter(rec => rec.compatibility > 0.6) // Only show good matches
        .sort((a, b) => b.compatibility - a.compatibility);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to find open games');
    }
  }

  // Advanced compatibility calculation
  private async calculateAdvancedCompatibility(
    user1: User,
    user2: User
  ): Promise<MatchCompatibility> {
    const factors = {
      sports: 0,
      skillLevel: 0,
      location: 0,
      schedule: 0,
      playStyle: 0,
      experience: 0,
      social: 0,
    };

    // Sports compatibility (25% weight)
    const commonSports = user1.sports.filter(s1 =>
      user2.sports.some(s2 => s2.sportId === s1.sportId)
    );
    factors.sports = (commonSports.length / Math.max(user1.sports.length, user2.sports.length)) * 100;

    // Skill level compatibility (20% weight)
    if (commonSports.length > 0) {
      const skillCompatibility = commonSports.reduce((acc, sport1) => {
        const sport2 = user2.sports.find(s => s.sportId === sport1.sportId);
        if (sport2) {
          const levels = ['Beginner', 'Intermediate', 'Advanced'];
          const diff = Math.abs(levels.indexOf(sport1.skillLevel) - levels.indexOf(sport2.skillLevel));
          return acc + Math.max(0, 100 - (diff * 33));
        }
        return acc;
      }, 0);
      factors.skillLevel = skillCompatibility / commonSports.length;
    }

    // Location compatibility (20% weight)
    const distance = this.calculateDistance(user1.location, user2.location);
    factors.location = Math.max(0, 100 - (distance / 1000 * 2)); // Decrease by 2 per km

    // Schedule compatibility (15% weight)
    factors.schedule = await this.calculateScheduleCompatibility(user1, user2);

    // Play style compatibility (10% weight)
    factors.playStyle = await this.calculatePlayStyleCompatibility(user1.id, user2.id);

    // Experience compatibility (5% weight)
    factors.experience = this.calculateExperienceCompatibility(user1, user2);

    // Social compatibility (5% weight)
    factors.social = await this.calculateSocialCompatibility(user1.id, user2.id);

    const overall = (
      factors.sports * 0.25 +
      factors.skillLevel * 0.20 +
      factors.location * 0.20 +
      factors.schedule * 0.15 +
      factors.playStyle * 0.10 +
      factors.experience * 0.05 +
      factors.social * 0.05
    );

    const strengths = this.identifyStrengths(factors);
    const concerns = this.identifyConcerns(factors);

    return {
      overall: Math.round(overall),
      factors,
      strengths,
      concerns,
    };
  }

  // Generate activity suggestions
  private async generateActivitySuggestion(
    user1: User,
    user2: User
  ): Promise<ActivitySuggestion> {
    const commonSports = user1.sports.filter(s1 =>
      user2.sports.some(s2 => s2.sportId === s1.sportId)
    );

    if (commonSports.length === 0) {
      return {
        type: 'lesson',
        sport: user1.sports[0]?.sportName || 'Tennis',
        description: 'Start with a lesson to learn together!',
      };
    }

    const sport = commonSports[0];
    const venue = await this.findOptimalVenue(user1, user2, sport.sportId);
    const timeSlot = await this.findOptimalTime(user1, user2);

    // Determine activity type based on skill levels
    const user1Skill = sport.skillLevel;
    const user2Skill = user2.sports.find(s => s.sportId === sport.sportId)?.skillLevel;

    let type: 'match' | 'lesson' | 'tournament' | 'group_play' = 'match';
    let description = `Play ${sport.sportName} together`;

    if (user1Skill === 'Beginner' || user2Skill === 'Beginner') {
      type = 'lesson';
      description = `Take a ${sport.sportName} lesson together to improve your skills`;
    } else if (user1Skill === 'Advanced' && user2Skill === 'Advanced') {
      type = 'tournament';
      description = `Consider entering a ${sport.sportName} tournament as doubles partners`;
    } else {
      type = 'group_play';
      description = `Join others for casual ${sport.sportName} games`;
    }

    return {
      type,
      sport: sport.sportName,
      venue,
      timeSlot,
      estimatedCost: venue ? await this.estimateCost(venue, sport.sportId) : undefined,
      description,
    };
  }

  // Tournament and league recommendations
  async getRecommendedTournaments(
    userId: string,
    sport?: string
  ): Promise<Tournament[]> {
    try {
      const user = await this.getUserWithHistory(userId);
      const filters: any = {
        skillLevels: user.sports.map(s => s.skillLevel),
        location: user.location,
      };

      if (sport) {
        filters.sport = sport;
      }

      const response = await apiService.get('/tournaments/recommended', { params: filters });
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get tournament recommendations');
    }
  }

  // Venue optimization
  async findOptimalVenue(user1: User, user2: User, sport: string): Promise<Venue | undefined> {
    try {
      // Find midpoint between users
      const midpoint = this.calculateMidpoint(user1.location, user2.location);

      const response = await apiService.get('/venues/search', {
        params: {
          lat: midpoint.coordinates[1],
          lng: midpoint.coordinates[0],
          sport,
          maxDistance: 10, // 10km radius
        }
      });

      const venues: Venue[] = response.data || [];

      // Score venues based on distance, rating, and price
      const scoredVenues = venues.map(venue => {
        const distanceScore = this.calculateVenueDistanceScore(venue, user1, user2);
        const qualityScore = venue.rating * 20; // Convert 5-star to 100 scale
        const priceScore = this.calculatePriceScore(venue);

        const totalScore = (distanceScore * 0.4) + (qualityScore * 0.4) + (priceScore * 0.2);

        return { venue, score: totalScore };
      });

      return scoredVenues.sort((a, b) => b.score - a.score)[0]?.venue;
    } catch (error) {
      return undefined;
    }
  }

  // Helper methods
  private async getUserWithHistory(userId: string): Promise<User> {
    const response = await apiService.get(`/users/${userId}/with-history`);
    return response.data;
  }

  private async getPotentialMatches(userId: string, filters: AdvancedFilterOptions): Promise<User[]> {
    const response = await apiService.get('/matching/advanced-potential', { params: filters });
    return response.data || [];
  }

  private calculateDistance(location1: any, location2: any): number {
    const [lon1, lat1] = location1.coordinates;
    const [lon2, lat2] = location2.coordinates;

    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  private calculateMidpoint(location1: any, location2: any): { coordinates: [number, number] } {
    const [lon1, lat1] = location1.coordinates;
    const [lon2, lat2] = location2.coordinates;

    return {
      coordinates: [(lon1 + lon2) / 2, (lat1 + lat2) / 2]
    };
  }

  private async calculateScheduleCompatibility(user1: User, user2: User): Promise<number> {
    // Simplified - in real app would compare detailed availability
    return Math.random() * 100; // Placeholder
  }

  private async calculatePlayStyleCompatibility(userId1: string, userId2: string): Promise<number> {
    // Would analyze play history, game types, intensity preferences
    return Math.random() * 100; // Placeholder
  }

  private calculateExperienceCompatibility(user1: User, user2: User): Promise<number> {
    // Compare games played, years playing, achievements
    const user1Experience = user1.stats?.totalGames || 0;
    const user2Experience = user2.stats?.totalGames || 0;

    const difference = Math.abs(user1Experience - user2Experience);
    const maxExperience = Math.max(user1Experience, user2Experience);

    return Promise.resolve(Math.max(0, 100 - (difference / maxExperience * 100)));
  }

  private async calculateSocialCompatibility(userId1: string, userId2: string): Promise<number> {
    // Would analyze mutual connections, communication style, etc.
    return Math.random() * 100; // Placeholder
  }

  private identifyStrengths(factors: any): string[] {
    const strengths: string[] = [];

    if (factors.sports > 80) strengths.push('Strong sport compatibility');
    if (factors.skillLevel > 80) strengths.push('Perfect skill level match');
    if (factors.location > 80) strengths.push('Lives nearby');
    if (factors.schedule > 80) strengths.push('Great schedule alignment');

    return strengths;
  }

  private identifyConcerns(factors: any): string[] {
    const concerns: string[] = [];

    if (factors.sports < 30) concerns.push('Limited sport overlap');
    if (factors.skillLevel < 30) concerns.push('Skill level mismatch');
    if (factors.location < 30) concerns.push('Long travel distance');
    if (factors.schedule < 30) concerns.push('Schedule conflicts');

    return concerns;
  }

  private async getMutualConnections(userId1: string, userId2: string): Promise<number> {
    const response = await apiService.get(`/social/mutual-connections/${userId1}/${userId2}`);
    return response.data?.count || 0;
  }

  private async getPastInteractions(userId1: string, userId2: string): Promise<number> {
    const response = await apiService.get(`/social/past-interactions/${userId1}/${userId2}`);
    return response.data?.count || 0;
  }

  private calculateConfidenceScore(
    compatibility: MatchCompatibility,
    mutualConnections: number,
    pastInteractions: number
  ): number {
    const baseScore = compatibility.overall;
    const socialBoost = Math.min(20, mutualConnections * 5); // Up to 20 points for mutual connections
    const experienceBoost = Math.min(10, pastInteractions * 2); // Up to 10 points for past interactions

    return Math.min(100, baseScore + socialBoost + experienceBoost);
  }

  private async calculateGameCompatibility(user: User, booking: Booking): Promise<number> {
    // Analyze if user would be a good fit for the open game
    let score = 0;

    // Sport compatibility
    const userPlaysThisSport = user.sports.some(s => s.sportName === booking.sport);
    if (!userPlaysThisSport) return 0;

    score += 30; // Base score for sport match

    // Skill level compatibility
    if (booking.skillLevelRequired) {
      const userSkill = user.sports.find(s => s.sportName === booking.sport)?.skillLevel;
      if (userSkill === booking.skillLevelRequired) {
        score += 25;
      } else {
        // Partial match for adjacent skill levels
        const levels = ['Beginner', 'Intermediate', 'Advanced'];
        const userIndex = levels.indexOf(userSkill || 'Beginner');
        const requiredIndex = levels.indexOf(booking.skillLevelRequired);
        if (Math.abs(userIndex - requiredIndex) === 1) {
          score += 10;
        }
      }
    } else {
      score += 15; // No skill requirement
    }

    // Time compatibility (simplified)
    score += 20; // Assume good time match

    // Location compatibility
    const distance = await this.calculateTravelTime(user.location, booking);
    if (distance < 15) score += 15; // Within 15 minutes
    else if (distance < 30) score += 10; // Within 30 minutes
    else if (distance < 60) score += 5; // Within 1 hour

    // Group size preference
    if (booking.players.length < booking.maxPlayers) {
      score += 10;
    }

    return Math.min(100, score);
  }

  private generateJoinReasons(user: User, booking: Booking): string[] {
    const reasons: string[] = [];

    reasons.push(`Play ${booking.sport} with ${booking.players.length} other${booking.players.length > 1 ? 's' : ''}`);

    const costPerPlayer = booking.totalPrice / booking.maxPlayers;
    const savings = booking.totalPrice - costPerPlayer;
    reasons.push(`Save $${savings.toFixed(0)} by splitting costs`);

    if (booking.skillLevelRequired) {
      reasons.push(`Perfect for ${booking.skillLevelRequired.toLowerCase()} level players`);
    }

    return reasons;
  }

  private calculateCostSavings(booking: Booking): number {
    const fullPrice = booking.totalPrice;
    const splitPrice = booking.totalPrice / booking.maxPlayers;
    return fullPrice - splitPrice;
  }

  private async calculateTravelTime(userLocation: any, booking: Booking): Promise<number> {
    // Simplified - would use actual routing API
    return Math.random() * 45 + 5; // 5-50 minutes
  }

  private calculateVenueDistanceScore(venue: Venue, user1: User, user2: User): number {
    const dist1 = this.calculateDistance(user1.location, venue.location);
    const dist2 = this.calculateDistance(user2.location, venue.location);
    const avgDistance = (dist1 + dist2) / 2;

    return Math.max(0, 100 - (avgDistance / 1000 * 5)); // Decrease by 5 per km
  }

  private calculatePriceScore(venue: Venue): number {
    // Convert price range to score (higher is better value)
    const priceScores = {
      'Budget': 100,
      'Moderate': 75,
      'Premium': 50,
      'Luxury': 25
    };

    return priceScores[venue.priceRange] || 50;
  }

  private async findOptimalTime(user1: User, user2: User): Promise<string | undefined> {
    // Would analyze both users' availability and find best overlap
    const commonTimes = ['morning', 'afternoon', 'evening'];
    return commonTimes[Math.floor(Math.random() * commonTimes.length)];
  }

  private async estimateCost(venue: Venue, sport: string): Promise<number> {
    const sportData = venue.sports.find(s => s.sportId === sport);
    return sportData?.pricePerHour || 50;
  }
}

export const enhancedMatchingService = new EnhancedMatchingService();
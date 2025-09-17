import { User, Match, FilterOptions } from '../types';
import { apiService } from './apiService';

export const matchingService = {
  async getPotentialMatches(filters: FilterOptions): Promise<User[]> {
    try {
      const response = await apiService.get('/matching/potential', { params: filters });
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch potential matches');
    }
  },

  async likeUser(userId: string): Promise<{ isMatch: boolean; match?: Match }> {
    try {
      const response = await apiService.post('/matching/like', { userId });
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to like user');
    }
  },

  async passUser(userId: string): Promise<void> {
    try {
      await apiService.post('/matching/pass', { userId });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to pass user');
    }
  },

  async getMatches(): Promise<Match[]> {
    try {
      const response = await apiService.get('/matching/matches');
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch matches');
    }
  },

  async undoLastAction(): Promise<User | null> {
    try {
      const response = await apiService.post('/matching/undo');
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to undo last action');
    }
  },

  async superLike(userId: string): Promise<{ isMatch: boolean; match?: Match }> {
    try {
      const response = await apiService.post('/matching/super-like', { userId });
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to super like user');
    }
  },

  async getMatchDetails(matchId: string): Promise<Match> {
    try {
      const response = await apiService.get(`/matching/matches/${matchId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch match details');
    }
  },

  async updateMatchPreferences(filters: FilterOptions): Promise<void> {
    try {
      await apiService.put('/matching/preferences', filters);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update match preferences');
    }
  },
};
import { User, Location, UserSport, Availability, UserPreferences } from '../types';
import { apiService } from './apiService';

export const userService = {
  async getUserProfile(userId: string): Promise<User> {
    try {
      const response = await apiService.get(`/users/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch user profile');
    }
  },

  async updateProfile(profileData: Partial<User>): Promise<User> {
    try {
      const response = await apiService.put('/users/profile', profileData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile');
    }
  },

  async uploadProfilePhoto(imageUri: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('photo', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile.jpg',
      } as any);

      const response = await fetch(`${apiService.baseURL}/users/photo`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${await apiService.getToken()}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to upload photo');
      }

      return data.photoUrl;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to upload photo');
    }
  },

  async updateLocation(location: Location): Promise<void> {
    try {
      await apiService.put('/users/location', { location });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update location');
    }
  },

  async updateSports(sports: UserSport[]): Promise<void> {
    try {
      await apiService.put('/users/sports', { sports });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update sports');
    }
  },

  async updateAvailability(availability: Availability): Promise<void> {
    try {
      await apiService.put('/users/availability', { availability });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update availability');
    }
  },

  async updatePreferences(preferences: UserPreferences): Promise<void> {
    try {
      await apiService.put('/users/preferences', { preferences });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update preferences');
    }
  },

  async searchUsers(query: string, filters?: any): Promise<User[]> {
    try {
      const response = await apiService.get('/users/search', {
        params: { query, ...filters }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to search users');
    }
  },

  async reportUser(userId: string, reason: string): Promise<void> {
    try {
      await apiService.post('/users/report', { userId, reason });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to report user');
    }
  },

  async blockUser(userId: string): Promise<void> {
    try {
      await apiService.post('/users/block', { userId });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to block user');
    }
  },
};
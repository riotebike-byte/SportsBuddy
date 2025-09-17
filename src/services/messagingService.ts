import { Message, Match } from '../types';
import { apiService } from './apiService';

export const messagingService = {
  async getMatches(): Promise<Match[]> {
    try {
      const response = await apiService.get('/messaging/matches');
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch matches');
    }
  },

  async getMessages(matchId: string): Promise<Message[]> {
    try {
      const response = await apiService.get(`/messaging/matches/${matchId}/messages`);
      return response.data || [];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch messages');
    }
  },

  async sendMessage(matchId: string, content: string): Promise<Message> {
    try {
      const response = await apiService.post(`/messaging/matches/${matchId}/messages`, {
        content
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send message');
    }
  },

  async markMessagesAsRead(matchId: string): Promise<void> {
    try {
      await apiService.put(`/messaging/matches/${matchId}/read`);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to mark messages as read');
    }
  },

  async deleteMessage(messageId: string): Promise<void> {
    try {
      await apiService.delete(`/messaging/messages/${messageId}`);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete message');
    }
  },

  async blockMatch(matchId: string): Promise<void> {
    try {
      await apiService.post(`/messaging/matches/${matchId}/block`);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to block match');
    }
  },

  async reportMatch(matchId: string, reason: string): Promise<void> {
    try {
      await apiService.post(`/messaging/matches/${matchId}/report`, { reason });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to report match');
    }
  },

  async getUnreadCount(): Promise<number> {
    try {
      const response = await apiService.get('/messaging/unread-count');
      return response.data?.count || 0;
    } catch (error: any) {
      return 0;
    }
  },
};
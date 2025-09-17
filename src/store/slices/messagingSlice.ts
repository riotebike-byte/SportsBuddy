import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Message, Match } from '../../types';
import { messagingService } from '../../services/messagingService';

interface MessagingState {
  conversations: Record<string, Message[]>;
  matches: Match[];
  isLoading: boolean;
  error: string | null;
}

const initialState: MessagingState = {
  conversations: {},
  matches: [],
  isLoading: false,
  error: null,
};

export const fetchMatches = createAsyncThunk(
  'messaging/fetchMatches',
  async () => {
    const matches = await messagingService.getMatches();
    return matches;
  }
);

export const fetchMessages = createAsyncThunk(
  'messaging/fetchMessages',
  async (matchId: string) => {
    const messages = await messagingService.getMessages(matchId);
    return { matchId, messages };
  }
);

export const sendMessage = createAsyncThunk(
  'messaging/sendMessage',
  async ({ matchId, content }: { matchId: string; content: string }) => {
    const message = await messagingService.sendMessage(matchId, content);
    return { matchId, message };
  }
);

export const markMessagesAsRead = createAsyncThunk(
  'messaging/markAsRead',
  async (matchId: string) => {
    await messagingService.markMessagesAsRead(matchId);
    return matchId;
  }
);

const messagingSlice = createSlice({
  name: 'messaging',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<{ matchId: string; message: Message }>) => {
      const { matchId, message } = action.payload;
      if (!state.conversations[matchId]) {
        state.conversations[matchId] = [];
      }
      state.conversations[matchId].push(message);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMatches.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMatches.fulfilled, (state, action) => {
        state.isLoading = false;
        state.matches = action.payload;
      })
      .addCase(fetchMatches.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch matches';
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        const { matchId, messages } = action.payload;
        state.conversations[matchId] = messages;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        const { matchId, message } = action.payload;
        if (!state.conversations[matchId]) {
          state.conversations[matchId] = [];
        }
        state.conversations[matchId].push(message);
      })
      .addCase(markMessagesAsRead.fulfilled, (state, action) => {
        const matchId = action.payload;
        if (state.conversations[matchId]) {
          state.conversations[matchId].forEach(message => {
            message.read = true;
          });
        }
      });
  },
});

export const { addMessage, clearError } = messagingSlice.actions;
export default messagingSlice.reducer;
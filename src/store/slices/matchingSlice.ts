import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User, Match, FilterOptions } from '../../types';
import { matchingService } from '../../services/matchingService';

interface MatchingState {
  potentialMatches: User[];
  matches: Match[];
  filters: FilterOptions;
  isLoading: boolean;
  error: string | null;
  currentMatchIndex: number;
}

const initialState: MatchingState = {
  potentialMatches: [],
  matches: [],
  filters: {
    sports: [],
    skillLevels: [],
    maxDistance: 50,
    ageRange: { min: 18, max: 65 },
  },
  isLoading: false,
  error: null,
  currentMatchIndex: 0,
};

export const fetchPotentialMatches = createAsyncThunk(
  'matching/fetchPotentialMatches',
  async (filters: FilterOptions) => {
    const matches = await matchingService.getPotentialMatches(filters);
    return matches;
  }
);

export const likeUser = createAsyncThunk(
  'matching/likeUser',
  async (userId: string) => {
    const result = await matchingService.likeUser(userId);
    return { userId, isMatch: result.isMatch, match: result.match };
  }
);

export const passUser = createAsyncThunk(
  'matching/passUser',
  async (userId: string) => {
    await matchingService.passUser(userId);
    return userId;
  }
);

export const fetchMatches = createAsyncThunk(
  'matching/fetchMatches',
  async () => {
    const matches = await matchingService.getMatches();
    return matches;
  }
);

const matchingSlice = createSlice({
  name: 'matching',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<FilterOptions>) => {
      state.filters = action.payload;
    },
    nextMatch: (state) => {
      if (state.currentMatchIndex < state.potentialMatches.length - 1) {
        state.currentMatchIndex += 1;
      }
    },
    resetMatching: (state) => {
      state.currentMatchIndex = 0;
      state.potentialMatches = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPotentialMatches.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPotentialMatches.fulfilled, (state, action) => {
        state.isLoading = false;
        state.potentialMatches = action.payload;
        state.currentMatchIndex = 0;
      })
      .addCase(fetchPotentialMatches.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch matches';
      })
      .addCase(likeUser.fulfilled, (state, action) => {
        const { userId, isMatch, match } = action.payload;
        if (isMatch && match) {
          state.matches.push(match);
        }
        state.potentialMatches = state.potentialMatches.filter(user => user.id !== userId);
        if (state.currentMatchIndex >= state.potentialMatches.length && state.potentialMatches.length > 0) {
          state.currentMatchIndex = state.potentialMatches.length - 1;
        }
      })
      .addCase(passUser.fulfilled, (state, action) => {
        const userId = action.payload;
        state.potentialMatches = state.potentialMatches.filter(user => user.id !== userId);
        if (state.currentMatchIndex >= state.potentialMatches.length && state.potentialMatches.length > 0) {
          state.currentMatchIndex = state.potentialMatches.length - 1;
        }
      })
      .addCase(fetchMatches.fulfilled, (state, action) => {
        state.matches = action.payload;
      });
  },
});

export const { setFilters, nextMatch, resetMatching, clearError } = matchingSlice.actions;
export default matchingSlice.reducer;
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types';
import { userService } from '../../services/userService';

interface UserState {
  profile: User | null;
  isLoading: boolean;
  error: string | null;
  isProfileComplete: boolean;
}

const initialState: UserState = {
  profile: null,
  isLoading: false,
  error: null,
  isProfileComplete: false,
};

export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async (userId: string) => {
    const profile = await userService.getUserProfile(userId);
    return profile;
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (profileData: Partial<User>) => {
    const updatedProfile = await userService.updateProfile(profileData);
    return updatedProfile;
  }
);

export const uploadProfilePhoto = createAsyncThunk(
  'user/uploadPhoto',
  async (imageUri: string) => {
    const photoUrl = await userService.uploadProfilePhoto(imageUri);
    return photoUrl;
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<User>) => {
      state.profile = action.payload;
      state.isProfileComplete = !!(
        action.payload.name &&
        action.payload.age &&
        action.payload.location &&
        action.payload.sports.length > 0
      );
    },
    clearProfile: (state) => {
      state.profile = null;
      state.isProfileComplete = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isProfileComplete = !!(
          action.payload.name &&
          action.payload.age &&
          action.payload.location &&
          action.payload.sports.length > 0
        );
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch profile';
      })
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isProfileComplete = !!(
          action.payload.name &&
          action.payload.age &&
          action.payload.location &&
          action.payload.sports.length > 0
        );
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update profile';
      })
      .addCase(uploadProfilePhoto.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.profilePhoto = action.payload;
        }
      });
  },
});

export const { setProfile, clearProfile, clearError } = userSlice.actions;
export default userSlice.reducer;
import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import userSlice from './slices/userSlice';
import matchingSlice from './slices/matchingSlice';
import messagingSlice from './slices/messagingSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    user: userSlice,
    matching: matchingSlice,
    messaging: messagingSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
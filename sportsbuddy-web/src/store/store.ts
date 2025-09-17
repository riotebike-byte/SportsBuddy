import { configureStore } from '@reduxjs/toolkit';

// Create a basic store for now - we'll add slices as we port components
export const store = configureStore({
  reducer: {
    // Add reducers here as we port them
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
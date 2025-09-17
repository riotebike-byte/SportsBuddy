import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { useDispatch } from 'react-redux';
import { setUser, setFirstLaunch, setLoading } from './src/store/slices/authSlice';
import { authService } from './src/services/authService';
import { AppDispatch } from './src/store';
import { COLORS } from './src/constants/colors';

const AppContent: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if this is first launch
        const isFirstLaunch = await authService.checkFirstLaunch();
        dispatch(setFirstLaunch(isFirstLaunch));

        // Check current user
        const currentUser = await authService.getCurrentUser();
        dispatch(setUser(currentUser));
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        dispatch(setLoading(false));
      }
    };

    // Listen for auth state changes
    const unsubscribe = authService.onAuthStateChanged((user) => {
      dispatch(setUser(user));
    });

    initializeApp();

    return unsubscribe;
  }, [dispatch]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" backgroundColor={COLORS.primary} />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
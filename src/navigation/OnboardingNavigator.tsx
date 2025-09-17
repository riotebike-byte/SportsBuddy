import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';

export type OnboardingStackParamList = {
  Welcome: undefined;
  OnboardingSlides: undefined;
};

const OnboardingStack = createStackNavigator<OnboardingStackParamList>();

const OnboardingNavigator: React.FC = () => {
  return (
    <OnboardingStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <OnboardingStack.Screen name="Welcome" component={WelcomeScreen} />
      <OnboardingStack.Screen name="OnboardingSlides" component={OnboardingScreen} />
    </OnboardingStack.Navigator>
  );
};

export default OnboardingNavigator;
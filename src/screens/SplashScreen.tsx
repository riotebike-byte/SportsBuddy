import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-elements';
import { COLORS } from '../constants/colors';

const SplashScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text h1 style={styles.title}>
        SportsBuddy
      </Text>
      <Text style={styles.subtitle}>
        Find Your Perfect Sports Partner
      </Text>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={styles.loader}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  title: {
    color: COLORS.white,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: 40,
  },
  loader: {
    marginTop: 20,
  },
});

export default SplashScreen;
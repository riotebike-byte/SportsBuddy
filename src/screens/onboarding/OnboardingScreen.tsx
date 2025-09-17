import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, Button } from 'react-native-elements';
import { useDispatch } from 'react-redux';
import { setFirstLaunch } from '../../store/slices/authSlice';
import { COLORS } from '../../constants/colors';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: 'Find Your Sports Partner',
    description: 'Connect with people who share your passion for sports and fitness activities.',
    icon: '🤝',
  },
  {
    id: 2,
    title: 'Discover Local Activities',
    description: 'Find sports venues, courts, and fields in your area to meet and play.',
    icon: '🏟️',
  },
  {
    id: 3,
    title: 'Match Your Skill Level',
    description: 'Get matched with players of similar skill levels for better games.',
    icon: '⚡',
  },
  {
    id: 4,
    title: 'Stay Safe & Connected',
    description: 'Built-in messaging and safety features to ensure secure interactions.',
    icon: '🔒',
  },
];

const OnboardingScreen: React.FC = () => {
  const dispatch = useDispatch();
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = () => {
    dispatch(setFirstLaunch(false));
  };

  const slide = slides[currentSlide];

  return (
    <View style={styles.container}>
      <View style={styles.slideContainer}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{slide.icon}</Text>
        </View>

        <Text h2 style={styles.title}>
          {slide.title}
        </Text>

        <Text style={styles.description}>
          {slide.description}
        </Text>
      </View>

      <View style={styles.pagination}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              index === currentSlide && styles.paginationDotActive,
            ]}
          />
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          title={currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          buttonStyle={styles.nextButton}
          titleStyle={styles.nextButtonText}
        />

        <Button
          title="Skip"
          type="clear"
          onPress={handleSkip}
          titleStyle={styles.skipButtonText}
          buttonStyle={styles.skipButton}
        />
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progress,
            { width: `${((currentSlide + 1) / slides.length) * 100}%` },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 24,
    paddingVertical: 60,
  },
  slideContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    backgroundColor: COLORS.primary,
    borderRadius: 60,
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
  },
  icon: {
    fontSize: 56,
  },
  title: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 16,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gray300,
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  actions: {
    marginBottom: 20,
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 16,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  skipButton: {
    paddingVertical: 12,
  },
  skipButtonText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.gray200,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
});

export default OnboardingScreen;
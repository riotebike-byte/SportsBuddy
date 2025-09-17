import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Alert } from 'react-native';
import { Text, Card, Button, Avatar } from 'react-native-elements';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { likeUser, passUser, fetchPotentialMatches } from '../../store/slices/matchingSlice';
import { COLORS, SKILL_LEVEL_COLORS } from '../../constants/colors';
import { User } from '../../types';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const CARD_WIDTH = screenWidth - 32;

const DiscoveryScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { potentialMatches, currentMatchIndex, filters, isLoading } = useSelector(
    (state: RootState) => state.matching
  );

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (potentialMatches.length === 0) {
      dispatch(fetchPotentialMatches(filters));
    }
  }, [dispatch, potentialMatches.length, filters]);

  useEffect(() => {
    if (potentialMatches.length > 0 && currentMatchIndex < potentialMatches.length) {
      setCurrentUser(potentialMatches[currentMatchIndex]);
    } else {
      setCurrentUser(null);
    }
  }, [potentialMatches, currentMatchIndex]);

  const handleLike = async (userId: string) => {
    try {
      const result = await dispatch(likeUser(userId)).unwrap();
      if (result.isMatch) {
        Alert.alert(
          'It\'s a Match! 🎉',
          'You both liked each other! Start chatting now.',
          [{ text: 'Great!', style: 'default' }]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to like user');
    }
  };

  const handlePass = async (userId: string) => {
    try {
      await dispatch(passUser(userId)).unwrap();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pass user');
    }
  };

  const resetCard = () => {
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    scale.value = withSpring(1);
  };

  const gestureHandler = useAnimatedGestureHandler({
    onStart: () => {
      scale.value = withSpring(0.95);
    },
    onActive: (event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.3;
    },
    onEnd: (event) => {
      const shouldLike = event.translationX > 100;
      const shouldPass = event.translationX < -100;

      if (shouldLike && currentUser) {
        runOnJS(handleLike)(currentUser.id);
      } else if (shouldPass && currentUser) {
        runOnJS(handlePass)(currentUser.id);
      } else {
        runOnJS(resetCard)();
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const calculateAge = (birthDate: Date): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Finding your perfect sports partners...</Text>
      </View>
    );
  }

  if (!currentUser) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="search-outline" size={80} color={COLORS.gray300} />
        <Text style={styles.emptyTitle}>No More Profiles</Text>
        <Text style={styles.emptyDescription}>
          You've seen everyone in your area! Try adjusting your filters or check back later.
        </Text>
        <Button
          title="Adjust Filters"
          buttonStyle={styles.filtersButton}
          onPress={() => {/* Navigate to filters */}}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text h4 style={styles.title}>
          Discover
        </Text>
        <Button
          icon={<Ionicons name="options-outline" size={20} color={COLORS.primary} />}
          type="clear"
          onPress={() => {/* Open filters modal */}}
        />
      </View>

      <View style={styles.cardContainer}>
        <PanGestureHandler onGestureEvent={gestureHandler}>
          <Animated.View style={[styles.card, animatedStyle]}>
            <Card containerStyle={styles.profileCard}>
              <View style={styles.imageContainer}>
                <Avatar
                  size="xlarge"
                  source={
                    currentUser.profilePhoto
                      ? { uri: currentUser.profilePhoto }
                      : undefined
                  }
                  title={currentUser.name.charAt(0)}
                  containerStyle={styles.profileImage}
                />

                <View style={styles.onlineIndicator} />
              </View>

              <View style={styles.profileInfo}>
                <View style={styles.nameAge}>
                  <Text style={styles.name}>{currentUser.name}</Text>
                  <Text style={styles.age}>
                    {currentUser.age || calculateAge(currentUser.createdAt)}
                  </Text>
                </View>

                <Text style={styles.location}>
                  📍 {currentUser.location.city}
                </Text>

                <Text style={styles.bio} numberOfLines={3}>
                  {currentUser.bio || 'Ready to play some sports!'}
                </Text>

                <View style={styles.sportsContainer}>
                  <Text style={styles.sportsTitle}>Sports & Skills:</Text>
                  <View style={styles.sportsList}>
                    {currentUser.sports.slice(0, 3).map((sport) => (
                      <View key={sport.sportId} style={styles.sportChip}>
                        <Text style={styles.sportName}>{sport.sportName}</Text>
                        <View
                          style={[
                            styles.skillBadge,
                            { backgroundColor: SKILL_LEVEL_COLORS[sport.skillLevel] },
                          ]}
                        >
                          <Text style={styles.skillText}>
                            {sport.skillLevel.charAt(0)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                  {currentUser.sports.length > 3 && (
                    <Text style={styles.moreSports}>
                      +{currentUser.sports.length - 3} more
                    </Text>
                  )}
                </View>
              </View>
            </Card>
          </Animated.View>
        </PanGestureHandler>
      </View>

      <View style={styles.actions}>
        <Button
          icon={<Ionicons name="close" size={24} color={COLORS.error} />}
          buttonStyle={[styles.actionButton, styles.passButton]}
          onPress={() => currentUser && handlePass(currentUser.id)}
        />

        <Button
          icon={<Ionicons name="information-circle-outline" size={20} color={COLORS.info} />}
          buttonStyle={[styles.actionButton, styles.infoButton]}
          onPress={() => {/* Show full profile */}}
        />

        <Button
          icon={<Ionicons name="heart" size={24} color={COLORS.white} />}
          buttonStyle={[styles.actionButton, styles.likeButton]}
          onPress={() => currentUser && handleLike(currentUser.id)}
        />
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Swipe right to like • Swipe left to pass
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: CARD_WIDTH,
    height: screenHeight * 0.65,
  },
  profileCard: {
    borderRadius: 16,
    margin: 0,
    padding: 0,
    elevation: 8,
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  imageContainer: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 16,
    position: 'relative',
  },
  profileImage: {
    backgroundColor: COLORS.primary,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 20,
    right: (CARD_WIDTH / 2) - 50,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  profileInfo: {
    padding: 20,
  },
  nameAge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  age: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  location: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  bio: {
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 16,
  },
  sportsContainer: {
    marginTop: 8,
  },
  sportsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  sportsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  sportChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray100,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  sportName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginRight: 6,
  },
  skillBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skillText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  moreSports: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 20,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  passButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.error,
  },
  infoButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.info,
  },
  likeButton: {
    backgroundColor: COLORS.success,
  },
  instructions: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    fontSize: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  filtersButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 24,
  },
});

export default DiscoveryScreen;
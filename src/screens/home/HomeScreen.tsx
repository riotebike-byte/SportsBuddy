import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, Avatar } from 'react-native-elements';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { fetchUserProfile } from '../../store/slices/userSlice';
import { COLORS } from '../../constants/colors';

const HomeScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { profile, isProfileComplete } = useSelector((state: RootState) => state.user);
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    if (user?.uid && !profile) {
      dispatch(fetchUserProfile(user.uid));
    }
  }, [user, profile, dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    if (user?.uid) {
      await dispatch(fetchUserProfile(user.uid));
    }
    setRefreshing(false);
  }, [user, dispatch]);

  const mockStats = {
    matches: 12,
    gamesPlayed: 8,
    favoritesSport: 'Tennis',
    weeklyActivity: 3,
  };

  const upcomingActivities = [
    {
      id: 1,
      sport: 'Tennis',
      partner: 'Sarah M.',
      date: '2024-01-20',
      time: '2:00 PM',
      location: 'Central Park Courts',
    },
    {
      id: 2,
      sport: 'Basketball',
      partner: 'Mike R.',
      date: '2024-01-22',
      time: '6:00 PM',
      location: 'Downtown Gym',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text h3 style={styles.greetingText}>
            Hello, {user?.displayName || 'Athlete'}! 👋
          </Text>
          <Text style={styles.subGreeting}>
            Ready to find your next sports partner?
          </Text>
        </View>

        <Avatar
          rounded
          size="medium"
          source={
            profile?.profilePhoto
              ? { uri: profile.profilePhoto }
              : undefined
          }
          title={user?.displayName?.charAt(0) || 'U'}
          containerStyle={styles.avatar}
        />
      </View>

      {!isProfileComplete && (
        <Card containerStyle={styles.alertCard}>
          <View style={styles.alertContent}>
            <Ionicons name="information-circle-outline" size={24} color={COLORS.warning} />
            <View style={styles.alertText}>
              <Text style={styles.alertTitle}>Complete Your Profile</Text>
              <Text style={styles.alertDescription}>
                Add more details to get better matches
              </Text>
            </View>
          </View>
          <Button
            title="Complete Profile"
            buttonStyle={styles.alertButton}
            titleStyle={styles.alertButtonText}
            onPress={() => {/* Navigate to profile setup */}}
          />
        </Card>
      )}

      <View style={styles.statsContainer}>
        <Text h4 style={styles.sectionTitle}>
          Your Activity
        </Text>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{mockStats.matches}</Text>
            <Text style={styles.statLabel}>Matches</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{mockStats.gamesPlayed}</Text>
            <Text style={styles.statLabel}>Games Played</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{mockStats.weeklyActivity}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
        </View>
      </View>

      <View style={styles.upcomingContainer}>
        <Text h4 style={styles.sectionTitle}>
          Upcoming Activities
        </Text>

        {upcomingActivities.length > 0 ? (
          upcomingActivities.map((activity) => (
            <Card key={activity.id} containerStyle={styles.activityCard}>
              <View style={styles.activityContent}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activitySport}>{activity.sport}</Text>
                  <Text style={styles.activityPartner}>with {activity.partner}</Text>
                  <Text style={styles.activityDetails}>
                    {activity.date} at {activity.time}
                  </Text>
                  <Text style={styles.activityLocation}>
                    📍 {activity.location}
                  </Text>
                </View>

                <Button
                  title="Details"
                  type="outline"
                  buttonStyle={styles.detailsButton}
                  titleStyle={styles.detailsButtonText}
                />
              </View>
            </Card>
          ))
        ) : (
          <Card containerStyle={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No upcoming activities. Start discovering new partners!
            </Text>
            <Button
              title="Find Partners"
              buttonStyle={styles.findButton}
              onPress={() => {/* Navigate to discovery */}}
            />
          </Card>
        )}
      </View>

      <View style={styles.quickActions}>
        <Text h4 style={styles.sectionTitle}>
          Quick Actions
        </Text>

        <View style={styles.actionsGrid}>
          <Button
            title="Find Partners"
            icon={<Ionicons name="search" size={20} color={COLORS.white} />}
            buttonStyle={[styles.actionButton, styles.primaryAction]}
            titleStyle={styles.actionButtonText}
          />

          <Button
            title="My Messages"
            icon={<Ionicons name="chatbubbles" size={20} color={COLORS.primary} />}
            type="outline"
            buttonStyle={[styles.actionButton, styles.secondaryAction]}
            titleStyle={[styles.actionButtonText, { color: COLORS.primary }]}
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subGreeting: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  avatar: {
    backgroundColor: COLORS.primary,
  },
  alertCard: {
    borderRadius: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertText: {
    marginLeft: 12,
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  alertDescription: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  alertButton: {
    backgroundColor: COLORS.warning,
    borderRadius: 8,
    paddingVertical: 8,
  },
  alertButtonText: {
    fontSize: 14,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  upcomingContainer: {
    marginBottom: 24,
  },
  activityCard: {
    borderRadius: 12,
    marginBottom: 12,
  },
  activityContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activitySport: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  activityPartner: {
    fontSize: 14,
    color: COLORS.primary,
    marginBottom: 4,
  },
  activityDetails: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  activityLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  detailsButton: {
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  detailsButtonText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  emptyCard: {
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  findButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 24,
  },
  quickActions: {
    marginBottom: 24,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flex: 1,
    marginHorizontal: 4,
  },
  primaryAction: {
    backgroundColor: COLORS.primary,
  },
  secondaryAction: {
    borderColor: COLORS.primary,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default HomeScreen;
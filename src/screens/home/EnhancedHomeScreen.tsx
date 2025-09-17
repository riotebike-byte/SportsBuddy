import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import { Text, Card, Button, Avatar, Badge } from 'react-native-elements';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { RootState, AppDispatch } from '../../store';
import { COLORS } from '../../constants/colors';
import { Booking, Tournament, Venue } from '../../types/venue';

const { width } = Dimensions.get('window');

const EnhancedHomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { profile } = useSelector((state: RootState) => state.user);

  const [refreshing, setRefreshing] = useState(false);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [nearbyGames, setNearbyGames] = useState<Booking[]>([]);
  const [activeTournaments, setActiveTournaments] = useState<Tournament[]>([]);
  const [featuredVenues, setFeaturedVenues] = useState<Venue[]>([]);

  // Mock data - in real app this would come from API
  const mockStats = {
    gamesPlayed: 24,
    hoursPlayed: 36,
    favoriteVenue: 'Elite Tennis Club',
    currentStreak: 5,
    totalSpent: 1240,
    savedMoney: 180, // from group bookings
  };

  const mockUpcomingBookings: Booking[] = [
    {
      id: '1',
      venueId: 'venue-1',
      facilityId: 'court-1',
      userId: 'user-1',
      sport: 'Tennis',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      startTime: '18:00',
      endTime: '19:30',
      duration: 90,
      totalPrice: 90,
      currency: 'USD',
      status: 'confirmed',
      players: [
        {
          userId: 'user-1',
          name: 'You',
          skillLevel: 'Intermediate',
          status: 'confirmed',
          joinedAt: new Date()
        },
        {
          userId: 'user-2',
          name: 'Sarah M.',
          skillLevel: 'Intermediate',
          status: 'confirmed',
          joinedAt: new Date()
        }
      ],
      maxPlayers: 4,
      isPublic: true,
      equipment: [],
      cancellationPolicy: 'Free cancellation up to 4 hours before',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const mockNearbyGames: Booking[] = [
    {
      id: '2',
      venueId: 'venue-2',
      facilityId: 'court-2',
      userId: 'user-3',
      sport: 'Basketball',
      date: new Date(Date.now() + 2 * 60 * 60 * 1000), // In 2 hours
      startTime: '19:00',
      endTime: '20:00',
      duration: 60,
      totalPrice: 40,
      currency: 'USD',
      status: 'confirmed',
      players: [
        {
          userId: 'user-3',
          name: 'Mike R.',
          skillLevel: 'Advanced',
          status: 'confirmed',
          joinedAt: new Date()
        }
      ],
      maxPlayers: 8,
      isPublic: true,
      skillLevelRequired: 'Intermediate',
      equipment: [],
      cancellationPolicy: 'Free cancellation up to 2 hours before',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const quickActions = [
    {
      id: 'book-venue',
      title: 'Book Venue',
      subtitle: 'Find & book courts',
      icon: 'business-outline',
      color: COLORS.primary,
      onPress: () => navigation.navigate('VenueDiscovery' as never)
    },
    {
      id: 'join-game',
      title: 'Join Game',
      subtitle: 'Find open games',
      icon: 'people-outline',
      color: COLORS.secondary,
      onPress: () => navigation.navigate('NearbyGames' as never)
    },
    {
      id: 'find-partner',
      title: 'Find Partner',
      subtitle: 'Match with players',
      icon: 'search-outline',
      color: COLORS.accent,
      onPress: () => navigation.navigate('Discovery' as never)
    },
    {
      id: 'tournaments',
      title: 'Tournaments',
      subtitle: 'Compete & win',
      icon: 'trophy-outline',
      color: COLORS.warning,
      onPress: () => navigation.navigate('Tournaments' as never)
    }
  ];

  useEffect(() => {
    setUpcomingBookings(mockUpcomingBookings);
    setNearbyGames(mockNearbyGames);
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Refresh data from API
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderQuickAction = ({ item }: { item: typeof quickActions[0] }) => (
    <TouchableOpacity style={styles.actionCard} onPress={item.onPress}>
      <View style={[styles.actionIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <Text style={styles.actionTitle}>{item.title}</Text>
      <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
    </TouchableOpacity>
  );

  const renderUpcomingBooking = ({ item }: { item: Booking }) => (
    <Card containerStyle={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View>
          <Text style={styles.bookingDate}>
            {item.date.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric'
            })}
          </Text>
          <Text style={styles.bookingTime}>
            {item.startTime} - {item.endTime}
          </Text>
        </View>
        <Badge
          value={item.status.toUpperCase()}
          badgeStyle={[
            styles.statusBadge,
            { backgroundColor: item.status === 'confirmed' ? COLORS.success : COLORS.warning }
          ]}
          textStyle={styles.statusBadgeText}
        />
      </View>

      <View style={styles.bookingDetails}>
        <Text style={styles.bookingSport}>{item.sport}</Text>
        <Text style={styles.bookingVenue}>Elite Tennis Club • Court 1</Text>

        <View style={styles.playersRow}>
          <Text style={styles.playersLabel}>Players ({item.players.length}/{item.maxPlayers}):</Text>
          <View style={styles.playersAvatars}>
            {item.players.slice(0, 3).map((player, index) => (
              <Avatar
                key={player.userId}
                size="small"
                title={player.name.charAt(0)}
                containerStyle={[
                  styles.playerAvatar,
                  { marginLeft: index > 0 ? -10 : 0 }
                ]}
              />
            ))}
            {item.players.length > 3 && (
              <View style={styles.morePlayersIndicator}>
                <Text style={styles.morePlayersText}>+{item.players.length - 3}</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.bookingActions}>
        <Button
          title="View Details"
          type="outline"
          buttonStyle={styles.detailsButton}
          titleStyle={styles.detailsButtonText}
          onPress={() => navigation.navigate('BookingDetails' as never, { bookingId: item.id } as never)}
        />
        <Button
          title="Invite Players"
          buttonStyle={styles.inviteButton}
          titleStyle={styles.inviteButtonText}
          onPress={() => navigation.navigate('InvitePlayers' as never, { bookingId: item.id } as never)}
        />
      </View>
    </Card>
  );

  const renderNearbyGame = ({ item }: { item: Booking }) => (
    <Card containerStyle={styles.nearbyGameCard}>
      <View style={styles.gameHeader}>
        <View>
          <Text style={styles.gameTime}>
            {item.startTime} • {item.sport}
          </Text>
          <Text style={styles.gameLocation}>City Sports Complex</Text>
        </View>
        <View style={styles.gamePriceContainer}>
          <Text style={styles.gamePrice}>${item.totalPrice / item.maxPlayers}/player</Text>
          <Text style={styles.gameOriginalPrice}>${item.totalPrice} split</Text>
        </View>
      </View>

      <View style={styles.gameInfo}>
        <View style={styles.gameInfoItem}>
          <Ionicons name="people-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.gameInfoText}>
            {item.players.length}/{item.maxPlayers} players
          </Text>
        </View>

        <View style={styles.gameInfoItem}>
          <Ionicons name="trophy-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.gameInfoText}>
            {item.skillLevelRequired || 'All levels'}
          </Text>
        </View>

        <View style={styles.gameInfoItem}>
          <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.gameInfoText}>
            {item.duration}min
          </Text>
        </View>
      </View>

      <Button
        title="Join Game"
        buttonStyle={styles.joinGameButton}
        titleStyle={styles.joinGameButtonText}
        onPress={() => navigation.navigate('JoinGame' as never, { gameId: item.id } as never)}
      />
    </Card>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header with Greeting */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <View style={styles.greeting}>
            <Text style={styles.greetingText}>
              Hello, {user?.displayName || 'Athlete'}! 👋
            </Text>
            <Text style={styles.subGreeting}>
              Ready for your next game?
            </Text>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notifications' as never)}
          >
            <Ionicons name="notifications-outline" size={24} color={COLORS.white} />
            <Badge
              value="3"
              status="error"
              containerStyle={styles.notificationBadge}
            />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{mockStats.gamesPlayed}</Text>
            <Text style={styles.statLabel}>Games</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{mockStats.hoursPlayed}h</Text>
            <Text style={styles.statLabel}>Played</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>${mockStats.savedMoney}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What do you want to do?</Text>
        <FlatList
          data={quickActions}
          renderItem={renderQuickAction}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.actionsList}
        />
      </View>

      {/* Upcoming Bookings */}
      {upcomingBookings.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Upcoming Games</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyBookings' as never)}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={upcomingBookings}
            renderItem={renderUpcomingBooking}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookingsList}
          />
        </View>
      )}

      {/* Nearby Open Games */}
      {nearbyGames.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Games You Can Join</Text>
            <TouchableOpacity onPress={() => navigation.navigate('NearbyGames' as never)}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={nearbyGames}
            renderItem={renderNearbyGame}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nearbyGamesList}
          />
        </View>
      )}

      {/* Achievements */}
      <Card containerStyle={styles.achievementCard}>
        <View style={styles.achievementHeader}>
          <Ionicons name="trophy" size={24} color={COLORS.warning} />
          <Text style={styles.achievementTitle}>This Week's Achievement</Text>
        </View>
        <Text style={styles.achievementDescription}>
          🔥 {mockStats.currentStreak} game streak! You're on fire!
        </Text>
        <Text style={styles.achievementSubtext}>
          Keep it up to earn the "Consistency Champion" badge
        </Text>
      </Card>

      {/* Popular Venues */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Venues</Text>
          <TouchableOpacity onPress={() => navigation.navigate('VenueDiscovery' as never)}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.venuesList}
        >
          {[1, 2, 3].map((venue) => (
            <TouchableOpacity
              key={venue}
              style={styles.venueCard}
              onPress={() => navigation.navigate('VenueDetails' as never, { venueId: venue.toString() } as never)}
            >
              <View style={styles.venueImage}>
                <Avatar
                  size="large"
                  source={{ uri: 'https://via.placeholder.com/80' }}
                  avatarStyle={styles.venueAvatar}
                />
                <Badge
                  value="4.8★"
                  badgeStyle={styles.venueBadge}
                  textStyle={styles.venueBadgeText}
                />
              </View>
              <Text style={styles.venueName}>Elite Tennis Club</Text>
              <Text style={styles.venueLocation}>2.1 km away</Text>
              <Text style={styles.venuePrice}>From $60/hour</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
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
    paddingBottom: 20,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 20,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subGreeting: {
    color: COLORS.white,
    fontSize: 16,
    opacity: 0.9,
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  actionsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  actionCard: {
    width: 120,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  bookingsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  bookingCard: {
    width: width * 0.85,
    borderRadius: 16,
    marginRight: 4,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bookingDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  bookingTime: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookingDetails: {
    marginBottom: 16,
  },
  bookingSport: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  bookingVenue: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  playersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  playersLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  playersAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerAvatar: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  morePlayersIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray200,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -10,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  morePlayersText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  bookingActions: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    flex: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 8,
  },
  detailsButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  inviteButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 8,
  },
  inviteButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  nearbyGamesList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  nearbyGameCard: {
    width: width * 0.8,
    borderRadius: 16,
    marginRight: 4,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  gameTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  gameLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  gamePriceContainer: {
    alignItems: 'flex-end',
  },
  gamePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  gameOriginalPrice: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  gameInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  gameInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gameInfoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  joinGameButton: {
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    paddingVertical: 12,
  },
  joinGameButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  achievementCard: {
    borderRadius: 16,
    margin: 20,
    backgroundColor: COLORS.warning + '10',
    borderWidth: 1,
    borderColor: COLORS.warning + '30',
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  achievementDescription: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  achievementSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  venuesList: {
    paddingHorizontal: 16,
    gap: 16,
  },
  venueCard: {
    width: 140,
    alignItems: 'center',
  },
  venueImage: {
    position: 'relative',
    marginBottom: 8,
  },
  venueAvatar: {
    borderRadius: 12,
  },
  venueBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.warning,
    borderColor: COLORS.white,
    borderWidth: 2,
  },
  venueBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  venueName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 2,
  },
  venueLocation: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 2,
  },
  venuePrice: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default EnhancedHomeScreen;
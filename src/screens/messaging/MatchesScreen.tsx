import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, Avatar, ListItem, Badge } from 'react-native-elements';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { fetchMatches } from '../../store/slices/messagingSlice';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { COLORS } from '../../constants/colors';
import { Match } from '../../types';

type MatchesScreenNavigationProp = StackNavigationProp<MainStackParamList>;

const MatchesScreen: React.FC = () => {
  const navigation = useNavigation<MatchesScreenNavigationProp>();
  const dispatch = useDispatch<AppDispatch>();
  const { matches, isLoading } = useSelector((state: RootState) => state.messaging);

  useEffect(() => {
    dispatch(fetchMatches());
  }, [dispatch]);

  const mockMatches = [
    {
      id: '1',
      users: ['user1', 'user2'],
      matchedAt: new Date(),
      status: 'accepted' as const,
      commonSports: ['Tennis'],
      partnerName: 'Sarah Johnson',
      partnerPhoto: null,
      lastMessage: 'Looking forward to our tennis match!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 30),
      unreadCount: 2,
    },
    {
      id: '2',
      users: ['user1', 'user3'],
      matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      status: 'accepted' as const,
      commonSports: ['Basketball'],
      partnerName: 'Mike Rodriguez',
      partnerPhoto: null,
      lastMessage: 'Hey! Ready for some basketball?',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2),
      unreadCount: 0,
    },
    {
      id: '3',
      users: ['user1', 'user4'],
      matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      status: 'accepted' as const,
      commonSports: ['Running'],
      partnerName: 'Emma Davis',
      partnerPhoto: null,
      lastMessage: 'Great running session today!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24),
      unreadCount: 1,
    },
  ];

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  };

  const renderMatch = ({ item }: { item: typeof mockMatches[0] }) => (
    <ListItem
      bottomDivider
      onPress={() =>
        navigation.navigate('Chat', {
          matchId: item.id,
          partnerName: item.partnerName,
        })
      }
      containerStyle={styles.matchItem}
    >
      <Avatar
        rounded
        size="medium"
        source={item.partnerPhoto ? { uri: item.partnerPhoto } : undefined}
        title={item.partnerName.charAt(0)}
        containerStyle={styles.avatar}
      />

      <ListItem.Content>
        <View style={styles.matchHeader}>
          <ListItem.Title style={styles.partnerName}>
            {item.partnerName}
          </ListItem.Title>
          <Text style={styles.matchTime}>{formatTime(item.lastMessageTime)}</Text>
        </View>

        <View style={styles.matchDetails}>
          <Text style={styles.commonSports}>
            {item.commonSports.join(', ')}
          </Text>
          {item.unreadCount > 0 && (
            <Badge
              value={item.unreadCount}
              status="primary"
              containerStyle={styles.unreadBadge}
            />
          )}
        </View>

        <ListItem.Subtitle
          style={[
            styles.lastMessage,
            item.unreadCount > 0 && styles.unreadMessage,
          ]}
          numberOfLines={1}
        >
          {item.lastMessage}
        </ListItem.Subtitle>
      </ListItem.Content>

      <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
    </ListItem>
  );

  if (mockMatches.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="chatbubbles-outline" size={80} color={COLORS.gray300} />
        <Text style={styles.emptyTitle}>No Matches Yet</Text>
        <Text style={styles.emptyDescription}>
          Start swiping to find your sports partners and begin chatting!
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text h4 style={styles.title}>
          Messages
        </Text>
        <View style={styles.headerStats}>
          <Text style={styles.statsText}>
            {mockMatches.length} matches
          </Text>
        </View>
      </View>

      <FlatList
        data={mockMatches}
        renderItem={renderMatch}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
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
  headerStats: {
    alignItems: 'flex-end',
  },
  statsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  listContainer: {
    paddingTop: 8,
  },
  matchItem: {
    backgroundColor: COLORS.surface,
    paddingVertical: 16,
  },
  avatar: {
    backgroundColor: COLORS.primary,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  matchTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  matchDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commonSports: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
  },
  unreadBadge: {
    marginLeft: 8,
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  unreadMessage: {
    color: COLORS.textPrimary,
    fontWeight: '500',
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
  },
});

export default MatchesScreen;
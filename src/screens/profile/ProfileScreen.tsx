import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Avatar, Card, Button, ListItem } from 'react-native-elements';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { logoutUser } from '../../store/slices/authSlice';
import { MainStackParamList } from '../../navigation/MainNavigator';
import { COLORS, SKILL_LEVEL_COLORS } from '../../constants/colors';

type ProfileScreenNavigationProp = StackNavigationProp<MainStackParamList>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { profile } = useSelector((state: RootState) => state.user);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const mockProfile = {
    name: user?.displayName || 'John Doe',
    age: 28,
    bio: 'Passionate tennis player and fitness enthusiast. Looking for partners to play and improve together!',
    location: { city: 'San Francisco, CA' },
    profilePhoto: null,
    sports: [
      { sportName: 'Tennis', skillLevel: 'Intermediate' as const },
      { sportName: 'Basketball', skillLevel: 'Beginner' as const },
      { sportName: 'Running', skillLevel: 'Advanced' as const },
    ],
    stats: {
      matches: 24,
      gamesPlayed: 18,
      rating: 4.8,
    },
  };

  const profileData = profile || mockProfile;

  const settingsItems = [
    {
      title: 'Edit Profile',
      icon: 'person-outline',
      onPress: () => navigation.navigate('ProfileSetup'),
    },
    {
      title: 'Settings',
      icon: 'settings-outline',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      title: 'Privacy',
      icon: 'shield-outline',
      onPress: () => {},
    },
    {
      title: 'Help & Support',
      icon: 'help-circle-outline',
      onPress: () => {},
    },
    {
      title: 'About',
      icon: 'information-circle-outline',
      onPress: () => {},
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar
          size="xlarge"
          rounded
          source={profileData.profilePhoto ? { uri: profileData.profilePhoto } : undefined}
          title={profileData.name.charAt(0)}
          containerStyle={styles.avatar}
        />

        <TouchableOpacity style={styles.editPhotoButton}>
          <Ionicons name="camera" size={20} color={COLORS.white} />
        </TouchableOpacity>

        <Text h3 style={styles.name}>
          {profileData.name}
        </Text>

        <Text style={styles.location}>
          📍 {profileData.location.city}
        </Text>

        <Text style={styles.bio}>
          {profileData.bio}
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{profileData.stats?.matches || 0}</Text>
          <Text style={styles.statLabel}>Matches</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{profileData.stats?.gamesPlayed || 0}</Text>
          <Text style={styles.statLabel}>Games</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {profileData.stats?.rating?.toFixed(1) || '0.0'}
          </Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
      </View>

      <Card containerStyle={styles.sportsCard}>
        <View style={styles.sportsHeader}>
          <Text style={styles.sportsTitle}>My Sports</Text>
          <Button
            title="Edit"
            type="clear"
            titleStyle={styles.editButtonText}
            onPress={() => navigation.navigate('ProfileSetup', { step: 2 })}
          />
        </View>

        <View style={styles.sportsList}>
          {profileData.sports.map((sport, index) => (
            <View key={index} style={styles.sportItem}>
              <Text style={styles.sportName}>{sport.sportName}</Text>
              <View
                style={[
                  styles.skillBadge,
                  { backgroundColor: SKILL_LEVEL_COLORS[sport.skillLevel] },
                ]}
              >
                <Text style={styles.skillText}>{sport.skillLevel}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      <Card containerStyle={styles.settingsCard}>
        {settingsItems.map((item, index) => (
          <ListItem
            key={index}
            onPress={item.onPress}
            bottomDivider={index < settingsItems.length - 1}
            containerStyle={styles.settingItem}
          >
            <Ionicons name={item.icon as any} size={24} color={COLORS.gray600} />
            <ListItem.Content>
              <ListItem.Title style={styles.settingTitle}>
                {item.title}
              </ListItem.Title>
            </ListItem.Content>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray400} />
          </ListItem>
        ))}
      </Card>

      <Button
        title="Sign Out"
        type="outline"
        buttonStyle={styles.logoutButton}
        titleStyle={styles.logoutButtonText}
        onPress={handleLogout}
      />

      <View style={styles.footer}>
        <Text style={styles.version}>SportsBuddy v1.0.0</Text>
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
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    backgroundColor: COLORS.primary,
  },
  avatar: {
    backgroundColor: COLORS.white,
    marginBottom: 16,
  },
  editPhotoButton: {
    position: 'absolute',
    right: 24,
    top: 32,
    backgroundColor: COLORS.primaryDark,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    color: COLORS.white,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  location: {
    color: COLORS.white,
    fontSize: 16,
    opacity: 0.9,
    marginBottom: 16,
  },
  bio: {
    color: COLORS.white,
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginTop: -20,
    borderRadius: 12,
    paddingVertical: 20,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  sportsCard: {
    borderRadius: 12,
    margin: 16,
    marginBottom: 8,
  },
  sportsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sportsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  editButtonText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  sportsList: {
    gap: 12,
  },
  sportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  sportName: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  skillBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  settingsCard: {
    borderRadius: 12,
    margin: 16,
    marginTop: 8,
    padding: 0,
  },
  settingItem: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingTitle: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  logoutButton: {
    marginHorizontal: 24,
    marginTop: 16,
    borderColor: COLORS.error,
    borderRadius: 8,
    paddingVertical: 12,
  },
  logoutButtonText: {
    color: COLORS.error,
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  version: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});

export default ProfileScreen;
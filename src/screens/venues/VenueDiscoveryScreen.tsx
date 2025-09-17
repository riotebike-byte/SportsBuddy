import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { Text, Card, Button, SearchBar, Avatar, Badge } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { Venue, VenueType } from '../../types/venue';

const VenueDiscoveryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock venues data (in real app, this would come from API)
  const mockVenues: Venue[] = [
    {
      id: '1',
      name: 'Elite Tennis Club',
      description: 'Premium tennis facility with 8 courts and professional coaching',
      type: 'Tennis Club' as VenueType,
      location: {
        address: '123 Sports Ave',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94102',
        coordinates: [-122.4194, 37.7749],
        parkingInfo: 'Free parking available'
      },
      sports: [{
        sportId: 'tennis',
        sportName: 'Tennis',
        facilities: [],
        pricePerHour: 60,
        currency: 'USD',
        equipment: []
      }],
      amenities: [],
      photos: [],
      rating: 4.8,
      reviewCount: 124,
      priceRange: 'Premium',
      operatingHours: {},
      contact: { phone: '+1 (555) 123-4567' },
      policies: [],
      isVerified: true,
      isPartner: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      name: 'City Sports Complex',
      description: 'Multi-sport facility with courts, fields, and fitness center',
      type: 'Sports Complex' as VenueType,
      location: {
        address: '456 Athletic Blvd',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94103',
        coordinates: [-122.4094, 37.7849],
        parkingInfo: 'Paid parking $5/hour'
      },
      sports: [
        {
          sportId: 'basketball',
          sportName: 'Basketball',
          facilities: [],
          pricePerHour: 40,
          currency: 'USD',
          equipment: []
        },
        {
          sportId: 'volleyball',
          sportName: 'Volleyball',
          facilities: [],
          pricePerHour: 35,
          currency: 'USD',
          equipment: []
        }
      ],
      amenities: [],
      photos: [],
      rating: 4.5,
      reviewCount: 89,
      priceRange: 'Moderate',
      operatingHours: {},
      contact: { phone: '+1 (555) 987-6543' },
      policies: [],
      isVerified: true,
      isPartner: false,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      name: 'AquaFit Swimming Center',
      description: 'Olympic-sized swimming pool with lanes and aqua fitness classes',
      type: 'Swimming Pool' as VenueType,
      location: {
        address: '789 Water St',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94104',
        coordinates: [-122.3994, 37.7949],
        parkingInfo: 'Street parking only'
      },
      sports: [{
        sportId: 'swimming',
        sportName: 'Swimming',
        facilities: [],
        pricePerHour: 25,
        currency: 'USD',
        equipment: []
      }],
      amenities: [],
      photos: [],
      rating: 4.3,
      reviewCount: 67,
      priceRange: 'Budget',
      operatingHours: {},
      contact: { phone: '+1 (555) 234-5678' },
      policies: [],
      isVerified: false,
      isPartner: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const venueTypes: VenueType[] = [
    'Sports Complex',
    'Tennis Club',
    'Basketball Court',
    'Soccer Field',
    'Swimming Pool',
    'Fitness Center',
    'Golf Course',
    'Volleyball Court'
  ];

  useEffect(() => {
    setVenues(mockVenues);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // In real app, make API call with search query
  };

  const toggleFilter = (filter: string) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter(f => f !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

  const renderVenueCard = ({ item }: { item: Venue }) => (
    <Card containerStyle={styles.venueCard}>
      <TouchableOpacity
        onPress={() => navigation.navigate('VenueDetails' as never, { venueId: item.id } as never)}
      >
        <View style={styles.venueHeader}>
          <View style={styles.venueInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.venueName}>{item.name}</Text>
              {item.isVerified && (
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              )}
              {item.isPartner && (
                <Badge
                  value="Partner"
                  badgeStyle={styles.partnerBadge}
                  textStyle={styles.partnerBadgeText}
                />
              )}
            </View>
            <Text style={styles.venueType}>{item.type}</Text>
            <Text style={styles.venueDescription} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
          <View style={styles.venuePhoto}>
            <Avatar
              size="large"
              source={{ uri: item.photos[0] || 'https://via.placeholder.com/80' }}
              avatarStyle={styles.venueAvatar}
            />
          </View>
        </View>

        <View style={styles.venueDetails}>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.locationText}>
              {item.location.city}, {item.location.state}
            </Text>
          </View>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={COLORS.warning} />
            <Text style={styles.ratingText}>
              {item.rating.toFixed(1)} ({item.reviewCount} reviews)
            </Text>
          </View>

          <View style={styles.sportsRow}>
            {item.sports.slice(0, 3).map((sport, index) => (
              <View key={sport.sportId} style={styles.sportChip}>
                <Text style={styles.sportChipText}>{sport.sportName}</Text>
              </View>
            ))}
            {item.sports.length > 3 && (
              <Text style={styles.moreSports}>+{item.sports.length - 3} more</Text>
            )}
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>From </Text>
            <Text style={styles.priceValue}>
              ${Math.min(...item.sports.map(s => s.pricePerHour))}/hour
            </Text>
            <Text style={styles.priceRange}>• {item.priceRange}</Text>
          </View>
        </View>

        <View style={styles.venueActions}>
          <Button
            title="View Details"
            type="outline"
            buttonStyle={styles.detailsButton}
            titleStyle={styles.detailsButtonText}
            onPress={() => navigation.navigate('VenueDetails' as never, { venueId: item.id } as never)}
          />
          <Button
            title="Book Now"
            buttonStyle={styles.bookButton}
            titleStyle={styles.bookButtonText}
            onPress={() => navigation.navigate('VenueBooking' as never, { venueId: item.id } as never)}
          />
        </View>
      </TouchableOpacity>
    </Card>
  );

  const renderFilterChip = (filter: string) => (
    <TouchableOpacity
      key={filter}
      style={[
        styles.filterChip,
        selectedFilters.includes(filter) && styles.filterChipSelected
      ]}
      onPress={() => toggleFilter(filter)}
    >
      <Text
        style={[
          styles.filterChipText,
          selectedFilters.includes(filter) && styles.filterChipTextSelected
        ]}
      >
        {filter}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text h4 style={styles.title}>
          Find Venues
        </Text>
        <TouchableOpacity
          style={styles.mapButton}
          onPress={() => navigation.navigate('VenueMap' as never)}
        >
          <Ionicons name="map-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <SearchBar
        placeholder="Search venues, sports, location..."
        onChangeText={handleSearch}
        value={searchQuery}
        platform="default"
        containerStyle={styles.searchContainer}
        inputContainerStyle={styles.searchInput}
        inputStyle={styles.searchText}
        searchIcon={{ color: COLORS.gray400 }}
        clearIcon={{ color: COLORS.gray400 }}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {venueTypes.map(renderFilterChip)}
      </ScrollView>

      <FlatList
        data={venues}
        renderItem={renderVenueCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.venuesList}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => {
          setLoading(true);
          // Refresh venues
          setTimeout(() => setLoading(false), 1000);
        }}
      />

      {venues.length === 0 && !loading && (
        <View style={styles.emptyState}>
          <Ionicons name="business-outline" size={80} color={COLORS.gray300} />
          <Text style={styles.emptyTitle}>No venues found</Text>
          <Text style={styles.emptyDescription}>
            Try adjusting your search or filters
          </Text>
        </View>
      )}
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
  mapButton: {
    padding: 8,
  },
  searchContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    paddingHorizontal: 16,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  searchText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  filtersContainer: {
    paddingVertical: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  filterChipTextSelected: {
    color: COLORS.white,
  },
  venuesList: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  venueCard: {
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  venueHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  venueInfo: {
    flex: 1,
    paddingRight: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  venueName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  partnerBadge: {
    backgroundColor: COLORS.accent,
  },
  partnerBadgeText: {
    fontSize: 10,
  },
  venueType: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
    marginBottom: 4,
  },
  venueDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  venuePhoto: {
    alignItems: 'center',
  },
  venueAvatar: {
    borderRadius: 8,
  },
  venueDetails: {
    gap: 8,
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  sportsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  sportChip: {
    backgroundColor: COLORS.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sportChipText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  moreSports: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  priceRange: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  venueActions: {
    flexDirection: 'row',
    gap: 12,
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
  bookButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 8,
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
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

export default VenueDiscoveryScreen;
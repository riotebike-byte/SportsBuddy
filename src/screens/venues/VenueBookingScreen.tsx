import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Text, Card, Button, Input, CheckBox } from 'react-native-elements';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { StackScreenProps } from '@react-navigation/stack';
import { COLORS } from '../../constants/colors';
import { Venue, SportFacility, TimeSlot, Booking } from '../../types/venue';

interface VenueBookingScreenProps {
  route: {
    params: {
      venueId: string;
      facilityId?: string;
      sport?: string;
    };
  };
  navigation: any;
}

const VenueBookingScreen: React.FC<VenueBookingScreenProps> = ({ route, navigation }) => {
  const { venueId, facilityId, sport } = route.params;

  const [venue, setVenue] = useState<Venue | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedFacility, setSelectedFacility] = useState<SportFacility | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [duration, setDuration] = useState(60); // minutes
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [isPublic, setIsPublic] = useState(true);
  const [skillLevelRequired, setSkillLevelRequired] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(false);

  // Mock venue data
  const mockVenue: Venue = {
    id: venueId,
    name: 'Elite Tennis Club',
    description: 'Premium tennis facility',
    type: 'Tennis Club',
    location: {
      address: '123 Sports Ave',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      zipCode: '94102',
      coordinates: [-122.4194, 37.7749],
    },
    sports: [{
      sportId: 'tennis',
      sportName: 'Tennis',
      facilities: [
        {
          id: 'court-1',
          name: 'Court 1 (Clay)',
          type: 'Court',
          capacity: 4,
          isIndoor: false,
          surface: 'Clay',
          features: ['Lights', 'Net'],
          photos: [],
          pricePerHour: 60,
          availability: []
        },
        {
          id: 'court-2',
          name: 'Court 2 (Hard)',
          type: 'Court',
          capacity: 4,
          isIndoor: true,
          surface: 'Hard Court',
          features: ['Lights', 'Net', 'Air Conditioning'],
          photos: [],
          pricePerHour: 70,
          availability: []
        }
      ],
      pricePerHour: 60,
      currency: 'USD',
      equipment: [
        {
          id: 'racket-1',
          name: 'Tennis Racket',
          category: 'Rackets',
          pricePerHour: 10,
          isAvailable: true,
          quantity: 20,
          photos: []
        },
        {
          id: 'balls-1',
          name: 'Tennis Balls (3-pack)',
          category: 'Balls',
          pricePerHour: 5,
          isAvailable: true,
          quantity: 50,
          photos: []
        }
      ]
    }],
    amenities: [],
    photos: [],
    rating: 4.8,
    reviewCount: 124,
    priceRange: 'Premium',
    operatingHours: {},
    contact: {},
    policies: [
      {
        type: 'cancellation',
        title: 'Cancellation Policy',
        description: 'Free cancellation up to 4 hours before booking time',
        isRequired: true
      }
    ],
    isVerified: true,
    isPartner: true,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Mock available time slots
  const mockTimeSlots: TimeSlot[] = [
    { startTime: '08:00', endTime: '09:00', isAvailable: true, price: 60 },
    { startTime: '09:00', endTime: '10:00', isAvailable: true, price: 60 },
    { startTime: '10:00', endTime: '11:00', isAvailable: false, price: 60, bookingId: 'existing-1' },
    { startTime: '11:00', endTime: '12:00', isAvailable: true, price: 60 },
    { startTime: '12:00', endTime: '13:00', isAvailable: true, price: 50 },
    { startTime: '13:00', endTime: '14:00', isAvailable: true, price: 50 },
    { startTime: '14:00', endTime: '15:00', isAvailable: true, price: 60 },
    { startTime: '15:00', endTime: '16:00', isAvailable: true, price: 60 },
    { startTime: '16:00', endTime: '17:00', isAvailable: false, price: 70, bookingId: 'existing-2' },
    { startTime: '17:00', endTime: '18:00', isAvailable: true, price: 70 },
    { startTime: '18:00', endTime: '19:00', isAvailable: true, price: 80 },
    { startTime: '19:00', endTime: '20:00', isAvailable: true, price: 80 },
  ];

  useEffect(() => {
    setVenue(mockVenue);
    if (mockVenue.sports[0]?.facilities[0]) {
      setSelectedFacility(mockVenue.sports[0].facilities[0]);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) {
      // In real app, fetch available slots for selected date and facility
      setAvailableSlots(mockTimeSlots);
    }
  }, [selectedDate, selectedFacility]);

  const handleDateSelect = (day: any) => {
    setSelectedDate(day.dateString);
    setSelectedTimeSlot(null);
    setShowCalendar(false);
  };

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    if (slot.isAvailable) {
      setSelectedTimeSlot(slot);
    }
  };

  const calculateTotalPrice = () => {
    if (!selectedTimeSlot || !selectedFacility) return 0;
    const basePrice = selectedTimeSlot.price * (duration / 60);
    return basePrice;
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTimeSlot || !selectedFacility) {
      Alert.alert('Missing Information', 'Please select date, time, and facility');
      return;
    }

    setLoading(true);

    try {
      const bookingData: Partial<Booking> = {
        venueId,
        facilityId: selectedFacility.id,
        sport: venue?.sports[0].sportName || 'Tennis',
        date: new Date(selectedDate),
        startTime: selectedTimeSlot.startTime,
        endTime: selectedTimeSlot.endTime,
        duration,
        totalPrice: calculateTotalPrice(),
        currency: 'USD',
        maxPlayers,
        isPublic,
        notes,
        players: [],
        equipment: [],
        status: 'pending'
      };

      // In real app, make API call to create booking
      await new Promise(resolve => setTimeout(resolve, 2000));

      Alert.alert(
        'Booking Successful!',
        `Your court is reserved for ${selectedDate} at ${selectedTimeSlot.startTime}`,
        [
          {
            text: 'View Booking',
            onPress: () => navigation.navigate('MyBookings')
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );

    } catch (error) {
      Alert.alert('Booking Failed', 'Please try again later');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderTimeSlot = (slot: TimeSlot) => (
    <TouchableOpacity
      key={`${slot.startTime}-${slot.endTime}`}
      style={[
        styles.timeSlot,
        !slot.isAvailable && styles.timeSlotUnavailable,
        selectedTimeSlot === slot && styles.timeSlotSelected
      ]}
      onPress={() => handleTimeSlotSelect(slot)}
      disabled={!slot.isAvailable}
    >
      <Text style={[
        styles.timeSlotText,
        !slot.isAvailable && styles.timeSlotTextUnavailable,
        selectedTimeSlot === slot && styles.timeSlotTextSelected
      ]}>
        {slot.startTime}
      </Text>
      <Text style={[
        styles.timeSlotPrice,
        !slot.isAvailable && styles.timeSlotTextUnavailable,
        selectedTimeSlot === slot && styles.timeSlotTextSelected
      ]}>
        ${slot.price}
      </Text>
    </TouchableOpacity>
  );

  if (!venue) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading venue...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card containerStyle={styles.venueCard}>
        <Text style={styles.venueName}>{venue.name}</Text>
        <Text style={styles.venueLocation}>
          {venue.location.city}, {venue.location.state}
        </Text>
      </Card>

      {/* Facility Selection */}
      <Card containerStyle={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Select Court/Facility</Text>
        {venue.sports[0]?.facilities.map((facility) => (
          <TouchableOpacity
            key={facility.id}
            style={[
              styles.facilityOption,
              selectedFacility?.id === facility.id && styles.facilityOptionSelected
            ]}
            onPress={() => setSelectedFacility(facility)}
          >
            <View style={styles.facilityInfo}>
              <Text style={styles.facilityName}>{facility.name}</Text>
              <Text style={styles.facilityDetails}>
                {facility.surface} • {facility.isIndoor ? 'Indoor' : 'Outdoor'}
              </Text>
              <Text style={styles.facilityFeatures}>
                {facility.features.join(' • ')}
              </Text>
            </View>
            <Text style={styles.facilityPrice}>
              ${facility.pricePerHour}/hour
            </Text>
          </TouchableOpacity>
        ))}
      </Card>

      {/* Date Selection */}
      <Card containerStyle={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Select Date</Text>
        <TouchableOpacity
          style={styles.dateSelector}
          onPress={() => setShowCalendar(true)}
        >
          <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
          <Text style={styles.dateSelectorText}>
            {selectedDate ? formatDate(selectedDate) : 'Choose date'}
          </Text>
          <Ionicons name="chevron-down" size={24} color={COLORS.gray400} />
        </TouchableOpacity>
      </Card>

      {/* Time Selection */}
      {selectedDate && (
        <Card containerStyle={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Available Times</Text>
          <View style={styles.timeSlotsGrid}>
            {availableSlots.map(renderTimeSlot)}
          </View>
        </Card>
      )}

      {/* Game Settings */}
      {selectedTimeSlot && (
        <Card containerStyle={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Game Settings</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Duration (minutes)</Text>
            <View style={styles.durationSelector}>
              {[60, 90, 120].map((mins) => (
                <TouchableOpacity
                  key={mins}
                  style={[
                    styles.durationOption,
                    duration === mins && styles.durationOptionSelected
                  ]}
                  onPress={() => setDuration(mins)}
                >
                  <Text style={[
                    styles.durationOptionText,
                    duration === mins && styles.durationOptionTextSelected
                  ]}>
                    {mins}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Max Players</Text>
            <View style={styles.playerSelector}>
              {[2, 4, 6, 8].map((players) => (
                <TouchableOpacity
                  key={players}
                  style={[
                    styles.playerOption,
                    maxPlayers === players && styles.playerOptionSelected
                  ]}
                  onPress={() => setMaxPlayers(players)}
                >
                  <Text style={[
                    styles.playerOptionText,
                    maxPlayers === players && styles.playerOptionTextSelected
                  ]}>
                    {players}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <CheckBox
            title="Make this game public (others can join)"
            checked={isPublic}
            onPress={() => setIsPublic(!isPublic)}
            containerStyle={styles.checkboxContainer}
            textStyle={styles.checkboxText}
            checkedColor={COLORS.primary}
          />

          <Input
            placeholder="Add notes (optional)"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            inputContainerStyle={styles.notesInput}
            inputStyle={styles.notesInputText}
          />
        </Card>
      )}

      {/* Booking Summary */}
      {selectedTimeSlot && (
        <Card containerStyle={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Booking Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Date:</Text>
            <Text style={styles.summaryValue}>{formatDate(selectedDate)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Time:</Text>
            <Text style={styles.summaryValue}>
              {selectedTimeSlot.startTime} - {selectedTimeSlot.endTime}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Court:</Text>
            <Text style={styles.summaryValue}>{selectedFacility?.name}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duration:</Text>
            <Text style={styles.summaryValue}>{duration} minutes</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${calculateTotalPrice()}</Text>
          </View>

          <Button
            title="Book Now"
            buttonStyle={styles.bookButton}
            titleStyle={styles.bookButtonText}
            onPress={handleBooking}
            loading={loading}
            disabled={loading}
          />
        </Card>
      )}

      {/* Calendar Modal */}
      <Modal
        visible={showCalendar}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCalendar(false)}
      >
        <View style={styles.calendarModal}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => setShowCalendar(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.calendarTitle}>Select Date</Text>
            <View style={styles.placeholder} />
          </View>

          <Calendar
            onDayPress={handleDateSelect}
            markedDates={{
              [selectedDate]: {
                selected: true,
                selectedColor: COLORS.primary
              }
            }}
            minDate={new Date().toISOString().split('T')[0]}
            maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
            theme={{
              selectedDayBackgroundColor: COLORS.primary,
              todayTextColor: COLORS.primary,
              arrowColor: COLORS.primary,
            }}
          />
        </View>
      </Modal>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  venueCard: {
    borderRadius: 12,
    margin: 16,
    marginBottom: 8,
  },
  venueName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  venueLocation: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  sectionCard: {
    borderRadius: 12,
    margin: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  facilityOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  facilityOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '20',
  },
  facilityInfo: {
    flex: 1,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  facilityDetails: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  facilityFeatures: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  facilityPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.gray100,
    borderRadius: 8,
    gap: 12,
  },
  dateSelectorText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    minWidth: 80,
  },
  timeSlotSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  timeSlotUnavailable: {
    backgroundColor: COLORS.gray100,
    borderColor: COLORS.gray200,
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  timeSlotTextSelected: {
    color: COLORS.white,
  },
  timeSlotTextUnavailable: {
    color: COLORS.textDisabled,
  },
  timeSlotPrice: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  settingRow: {
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  durationSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  durationOption: {
    backgroundColor: COLORS.gray100,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.gray200,
  },
  durationOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  durationOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  durationOptionTextSelected: {
    color: COLORS.white,
  },
  playerSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  playerOption: {
    backgroundColor: COLORS.gray100,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    minWidth: 50,
    alignItems: 'center',
  },
  playerOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  playerOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  playerOptionTextSelected: {
    color: COLORS.white,
  },
  checkboxContainer: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 0,
    marginLeft: 0,
    marginBottom: 16,
  },
  checkboxText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: 'normal',
  },
  notesInput: {
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 0,
  },
  notesInputText: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  summaryCard: {
    borderRadius: 12,
    margin: 16,
    backgroundColor: COLORS.primary + '10',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  bookButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
  },
  bookButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  calendarModal: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cancelButton: {
    fontSize: 16,
    color: COLORS.primary,
  },
  calendarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  placeholder: {
    width: 60,
  },
});

export default VenueBookingScreen;
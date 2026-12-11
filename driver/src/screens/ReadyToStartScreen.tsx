import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useTrip } from '../context/TripContext';
import { fullPlaceName, updateBookingStatus } from '../data/mockData';
import AppHeader from '../components/AppHeader';
import SuccessPill from '../components/SuccessPill';
import BookingInfoCard from '../components/BookingInfoCard';
import DetailRow from '../components/DetailRow';
import ChecklistSummary from '../components/ChecklistSummary';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { rs, shadow, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'ReadyToStart'>;

const ReadyToStartScreen: React.FC<Props> = ({ navigation }) => {
  const { state, dispatch } = useTrip();
  const booking = state.currentBooking;

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onMenu={() => {}} showBell />
        <Text style={styles.empty}>No active booking.</Text>
      </SafeAreaView>
    );
  }

  const handleStart = () => {
    dispatch({ type: 'START_TRIP', startTime: Date.now() });
    updateBookingStatus(booking.id, 'In Progress');
    navigation.replace('TripInProgress');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onMenu={() => {}} showBell />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Booking Accepted</Text>
        <View style={styles.pill}>
          <SuccessPill label="You are assigned to this trip" />
        </View>

        <BookingInfoCard bookingNo={booking.bookingNo} date={booking.date} />

        <View style={styles.details}>
          <DetailRow icon="person-outline" label="Guest / Customer" value={booking.customer} />
          <DetailRow icon="time-outline" label="Pickup Time" value={booking.pickupTime} />
          <DetailRow
            icon="location-outline"
            label="Pickup Location"
            value={booking.pickup.name}
            subValue={booking.pickup.address}
          />
          <DetailRow
            icon="flag-outline"
            label="Drop Location"
            value={fullPlaceName(booking.drop)}
            subValue={booking.drop.address}
          />
          <DetailRow
            icon="car-outline"
            label="Vehicle"
            value={booking.vehicle.model}
            subValue={booking.vehicle.number}
            showDivider={false}
          />
        </View>

        <ChecklistSummary items={state.checklist} />
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton title="Start Trip" leftIcon="play" onPress={handleStart} />
      </SafeAreaView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  empty: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  title: {
    fontSize: rs(24),
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  pill: { marginTop: spacing.md, marginBottom: spacing.xl },
  details: { marginVertical: spacing.md },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    ...shadow,
  },
});

export default ReadyToStartScreen;

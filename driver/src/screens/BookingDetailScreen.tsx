import React from 'react';
import { Alert, Linking, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { getBookingById, updateBookingStatus } from '../data/mockData';
import { useTrip } from '../context/TripContext';
import AppHeader from '../components/AppHeader';
import StatusBadge from '../components/StatusBadge';
import RouteTimeline from '../components/RouteTimeline';
import DetailRow from '../components/DetailRow';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, shadow, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingDetail'>;

const BookingDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const booking = getBookingById(route.params.bookingId);
  const { dispatch } = useTrip();

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onBack={navigation.goBack} />
        <Text style={styles.notFound}>Booking not found.</Text>
      </SafeAreaView>
    );
  }

  const handleAccept = () => {
    updateBookingStatus(booking.id, 'Accepted');
    dispatch({ type: 'SELECT_BOOKING', booking });
    dispatch({ type: 'ACCEPT' });
    navigation.navigate('SafetyCheck', { bookingId: booking.id });
  };

  const handleDecline = () => {
    Alert.alert('Decline Trip', 'Are you sure you want to decline this booking?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline',
        style: 'destructive',
        onPress: () => {
          updateBookingStatus(booking.id, 'Declined');
          navigation.goBack();
        },
      },
    ]);
  };

  const callAdmin = () => {
    Linking.openURL('tel:' + booking.assignedByPhone).catch(() =>
      Alert.alert('Unable to call', 'Calling is not supported on this device.'),
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onBack={navigation.goBack} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.strip}>
          <Text style={styles.bookingNo}>Booking #{booking.bookingNo}</Text>
          <StatusBadge status={booking.status} />
        </View>

        <View style={styles.section}>
          <RouteTimeline variant="detailed" time={booking.pickupTime} pickup={booking.pickup} drop={booking.drop} />
        </View>

        <View style={styles.details}>
          <DetailRow icon="person-outline" label="Guest Name" value={booking.guestName} />
          <DetailRow icon="people-outline" label="No. of Passengers" value={String(booking.passengers)} />
          <DetailRow icon="car-outline" label="Vehicle" value={booking.vehicle.model} subValue={booking.vehicle.number} />
          <DetailRow
            icon="document-text-outline"
            label="Assigned By"
            value={booking.assignedBy}
            right={
              <TouchableOpacity style={styles.callBtn} onPress={callAdmin} accessibilityLabel="Call Operations Admin">
                <Ionicons name="call" size={rs(18)} color={colors.primary} />
              </TouchableOpacity>
            }
          />
          <DetailRow
            icon="create-outline"
            label="Special Instructions"
            value={booking.specialInstructions}
            showDivider={false}
          />
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton title="Accept Trip" onPress={handleAccept} style={styles.footerBtn} />
        <PrimaryButton title="Decline" variant="outline" onPress={handleDecline} style={styles.footerBtn} />
      </SafeAreaView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  notFound: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.highlight,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
  },
  bookingNo: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  section: {
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.xl,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  details: { paddingHorizontal: spacing.screen },
  callBtn: {
    width: rs(40),
    height: rs(40),
    borderRadius: rs(20),
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    borderRadius: radius.card,
    ...shadow,
  },
  footerBtn: { flex: 1 },
});

export default BookingDetailScreen;

import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import QRCode from 'react-native-qrcode-svg';
import { IoniconName, RootStackParamList } from '../types';
import { useTrip } from '../context/TripContext';
import { fullPlaceName } from '../data/mockData';
import { formatCurrency } from '../utils/format';
import { useBlockBack } from '../utils/useBlockBack';
import AppHeader from '../components/AppHeader';
import BookingInfoCard from '../components/BookingInfoCard';
import SecondaryButton from '../components/SecondaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'CollectPayment'>;

const CompactRow: React.FC<{ icon: IoniconName; label: string; value: string; right?: string; last?: boolean }> = ({
  icon,
  label,
  value,
  right,
  last,
}) => (
  <View style={[styles.cRow, !last && styles.cDivider]}>
    <Ionicons name={icon} size={rs(18)} color={colors.primary} style={styles.cIcon} />
    <Text style={styles.cLabel}>{label}</Text>
    <Text style={styles.cValue}>{value}</Text>
    {right ? <Text style={styles.cRight}>{right}</Text> : null}
  </View>
);

const CollectPaymentScreen: React.FC<Props> = ({ navigation }) => {
  useBlockBack();
  const { state, dispatch } = useTrip();
  const booking = state.currentBooking;
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onMenu={() => {}} showBell />
        <Text style={styles.empty}>No active booking.</Text>
      </SafeAreaView>
    );
  }

  const upiString =
    'upi://pay?pa=' +
    booking.upiId +
    '&pn=' +
    encodeURIComponent(booking.merchant) +
    '&am=' +
    booking.amount +
    '&cu=INR&tn=' +
    encodeURIComponent(booking.bookingNo);

  // Mock "payment status" API: wait 2s, then treat as paid.
  const checkStatus = () => {
    setChecking(true);
    timer.current = setTimeout(() => {
      const transactionRef = 'STT-PAY-' + booking.bookingNo.replace(/\D/g, '');
      const paidAt = new Date().toISOString();
      dispatch({ type: 'PAYMENT_RECEIVED', payment: { ref: transactionRef, paidAt } });
      navigation.replace('PaymentConfirmed', { transactionRef, paidAt });
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onMenu={() => {}} showBell />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Trip Completed</Text>
        <Text style={styles.subtitle}>Please collect payment from guest</Text>

        <BookingInfoCard bookingNo={booking.bookingNo} date={booking.date} />

        <View style={styles.details}>
          <CompactRow icon="person-outline" label="Driver" value={booking.driverName} />
          <CompactRow icon="location-outline" label="Pickup" value={booking.pickup.name} right={booking.pickupTime} />
          <CompactRow icon="flag-outline" label="Drop" value={fullPlaceName(booking.drop)} />
          <CompactRow
            icon="car-outline"
            label="Vehicle"
            value={booking.vehicle.model + ' (' + booking.vehicle.number + ')'}
            last
          />
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount Payable</Text>
          <Text style={styles.amount}>{formatCurrency(booking.amount)}</Text>
        </View>

        <View style={styles.qrBlock}>
          <View style={styles.qrFrame}>
            <QRCode value={upiString} size={150} color={colors.textPrimary} backgroundColor={colors.white} />
          </View>
          <Text style={styles.scan}>Scan to pay</Text>
          <Text style={styles.merchant}>{booking.merchant}</Text>
          <Text style={styles.small}>Merchant: {booking.merchant}</Text>
          <Text style={styles.small}>Payment goes directly to the company account</Text>
        </View>

        <SecondaryButton
          title={checking ? 'Checking Payment…' : 'Check Payment Status'}
          icon="refresh"
          loading={checking}
          onPress={checkStatus}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  empty: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  title: { fontSize: rs(24), fontWeight: '700', color: colors.primary, textAlign: 'center', marginTop: spacing.sm },
  subtitle: {
    fontSize: font.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  details: { marginVertical: spacing.sm },
  cRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  cDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  cIcon: { width: rs(28) },
  cLabel: { width: rs(70), fontSize: font.label, color: colors.textSecondary },
  cValue: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  cRight: { fontSize: font.label, fontWeight: '600', color: colors.textSecondary, marginLeft: spacing.sm },
  amountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  amountLabel: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  amount: { fontSize: rs(28), fontWeight: '700', color: colors.primary },
  qrBlock: { alignItems: 'center', marginVertical: spacing.xl },
  qrFrame: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  scan: { fontSize: font.label, color: colors.textSecondary, marginTop: spacing.md },
  merchant: { fontSize: font.value, fontWeight: '700', color: colors.primary, marginTop: 2 },
  small: { fontSize: font.small, color: colors.textSecondary, marginTop: 2, textAlign: 'center' },
});

export default CollectPaymentScreen;

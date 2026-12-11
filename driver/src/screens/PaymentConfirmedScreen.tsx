import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { dutyKm, useTrip } from '../context/TripContext';
import { fullPlaceName, updateBookingStatus } from '../data/mockData';
import { formatCurrency, formatDateTime } from '../utils/format';
import AppHeader from '../components/AppHeader';
import SummaryTable from '../components/SummaryTable';
import PrimaryButton from '../components/PrimaryButton';
import OdometerModal from '../components/OdometerModal';
import { makeFuelEntry } from '../utils/fuel';
import SecondaryButton from '../components/SecondaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, shadow, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentConfirmed'>;

const PaymentConfirmedScreen: React.FC<Props> = ({ navigation, route }) => {
  const { state, dispatch } = useTrip();
  const booking = state.currentBooking;
  const { transactionRef, paidAt } = route.params;
  const scale = useRef(new Animated.Value(0)).current;
  const [askKm, setAskKm] = useState(false);

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
  }, [scale]);

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onMenu={() => {}} showBell />
        <Text style={styles.empty}>No active booking.</Text>
      </SafeAreaView>
    );
  }

  const amount = formatCurrency(booking.amount);

  const { garageOut, garageIn } = state.odometer;
  const km = garageOut && garageIn ? dutyKm({ garageOut: garageOut.km, garageIn: garageIn.km }) : null;
  const fmtKm = (n: number) => n.toLocaleString('en-IN') + ' km';

  // Estimated diesel cost: KM driven ÷ vehicle average × latest diesel rate.
  // Diesel actually filled during this duty (entries made after leaving the office).
  const dutyStart = garageOut ? new Date(garageOut.at).getTime() : state.startTime ?? Date.now();
  const fills = state.fleet.fuel.filter(
    (f) => f.vehicleNo === booking.vehicle.number && new Date(f.date).getTime() >= dutyStart,
  );
  const dieselCost = fills.reduce((s, f) => s + f.amount, 0);
  const dieselLitres = fills.reduce((s, f) => s + f.litres, 0);
  const earning = booking.amount - dieselCost;

  const handleComplete = () => {
    updateBookingStatus(booking.id, 'Completed');
    dispatch({ type: 'COMPLETE' });
    navigation.reset({ index: 0, routes: [{ name: 'MyDuties' }] });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onMenu={() => {}} showBell />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
          <Ionicons name="checkmark" size={rs(54)} color={colors.success} />
        </Animated.View>

        <Text style={styles.title}>Payment Received</Text>
        <Text style={styles.received}>{amount} received by company</Text>
        <Text style={styles.thanks}>Thank you!</Text>

        <View style={styles.infoCard}>
          <View style={[styles.infoRow, styles.infoDivider]}>
            <Text style={styles.infoLabel}>Transaction Ref.</Text>
            <Text style={styles.infoValue}>{transactionRef}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date & Time</Text>
            <Text style={styles.infoValue}>{formatDateTime(new Date(paidAt))}</Text>
          </View>
        </View>

        <Text style={styles.section}>Trip Summary</Text>
        <SummaryTable
          rows={[
            { label: 'Booking No.', value: booking.bookingNo },
            { label: 'Driver', value: booking.driverName },
            { label: 'Pickup', value: booking.pickup.name, sub: booking.pickupTime },
            { label: 'Drop', value: fullPlaceName(booking.drop) },
            { label: 'Vehicle', value: booking.vehicle.model + ' (' + booking.vehicle.number + ')' },
            { label: 'Amount', value: amount, emphasis: 'amount' as const },
          ]}
        />

        {km !== null && garageOut && garageIn ? (
          <>
            <Text style={styles.section}>KM Summary</Text>
            <View style={styles.kmRow}>
              <View style={styles.kmBox}>
                <Text style={styles.kmValue}>{garageOut.km.toLocaleString('en-IN')}</Text>
                <Text style={styles.kmLabel}>Start (office)</Text>
              </View>
              <View style={styles.kmBox}>
                <Text style={styles.kmValue}>{garageIn.km.toLocaleString('en-IN')}</Text>
                <Text style={styles.kmLabel}>End (office)</Text>
              </View>
              <View style={[styles.kmBox, styles.kmEmpty]}>
                <Text style={[styles.kmValue, { color: colors.pendingText }]}>{fmtKm(km)}</Text>
                <Text style={styles.kmLabel}>Total run</Text>
              </View>
            </View>
          </>
        ) : null}

        {fills.length > 0 && (
          <>
            <Text style={styles.section}>Diesel Filled</Text>
            <View style={styles.fuelCard}>
              {fills.map((f) => (
                <View key={f.id} style={styles.fuelRow}>
                  <View style={styles.flexShrink}>
                    <Text style={styles.fuelValue}>
                      {f.litres} L · {f.pump}
                    </Text>
                    <Text style={styles.fuelLabel}>
                      {f.payment}
                      {f.cardNo ? ' ' + f.cardNo : ''}
                      {f.invoiceNo ? ' · Inv ' + f.invoiceNo : ''}
                    </Text>
                  </View>
                  <Text style={styles.fuelValue}>{formatCurrency(f.amount)}</Text>
                </View>
              ))}
              <View style={[styles.fuelRow, styles.fuelTotal]}>
                <Text style={styles.fuelTotalLabel}>Diesel cost ({dieselLitres.toFixed(2)} L)</Text>
                <Text style={[styles.fuelTotalValue, { color: colors.danger }]}>− {formatCurrency(dieselCost)}</Text>
              </View>
              <View style={[styles.fuelRow, styles.noBorder]}>
                <Text style={styles.fuelTotalLabel}>Net Earning (after diesel)</Text>
                <Text style={[styles.fuelTotalValue, { color: earning >= 0 ? colors.success : colors.danger }]}>
                  {formatCurrency(earning)}
                </Text>
              </View>
            </View>
          </>
        )}

        <SecondaryButton
          title={fills.length ? 'Add Another Diesel Entry' : 'Filled Diesel? Add Entry'}
          icon="water-outline"
          onPress={() => navigation.navigate('FuelEntry')}
          style={styles.addFuel}
        />

        {!km && (
          <Text style={styles.kmHint}>Tap "Reached Office" when you are back, to enter the last meter reading.</Text>
        )}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        {garageIn ? (
          <PrimaryButton title="Complete Duty" leftIcon="checkmark-circle" onPress={handleComplete} />
        ) : (
          <PrimaryButton title="Reached Office" leftIcon="business" onPress={() => setAskKm(true)} />
        )}
      </SafeAreaView>

      <OdometerModal
        visible={askKm}
        title="Reached Office – End KM"
        subtitle={booking.vehicle.model + ' | ' + booking.vehicle.number}
        minKm={garageOut?.km}
        submitLabel="Save"
        onClose={() => setAskKm(false)}
        onSubmit={(reading, fuel) => {
          if (fuel) {
            dispatch({
              type: 'ADD_FUEL',
              entry: makeFuelEntry(state.fleet, booking, reading.km, fuel),
            });
          }
          dispatch({ type: 'RECORD_KM', point: 'garageIn', reading });
          setAskKm(false);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl, alignItems: 'stretch' },
  empty: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  circle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  title: { fontSize: rs(24), fontWeight: '700', color: colors.primary, textAlign: 'center', marginTop: spacing.lg },
  received: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginTop: 6 },
  thanks: { fontSize: font.body, color: colors.textSecondary, textAlign: 'center', marginTop: 2 },
  infoCard: {
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },
  infoDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.secondaryBorder },
  infoLabel: { fontSize: font.body, color: colors.textSecondary },
  infoValue: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary, flexShrink: 1, textAlign: 'right' },
  section: {
    fontSize: rs(18),
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  kmRow: { flexDirection: 'row', gap: spacing.sm },
  kmBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    paddingVertical: spacing.md,
    paddingHorizontal: 4,
  },
  kmEmpty: { backgroundColor: colors.pendingBg },
  kmValue: { fontSize: font.body, fontWeight: '700', color: colors.primary },
  kmLabel: { fontSize: font.small, color: colors.textSecondary, marginTop: 2, textAlign: 'center' },
  fuelCard: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: spacing.lg },
  fuelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  noBorder: { borderBottomWidth: 0 },
  fuelTotal: { borderTopWidth: 1, borderTopColor: colors.border },
  fuelLabel: { fontSize: font.label, color: colors.textSecondary },
  fuelValue: { fontSize: font.label, fontWeight: '600', color: colors.textPrimary },
  fuelTotalLabel: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  fuelTotalValue: { fontSize: font.value, fontWeight: '700' },
  flexShrink: { flexShrink: 1, marginRight: spacing.sm },
  addFuel: { marginTop: spacing.lg },
  fuelNote: { fontSize: font.small, color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
  kmHint: { fontSize: font.label, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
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

export default PaymentConfirmedScreen;

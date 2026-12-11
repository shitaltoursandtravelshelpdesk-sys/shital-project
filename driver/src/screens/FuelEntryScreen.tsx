import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FuelPayment, RootStackParamList } from '../types';
import { useTrip } from '../context/TripContext';
import { bookings, driver, FUEL_CARDS, PETROL_PUMPS, vehicleCodes } from '../data/mockData';
import { formatCurrency, formatDate } from '../utils/format';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'FuelEntry'>;

const PAYMENTS: FuelPayment[] = ['CARD', 'ONLINE', 'CASH'];
const num = (t: string) => t.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

const Chips: React.FC<{ options: string[]; value: string; onChange: (v: string) => void }> = ({ options, value, onChange }) => (
  <View style={styles.chips}>
    {options.map((o) => (
      <TouchableOpacity key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipOn]}>
        <Text style={[styles.chipText, value === o && styles.chipTextOn]}>{o}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string; error?: string }> = ({
  label,
  children,
  hint,
  error,
}) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    {children}
    {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
  </View>
);

const FuelEntryScreen: React.FC<Props> = ({ navigation }) => {
  const { state, dispatch } = useTrip();
  const booking = state.currentBooking ?? bookings[0];
  const vehicle = booking.vehicle;
  const carCode = vehicleCodes[vehicle.number] ?? '-';

  const prevFill = [...state.fleet.fuel].reverse().find((f) => f.vehicleNo === vehicle.number);
  const lastKm = state.fleet.lastKm[vehicle.number];
  const startKm = prevFill?.closeKm ?? lastKm ?? 0;
  const minKm = Math.max(startKm, lastKm ?? 0);

  const [closeKm, setCloseKm] = useState('');
  const [amount, setAmount] = useState('');
  const [litres, setLitres] = useState('');
  const [payment, setPayment] = useState<FuelPayment | ''>('');
  const [cardNo, setCardNo] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [pump, setPump] = useState('');
  const [location, setLocation] = useState(state.currentBooking ? booking.pickup.name + ' → ' + booking.drop.name : '');

  const close = Number(closeKm);
  const lit = Number(litres);
  const amt = Number(amount);
  const totalKm = closeKm ? close - startKm : 0;
  const avg = totalKm > 0 && lit > 0 ? totalKm / lit : 0;
  const rate = amt > 0 && lit > 0 ? amt / lit : 0;

  const kmError =
    closeKm && close < minKm
      ? `Cannot be less than ${minKm.toLocaleString('en-IN')} km (last reading)`
      : closeKm && close - startKm > 3000
        ? 'More than 3,000 km since last fill. Please check the reading.'
        : '';

  const missing = [
    !closeKm && 'meter reading',
    !(amt > 0) && 'amount',
    !(lit > 0) && 'litres',
    !payment && 'payment type',
    payment === 'CARD' && !cardNo && 'card no.',
    !pump && 'petrol pump',
  ].filter(Boolean) as string[];
  const ready = missing.length === 0 && !kmError;

  const save = () => {
    dispatch({
      type: 'ADD_FUEL',
      entry: {
        id: String(Date.now()),
        date: new Date().toISOString(),
        vehicleNo: vehicle.number,
        vehicleModel: vehicle.model,
        carCode,
        driver: driver.name,
        startKm,
        closeKm: close,
        amount: amt,
        litres: lit,
        payment: payment as FuelPayment,
        cardNo: payment === 'CARD' ? cardNo : undefined,
        invoiceNo: invoiceNo.trim() || undefined,
        pump,
        location: location.trim() || '-',
      },
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onBack={navigation.goBack} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Add Diesel Entry</Text>

          {/* Auto-filled */}
          <View style={styles.auto}>
            <View style={styles.autoRow}>
              <Text style={styles.autoLabel}>Date</Text>
              <Text style={styles.autoValue}>{formatDate(new Date())}</Text>
            </View>
            <View style={styles.autoRow}>
              <Text style={styles.autoLabel}>Car</Text>
              <Text style={styles.autoValue}>
                {vehicle.number} · {vehicle.model.replace('Toyota ', '')} · {carCode}
              </Text>
            </View>
            <View style={styles.autoRow}>
              <Text style={styles.autoLabel}>Driver</Text>
              <Text style={styles.autoValue}>{driver.name}</Text>
            </View>
            <View style={[styles.autoRow, styles.noBorder]}>
              <Text style={styles.autoLabel}>Start KM (last fill)</Text>
              <Text style={styles.autoValue}>{startKm.toLocaleString('en-IN')}</Text>
            </View>
          </View>

          <Field label="Close KM – meter reading now *" error={kmError}>
            <TextInput
              style={[styles.input, styles.bigInput, !!kmError && styles.inputError]}
              value={closeKm}
              onChangeText={(t) => setCloseKm(t.replace(/[^0-9]/g, '').slice(0, 7))}
              keyboardType="number-pad"
              placeholder={'More than ' + minKm.toLocaleString('en-IN')}
              placeholderTextColor={colors.textSecondary}
            />
          </Field>

          <View style={styles.row2}>
            <View style={styles.flex}>
              <Field label="Amount (₹) *">
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={(t) => setAmount(num(t))}
                  keyboardType="decimal-pad"
                  placeholder="3445.80"
                  placeholderTextColor={colors.textSecondary}
                />
              </Field>
            </View>
            <View style={styles.flex}>
              <Field label="Volume (Litre) *">
                <TextInput
                  style={styles.input}
                  value={litres}
                  onChangeText={(t) => setLitres(num(t))}
                  keyboardType="decimal-pad"
                  placeholder="35.19"
                  placeholderTextColor={colors.textSecondary}
                />
              </Field>
            </View>
          </View>

          {/* Live calculation */}
          <View style={styles.calc}>
            <View style={styles.calcBox}>
              <Text style={styles.calcValue}>{totalKm > 0 ? totalKm.toLocaleString('en-IN') : '–'}</Text>
              <Text style={styles.calcLabel}>Total KM</Text>
            </View>
            <View style={styles.calcBox}>
              <Text style={[styles.calcValue, avg > 0 && avg < 7 && { color: colors.danger }]}>
                {avg > 0 ? avg.toFixed(2) : '–'}
              </Text>
              <Text style={styles.calcLabel}>Average (km/L)</Text>
            </View>
            <View style={styles.calcBox}>
              <Text style={styles.calcValue}>{rate > 0 ? formatCurrency(Math.round(rate * 100) / 100) : '–'}</Text>
              <Text style={styles.calcLabel}>Rate / Litre</Text>
            </View>
          </View>
          {avg > 0 && avg < 7 && (
            <Text style={styles.error}>Average is very low. Please check KM and litres.</Text>
          )}

          <Field label="Payment *">
            <Chips options={PAYMENTS} value={payment} onChange={(v) => setPayment(v as FuelPayment)} />
          </Field>
          {payment === 'CARD' && (
            <Field label="Card No. *">
              <Chips options={FUEL_CARDS} value={cardNo} onChange={setCardNo} />
            </Field>
          )}

          <Field label="Petrol Pump *">
            <Chips options={PETROL_PUMPS} value={pump} onChange={setPump} />
          </Field>

          <Field label="Invoice / Receipt No.">
            <TextInput
              style={styles.input}
              value={invoiceNo}
              onChangeText={setInvoiceNo}
              autoCapitalize="characters"
              placeholder="e.g. J2312"
              placeholderTextColor={colors.textSecondary}
            />
          </Field>

          <Field label="Location / Duty">
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Full day ITC Narmada"
              placeholderTextColor={colors.textSecondary}
            />
          </Field>


          <PrimaryButton title="Save Diesel Entry" leftIcon="checkmark" onPress={save} disabled={!ready} style={styles.submit} />
          {!ready && missing.length > 0 && (
            <Text style={styles.helper}>
              <Ionicons name="information-circle-outline" size={rs(13)} /> Still needed: {missing.join(', ')}
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl * 2 },
  title: { fontSize: font.title, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
  auto: { backgroundColor: colors.highlight, borderRadius: radius.card, paddingHorizontal: spacing.lg, marginTop: spacing.md },
  autoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.secondaryBorder,
  },
  noBorder: { borderBottomWidth: 0 },
  autoLabel: { fontSize: font.label, color: colors.textSecondary },
  autoValue: { fontSize: font.label, fontWeight: '700', color: colors.textPrimary, flexShrink: 1, textAlign: 'right', marginLeft: spacing.sm },
  field: { marginTop: spacing.md },
  label: { fontSize: font.label, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    height: rs(48),
    fontSize: font.body,
    color: colors.textPrimary,
  },
  bigInput: { height: rs(54), fontSize: rs(20), fontWeight: '700', letterSpacing: 1, marginBottom: spacing.sm },
  inputError: { borderColor: colors.danger },
  error: { fontSize: font.label, color: colors.danger, marginTop: spacing.xs },
  hint: { fontSize: font.label, color: colors.textSecondary, marginTop: spacing.xs },
  row2: { flexDirection: 'row', gap: spacing.md },
  calc: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  calcBox: { flex: 1, alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.card, paddingVertical: spacing.md },
  calcValue: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  calcLabel: { fontSize: font.small, color: colors.textSecondary, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.label, color: colors.primary, fontWeight: '600' },
  chipTextOn: { color: colors.white },
  submit: { marginTop: spacing.xl },
  helper: { fontSize: font.label, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
});

export default FuelEntryScreen;

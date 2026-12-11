import React, { useMemo, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import { dutyKm, useTrip } from '../context/TripContext';
import { bookings, vehicleCodes } from '../data/mockData';
import { formatCurrency } from '../utils/format';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'FuelLog'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');
/** → "03-11-2026" (same format as the office sheet) */
const sheetDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
};
const km = (n: number) => n.toLocaleString('en-IN');

const FuelLogScreen: React.FC<Props> = ({ navigation }) => {
  const { state } = useTrip();
  const [tab, setTab] = useState<'diesel' | 'km'>('diesel');
  // Pagination: newest PAGE rows first, "Show more" adds the next PAGE.
  const PAGE = 10;
  const [shown, setShown] = useState(PAGE);
  const vehicle = (state.currentBooking ?? bookings[0]).vehicle;

  const now = new Date();
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const shiftMonth = (delta: number) => {
    setShown(PAGE);
    setMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  // Recomputed only when the log, vehicle or month changes (not on tab switches).
  const { fuel, trips, totals, tripTotalKm } = useMemo(() => {
    const inMonth = (iso: string) => {
      const d = new Date(iso);
      return d.getFullYear() === month.y && d.getMonth() === month.m;
    };
    const f = state.fleet.fuel.filter((x) => x.vehicleNo === vehicle.number && inMonth(x.date));
    const t = state.fleet.tripLogs.filter((x) => x.vehicleNo === vehicle.number && inMonth(x.date));
    return {
      fuel: f,
      trips: t,
      totals: f.reduce(
        (acc, x) => ({ amount: acc.amount + x.amount, litres: acc.litres + x.litres, km: acc.km + (x.closeKm - x.startKm) }),
        { amount: 0, litres: 0, km: 0 },
      ),
      tripTotalKm: t.reduce((s, x) => s + dutyKm(x), 0),
    };
  }, [state.fleet.fuel, state.fleet.tripLogs, vehicle.number, month]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onBack={navigation.goBack} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Vehicle Log</Text>
        <Text style={styles.subtitle}>
          {vehicle.number} · {vehicle.model} · {vehicleCodes[vehicle.number] ?? '-'}
        </Text>

        <View style={styles.monthRow}>
          <TouchableOpacity onPress={() => shiftMonth(-1)} hitSlop={10}>
            <Ionicons name="chevron-back" size={rs(22)} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.month}>
            {MONTHS[month.m]}'{month.y}
          </Text>
          <TouchableOpacity onPress={() => shiftMonth(1)} hitSlop={10}>
            <Ionicons name="chevron-forward" size={rs(22)} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          {(['diesel', 'km'] as const).map((t) => (
            <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabOn]} onPress={() => {
                setTab(t);
                setShown(PAGE);
              }}>
              <Text style={[styles.tabText, tab === t && styles.tabTextOn]}>{t === 'diesel' ? 'Diesel Entry' : 'Trip KM'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'diesel' ? (
          <>
            <View style={styles.totals}>
              <View style={styles.totalBox}>
                <Text style={styles.totalValue}>{formatCurrency(Math.round(totals.amount))}</Text>
                <Text style={styles.totalLabel}>Amount</Text>
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalValue}>{totals.litres.toFixed(1)} L</Text>
                <Text style={styles.totalLabel}>Diesel</Text>
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalValue}>{totals.litres ? (totals.km / totals.litres).toFixed(2) : '–'}</Text>
                <Text style={styles.totalLabel}>Avg km/L</Text>
              </View>
            </View>

            {fuel.length === 0 && <Text style={styles.empty}>No diesel entries this month.</Text>}
            {fuel
              .map((f, i) => ({ f, sr: i + 1 }))
              .reverse()
              .slice(0, shown)
              .map(({ f, sr }) => {
                const total = f.closeKm - f.startKm;
                const avg = f.litres ? total / f.litres : 0;
                const low = avg > 0 && avg < 7;
                return (
                  <View key={f.id} style={[styles.card, low && styles.cardLow]}>
                    <View style={styles.cardTop}>
                      <Text style={styles.sr}>#{sr}</Text>
                      <Text style={styles.date}>{sheetDate(f.date)}</Text>
                      <Text style={styles.amount}>{formatCurrency(f.amount)}</Text>
                    </View>
                    <Text style={styles.loc}>{f.location}</Text>
                    <View style={styles.grid}>
                      <Text style={styles.cell}>St. KM {km(f.startKm)}</Text>
                      <Text style={styles.cell}>Cl. KM {km(f.closeKm)}</Text>
                      <Text style={styles.cell}>Total {km(total)} km</Text>
                      <Text style={styles.cell}>{f.litres} L</Text>
                      <Text style={[styles.cell, low && { color: colors.danger, fontWeight: '700' }]}>
                        Avg {avg ? avg.toFixed(2) : '–'}
                      </Text>
                      <Text style={styles.cell}>
                        {f.payment}
                        {f.cardNo ? ' ' + f.cardNo : ''}
                      </Text>
                    </View>
                    <Text style={styles.meta}>
                      {f.pump}
                      {f.invoiceNo ? ' · Inv ' + f.invoiceNo : ''} · {f.driver}
                    </Text>
                  </View>
                );
              })}
            {fuel.length > shown && (
              <TouchableOpacity style={styles.more} onPress={() => setShown((v) => v + PAGE)}>
                <Text style={styles.moreText}>Show more ({fuel.length - shown} left)</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <>
            <View style={styles.totals}>
              <View style={styles.totalBox}>
                <Text style={styles.totalValue}>{trips.length}</Text>
                <Text style={styles.totalLabel}>Duties</Text>
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalValue}>{km(tripTotalKm)}</Text>
                <Text style={styles.totalLabel}>Total km</Text>
              </View>
            </View>

            {trips.length === 0 && <Text style={styles.empty}>No completed duties this month.</Text>}
            {[...trips].reverse().slice(0, shown).map((t) => (
              <View key={t.bookingNo + t.date} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.sr}>{t.bookingNo}</Text>
                  <Text style={styles.date}>{sheetDate(t.date)}</Text>
                  <Text style={styles.amount}>{km(dutyKm(t))} km</Text>
                </View>
                <Text style={styles.loc}>{t.route}</Text>
                <View style={styles.steps}>
                  <View style={styles.step}>
                    <Text style={styles.stepValue}>{km(t.garageOut)}</Text>
                    <Text style={styles.stepLabel}>Start (office)</Text>
                  </View>
                  <View style={styles.step}>
                    <Text style={styles.stepValue}>{km(t.garageIn)}</Text>
                    <Text style={styles.stepLabel}>End (office)</Text>
                  </View>
                </View>
              </View>
            ))}
            {trips.length > shown && (
              <TouchableOpacity style={styles.more} onPress={() => setShown((v) => v + PAGE)}>
                <Text style={styles.moreText}>Show more ({trips.length - shown} left)</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>

      {tab === 'diesel' && (
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <PrimaryButton title="Add Diesel Entry" leftIcon="add-circle" onPress={() => navigation.navigate('FuelEntry')} />
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  more: {
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
  },
  moreText: { fontSize: font.label, fontWeight: '700', color: colors.primary },
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  title: { fontSize: font.title, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
  subtitle: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl, marginTop: spacing.lg },
  month: { fontSize: font.heading, fontWeight: '700', color: colors.textPrimary, minWidth: rs(110), textAlign: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.button, padding: 4, marginTop: spacing.md },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.button - 2 },
  tabOn: { backgroundColor: colors.primary },
  tabText: { fontSize: font.body, fontWeight: '700', color: colors.primary },
  tabTextOn: { color: colors.white },
  totals: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.sm },
  totalBox: { flex: 1, alignItems: 'center', backgroundColor: colors.highlight, borderRadius: radius.card, paddingVertical: spacing.md },
  totalValue: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  totalLabel: { fontSize: font.small, color: colors.textSecondary, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: spacing.xl },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: spacing.md, marginTop: spacing.sm },
  cardLow: { borderColor: colors.danger, backgroundColor: '#FFF7F7' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sr: { fontSize: font.label, fontWeight: '700', color: colors.textSecondary },
  date: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  amount: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  loc: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  cell: { width: '33.3%', fontSize: font.label, color: colors.textPrimary, paddingVertical: 2 },
  meta: { fontSize: font.label, color: colors.textSecondary, marginTop: spacing.sm },
  bold: { fontWeight: '700', color: colors.textPrimary },
  steps: { flexDirection: 'row', marginTop: spacing.sm },
  step: { flex: 1, alignItems: 'center' },
  stepValue: { fontSize: font.label, fontWeight: '700', color: colors.textPrimary },
  stepLabel: { fontSize: font.small, color: colors.textSecondary },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});

export default FuelLogScreen;

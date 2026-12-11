import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MciName, RootStackParamList } from '../types';
import { getBookingById } from '../data/mockData';
import { useTrip } from '../context/TripContext';
import AppHeader from '../components/AppHeader';
import ChecklistItem from '../components/ChecklistItem';
import PrimaryButton from '../components/PrimaryButton';
import IssueReportModal from '../components/IssueReportModal';
import OdometerModal from '../components/OdometerModal';
import { makeFuelEntry } from '../utils/fuel';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'SafetyCheck'>;

type CheckKey = 'tyres' | 'brakes' | 'fuel' | 'documents';

/** `summary` is the label shown on the ReadyToStart checklist card. */
const CHECKS: { key: CheckKey; icon: MciName; title: string; subtitle: string; summary: string }[] = [
  {
    key: 'tyres',
    icon: 'tire',
    title: 'Tyres',
    subtitle: 'In good condition, proper air pressure',
    summary: 'Tyres in good condition',
  },
  { key: 'brakes', icon: 'car-brake-alert', title: 'Brakes', subtitle: 'Working properly', summary: 'Brakes working' },
  { key: 'fuel', icon: 'gas-station-outline', title: 'Fuel', subtitle: 'Sufficient for the trip', summary: 'Fuel level sufficient' },
  {
    key: 'documents',
    icon: 'file-document-outline',
    title: 'Vehicle documents',
    subtitle: 'RC, Insurance, PUC valid',
    summary: 'Documents verified',
  },
];

const SafetyCheckScreen: React.FC<Props> = ({ navigation, route }) => {
  const booking = getBookingById(route.params.bookingId);
  const { state, dispatch } = useTrip();
  const [reportKey, setReportKey] = useState<CheckKey | null>(null);
  const [askKm, setAskKm] = useState(false);
  // Pre-trip problems block the trip until the office sorts out the vehicle.
  const problems = state.issues.filter((i) => i.stage === 'pre-trip');
  const problemFor = (key: CheckKey) => {
    const title = CHECKS.find((c) => c.key === key)!.title;
    return problems.find((p) => p.category === title);
  };
  const hasProblem = problems.length > 0;
  const [checked, setChecked] = useState<Record<CheckKey, boolean>>({
    tyres: false,
    brakes: false,
    fuel: false,
    documents: false,
  });
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  const allChecked = CHECKS.every((c) => checked[c.key]);

  const toggle = (key: CheckKey) => {
    if (safetyConfirmed || problemFor(key)) return; // lock the list once confirmed
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onBack={navigation.goBack} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onBack={navigation.goBack} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.summary}>
          <Text style={styles.summaryRoute}>
            {booking.pickup.name} → {booking.drop.name}
          </Text>
          <Text style={styles.summaryMeta}>
            Pickup: {booking.pickupTime} | {booking.passengers} Passengers
          </Text>
          <View style={styles.summaryDivider} />
          <View style={styles.vehicleRow}>
            <Ionicons name="car-outline" size={rs(20)} color={colors.primary} />
            <View style={styles.vehicleText}>
              <Text style={styles.vehicleLabel}>Vehicle</Text>
              <Text style={styles.vehicleValue}>
                {booking.vehicle.model} | {booking.vehicle.number}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.title}>Pre-Trip Safety Check</Text>
        <Text style={styles.subtitle}>Please check the following before starting the trip.</Text>

        <View style={styles.list}>
          {CHECKS.map((c) => (
            <ChecklistItem
              key={c.key}
              icon={c.icon}
              title={c.title}
              subtitle={c.subtitle}
              checked={checked[c.key]}
              onToggle={() => toggle(c.key)}
              problemPhotos={problemFor(c.key)?.photos.length}
              onReportProblem={safetyConfirmed ? undefined : () => setReportKey(c.key)}
            />
          ))}
        </View>

        {hasProblem && (
          <View style={styles.blocked}>
            <Ionicons name="warning" size={rs(22)} color={colors.dangerRed} />
            <View style={styles.blockedText}>
              <Text style={styles.blockedTitle}>Vehicle not safe – trip cannot start</Text>
              <Text style={styles.blockedBody}>
                Problem reported. Please contact {booking.assignedBy} for a replacement vehicle or repair.
              </Text>
              <TouchableOpacity
                onPress={() =>
                  Linking.openURL('tel:' + booking.assignedByPhone).catch(() =>
                    Alert.alert('Unable to call', 'Calling is not supported.'),
                  )
                }
                style={styles.callBtn}
              >
                <Ionicons name="call" size={rs(16)} color={colors.white} />
                <Text style={styles.callText}>Call {booking.assignedBy}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <PrimaryButton
          title={safetyConfirmed ? 'Safety Check Confirmed' : 'Confirm Safety Check'}
          onPress={() => {
            setSafetyConfirmed(true);
            dispatch({
              type: 'SAFETY_DONE',
              checklist: CHECKS.map((c) => ({ key: c.key, label: c.summary, checked: checked[c.key] })),
            });
          }}
          disabled={!allChecked || safetyConfirmed || hasProblem}
          style={styles.btn}
        />
        <PrimaryButton
          title="Continue"
          rightIcon="chevron-forward"
          variant="success"
          disabled={!safetyConfirmed || hasProblem}
          onPress={() => (state.odometer.garageOut ? navigation.navigate('ReadyToStart') : setAskKm(true))}
          style={styles.btn}
        />
        {!safetyConfirmed && !hasProblem && <Text style={styles.helper}>Complete safety check to continue</Text>}
      </ScrollView>

      <OdometerModal
        visible={askKm}
        title="Leaving Office – Start KM"
        subtitle={booking.vehicle.model + ' | ' + booking.vehicle.number}
        minKm={state.fleet.lastKm[booking.vehicle.number]}
        submitLabel="Save & Continue"
        onClose={() => setAskKm(false)}
        onSubmit={(reading, fuel) => {
          if (fuel) {
            dispatch({
              type: 'ADD_FUEL',
              entry: makeFuelEntry(state.fleet, booking, reading.km, fuel),
            });
          }
          dispatch({ type: 'RECORD_KM', point: 'garageOut', reading });
          setAskKm(false);
          navigation.navigate('ReadyToStart');
        }}
      />

      <IssueReportModal
        visible={reportKey !== null}
        title={'Report problem: ' + (CHECKS.find((c) => c.key === reportKey)?.title ?? '')}
        stage="pre-trip"
        categories={reportKey ? [CHECKS.find((c) => c.key === reportKey)!.title] : []}
        onClose={() => setReportKey(null)}
        onSubmit={(issue) => {
          dispatch({ type: 'REPORT_ISSUE', issue });
          if (reportKey) setChecked((prev) => ({ ...prev, [reportKey]: false }));
          setReportKey(null);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  summary: {
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  summaryRoute: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  summaryMeta: { fontSize: font.label, color: colors.textSecondary, marginTop: spacing.xs },
  summaryDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.md },
  vehicleRow: { flexDirection: 'row', alignItems: 'center' },
  vehicleText: { marginLeft: spacing.sm },
  vehicleLabel: { fontSize: font.label, color: colors.textSecondary },
  vehicleValue: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary, marginTop: 2 },
  title: { fontSize: font.title, fontWeight: '700', color: colors.textPrimary, marginTop: spacing.xxl },
  subtitle: { fontSize: font.body, color: colors.textSecondary, marginTop: spacing.xs },
  list: { marginTop: spacing.md, marginBottom: spacing.xl },
  btn: { marginBottom: spacing.md },
  blocked: {
    flexDirection: 'row',
    backgroundColor: '#FEECEC',
    borderColor: colors.dangerRed,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  blockedText: { flex: 1, marginLeft: spacing.sm },
  blockedTitle: { fontSize: font.body, fontWeight: '700', color: colors.dangerRed },
  blockedBody: { fontSize: font.label, color: colors.textPrimary, marginTop: spacing.xs },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.dangerRed,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  callText: { color: colors.white, fontWeight: '700', fontSize: font.label },
  helper: { fontSize: font.label, color: colors.textSecondary, textAlign: 'center' },
});

export default SafetyCheckScreen;

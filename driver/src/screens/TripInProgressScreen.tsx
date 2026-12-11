import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../types';
import { useTrip } from '../context/TripContext';
import { fullPlaceName, mockRoute } from '../data/mockData';
import { useBlockBack } from '../utils/useBlockBack';
import AppHeader from '../components/AppHeader';
import SuccessPill from '../components/SuccessPill';
import ElapsedTimer from '../components/ElapsedTimer';
import SecondaryButton from '../components/SecondaryButton';
import PrimaryButton from '../components/PrimaryButton';
import IssueReportModal from '../components/IssueReportModal';
import { colors } from '../theme/colors';
import { font, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'TripInProgress'>;

const EDGE_PADDING = { top: 80, right: 50, bottom: 70, left: 50 };

const MapLabel: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <View style={styles.markerWrap}>
    <View style={styles.markerLabel}>
      <Text style={styles.markerText} numberOfLines={1}>
        {text}
      </Text>
    </View>
    <Ionicons name="location" size={34} color={color} />
  </View>
);

const TripInProgressScreen: React.FC<Props> = ({ navigation }) => {
  useBlockBack();
  const { height } = useWindowDimensions();
  const { state, dispatch } = useTrip();
  const booking = state.currentBooking;
  const mapRef = useRef<MapView>(null);
  // Custom marker views must render once with tracking on, then freeze (Android perf).
  const [trackMarkers, setTrackMarkers] = useState(true);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTrackMarkers(false), 800);
    return () => clearTimeout(t);
  }, []);

  if (!booking || !state.startTime) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onMenu={() => {}} showBell />
        <Text style={styles.empty}>No trip in progress.</Text>
      </SafeAreaView>
    );
  }

  const pickupCoord = { latitude: booking.pickup.lat, longitude: booking.pickup.lng };
  const dropCoord = { latitude: booking.drop.lat, longitude: booking.drop.lng };
  const dropName = fullPlaceName(booking.drop);

  const fitMap = () => mapRef.current?.fitToCoordinates(mockRoute, { edgePadding: EDGE_PADDING, animated: true });

  const callGuest = () =>
    Linking.openURL('tel:' + booking.guestPhone).catch(() => Alert.alert('Unable to call', 'Calling is not supported.'));

  const openNavigation = () =>
    Linking.openURL(
      'https://www.google.com/maps/dir/?api=1&destination=' +
        booking.drop.lat +
        ',' +
        booking.drop.lng +
        '&travelmode=driving',
    );

  const handleArrived = () => {
    dispatch({ type: 'END_TRIP', endTime: Date.now() });
    navigation.replace('CollectPayment');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onMenu={() => {}} showBell />

      <MapView
        ref={mapRef}
        style={[styles.map, { height: height * 0.45 }]}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={{
          latitude: (pickupCoord.latitude + dropCoord.latitude) / 2,
          longitude: (pickupCoord.longitude + dropCoord.longitude) / 2,
          latitudeDelta: 0.09,
          longitudeDelta: 0.06,
        }}
        onMapReady={fitMap}
        toolbarEnabled={false}
      >
        <Polyline coordinates={mockRoute} strokeWidth={5} strokeColor={colors.routeBlue} />
        <Marker coordinate={pickupCoord} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={trackMarkers}>
          <MapLabel text={booking.pickup.name} color={colors.routeBlue} />
        </Marker>
        <Marker coordinate={dropCoord} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={trackMarkers}>
          <MapLabel text={dropName} color={colors.dangerRed} />
        </Marker>
      </MapView>

      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          <View style={styles.statusRow}>
            <SuccessPill label="On trip" icon="car" size="sm" />
            <ElapsedTimer startTime={state.startTime} />
          </View>

          <View style={[styles.row, styles.divider]}>
            <MaterialCommunityIcons name="map-marker-path" size={rs(22)} color={colors.primary} style={styles.icon} />
            <View style={styles.rowBody}>
              <Text style={styles.label}>Route</Text>
              <Text style={styles.value}>{booking.title}</Text>
              <Text style={styles.value}>{dropName}</Text>
            </View>
          </View>

          <View style={[styles.row, styles.divider]}>
            <Ionicons name="location" size={rs(22)} color={colors.routeBlue} style={styles.icon} />
            <View style={styles.rowBody}>
              <Text style={styles.label}>Pickup</Text>
              <Text style={styles.value}>{booking.pickup.name}</Text>
            </View>
            <Text style={styles.time}>{booking.pickupTime}</Text>
          </View>

          <View style={styles.row}>
            <Ionicons name="location" size={rs(22)} color={colors.dangerRed} style={styles.icon} />
            <View style={styles.rowBody}>
              <Text style={styles.label}>Drop</Text>
              <Text style={styles.value}>{dropName}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            <SecondaryButton title="Call Guest" icon="call-outline" onPress={callGuest} style={styles.half} />
            <SecondaryButton title="Navigate" icon="navigate-outline" onPress={openNavigation} style={styles.half} />
          </View>
          <SecondaryButton
            title="Add Diesel Entry"
            icon="water-outline"
            onPress={() => navigation.navigate('FuelEntry')}
            style={styles.fuelBtn}
          />

          <SecondaryButton
            title="Report Vehicle Issue"
            icon="warning-outline"
            onPress={() => setReporting(true)}
            style={styles.reportBtn}
          />
          {state.issues
            .filter((i) => i.stage === 'on-trip')
            .map((i) => (
              <View key={i.id} style={styles.issueRow}>
                <Ionicons name="alert-circle" size={rs(18)} color={colors.dangerRed} />
                <Text style={styles.issueText}>
                  {i.category} reported at{' '}
                  {new Date(i.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                  {i.photos.length} photo{i.photos.length === 1 ? '' : 's'}
                </Text>
              </View>
            ))}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <PrimaryButton title="Arrived at Drop" leftIcon="location" onPress={handleArrived} />
        </SafeAreaView>
      </View>

      <IssueReportModal
        visible={reporting}
        title="Report Vehicle Issue"
        stage="on-trip"
        categories={['Puncture', 'Breakdown', 'Accident', 'Engine / Warning light', 'AC not working', 'Other']}
        onClose={() => setReporting(false)}
        onSubmit={(issue) => {
          dispatch({ type: 'REPORT_ISSUE', issue });
          setReporting(false);
          Alert.alert('Issue reported', 'Call ' + booking.assignedBy + ' now?', [
            { text: 'Later', style: 'cancel' },
            { text: 'Call', onPress: () => Linking.openURL('tel:' + booking.assignedByPhone).catch(() => {}) },
          ]);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  empty: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  map: { width: '100%' },
  markerWrap: { alignItems: 'center' },
  markerLabel: {
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: 200,
    borderWidth: 1,
    borderColor: colors.border,
  },
  markerText: { fontSize: 12, fontWeight: '600', color: colors.textPrimary },
  sheet: {
    flex: 1,
    marginTop: -rs(20),
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  sheetContent: { paddingHorizontal: spacing.screen, paddingTop: spacing.lg, paddingBottom: spacing.md },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  icon: { width: rs(34) },
  rowBody: { flex: 1 },
  label: { fontSize: font.label, color: colors.textSecondary },
  value: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary, marginTop: 2 },
  time: { fontSize: font.body, fontWeight: '700', color: colors.success },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  half: { flex: 1 },
  fuelBtn: { marginTop: spacing.md },
  reportBtn: { marginTop: spacing.md, borderColor: colors.dangerRed },
  issueRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  issueText: { fontSize: font.label, color: colors.dangerRed, flex: 1 },
  footer: { paddingHorizontal: spacing.screen, paddingTop: spacing.sm, paddingBottom: spacing.md },
});

export default TripInProgressScreen;

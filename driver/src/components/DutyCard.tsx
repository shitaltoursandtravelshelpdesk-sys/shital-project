import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Booking } from '../types';
import { colors } from '../theme/colors';
import { font, radius, rs, shadow, spacing } from '../theme/spacing';
import StatusBadge from './StatusBadge';
import RouteTimeline from './RouteTimeline';
import PrimaryButton from './PrimaryButton';

interface Props {
  booking: Booking;
  onReview: (id: string) => void;
}

const DutyCard: React.FC<Props> = ({ booking, onReview }) => (
  <View style={styles.card}>
    <View style={styles.badgeRow}>
      <StatusBadge status={booking.status} />
    </View>

    <View style={styles.headerRow}>
      <View style={styles.hotelIcon}>
        <MaterialCommunityIcons name="bed-outline" size={rs(22)} color={colors.primary} />
      </View>
      <View style={styles.headerText}>
        <Text style={styles.title} numberOfLines={2}>{booking.title}</Text>
        <Text style={styles.sub}>{booking.type}</Text>
      </View>
      <Text style={styles.time}>{booking.pickupTime}</Text>
    </View>

    <View style={styles.route}>
      <RouteTimeline pickup={booking.pickup} drop={booking.drop} />
    </View>

    <View style={styles.divider} />

    <View style={styles.infoRow}>
      <View style={[styles.info, styles.infoVehicle]}>
        <Ionicons name="car-outline" size={rs(20)} color={colors.primary} />
        <View style={styles.infoText}>
          <Text style={styles.infoLabel}>Vehicle</Text>
          <Text style={styles.infoValue}>{booking.vehicle.model}</Text>
          <Text style={styles.infoSub}>{booking.vehicle.number}</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Ionicons name="people-outline" size={rs(20)} color={colors.primary} />
        <View style={styles.infoText}>
          <Text style={styles.infoLabel}>Passengers</Text>
          <Text style={styles.infoValue}>{booking.passengers}</Text>
        </View>
      </View>
    </View>

    <PrimaryButton title="Review Booking" rightIcon="chevron-forward" onPress={() => onReview(booking.id)} />
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow,
  },
  badgeRow: { alignItems: 'flex-end', marginBottom: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
  hotelIcon: {
    width: rs(40),
    height: rs(40),
    borderRadius: 8,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerText: { flex: 1 },
  title: { fontSize: font.value, fontWeight: '700', color: colors.textPrimary },
  sub: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  time: { fontSize: font.body, fontWeight: '700', color: colors.primary, marginLeft: spacing.sm },
  route: { marginTop: spacing.lg, paddingLeft: rs(9) },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.lg },
  infoRow: { flexDirection: 'row', marginBottom: spacing.lg },
  info: { flex: 1, flexDirection: 'row', alignItems: 'flex-start' },
  infoVehicle: { flex: 1.4 },
  infoText: { marginLeft: spacing.sm },
  infoLabel: { fontSize: font.label, color: colors.textSecondary },
  infoValue: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary, marginTop: 2 },
  infoSub: { fontSize: font.label, color: colors.textSecondary, marginTop: 1 },
});

export default React.memo(DutyCard);

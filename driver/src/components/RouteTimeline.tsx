import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Location } from '../types';
import { colors } from '../theme/colors';
import { font, rs, spacing } from '../theme/spacing';

interface Props {
  pickup: Location;
  drop: Location;
  /** compact = duty card style; detailed = booking detail with time, labels and addresses */
  variant?: 'compact' | 'detailed';
  time?: string;
}

const RouteTimeline: React.FC<Props> = ({ pickup, drop, variant = 'compact', time }) => {
  const detailed = variant === 'detailed';
  const dropName = detailed && drop.subtitle ? drop.name + ' ' + drop.subtitle : drop.name;

  return (
    <View style={styles.row}>
      {detailed && time ? (
        <View style={styles.timeCol}>
          <Text style={styles.time}>{time}</Text>
        </View>
      ) : null}

      <View style={styles.rail}>
        <View style={styles.dotOuter}>
          <View style={styles.dot} />
        </View>
        <View style={[styles.line, detailed && styles.lineRed]} />
        <Ionicons name="location" size={rs(20)} color={detailed ? colors.pin : colors.primary} />
      </View>

      <View style={styles.content}>
        <View style={styles.stop}>
          {detailed && <Text style={styles.label}>Pickup</Text>}
          <View style={styles.nameRow}>
            <Text style={styles.name}>{pickup.name}</Text>
            {!detailed && <Ionicons name="arrow-forward" size={14} color={colors.textSecondary} />}
          </View>
          {detailed && <Text style={styles.address}>{pickup.address}</Text>}
        </View>
        <View>
          {detailed && <Text style={styles.label}>Drop</Text>}
          <Text style={styles.name}>{dropName}</Text>
          {!detailed && drop.subtitle ? <Text style={styles.address}>{drop.subtitle}</Text> : null}
          {detailed && <Text style={styles.address}>{drop.address}</Text>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  timeCol: { width: rs(72), paddingTop: 1 },
  time: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  rail: { alignItems: 'center', width: rs(22), marginRight: spacing.md, paddingTop: 3 },
  dotOuter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.dot },
  line: {
    flex: 1,
    width: 0,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.textSecondary,
    marginVertical: 3,
    minHeight: rs(18),
  },
  lineRed: { borderColor: colors.pin },
  content: { flex: 1 },
  stop: { paddingBottom: spacing.lg },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontSize: font.label, color: colors.textSecondary, marginBottom: 2 },
  name: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary, flexShrink: 1 },
  address: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
});

export default RouteTimeline;

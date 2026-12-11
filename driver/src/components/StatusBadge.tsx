import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BookingStatus } from '../types';
import { colors } from '../theme/colors';
import { font, radius, spacing } from '../theme/spacing';

const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const accepted = status === 'Accepted' || status === 'In Progress' || status === 'Completed';
  return (
    <View style={[styles.badge, accepted ? styles.accepted : styles.pending]}>
      <Ionicons
        name={accepted ? 'checkmark-circle-outline' : 'time-outline'}
        size={13}
        color={accepted ? colors.acceptedText : colors.pendingText}
      />
      <Text style={[styles.text, accepted ? styles.acceptedText : styles.pendingText]}>{status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    gap: 4,
  },
  pending: { backgroundColor: colors.pendingBg, borderColor: colors.pendingBorder },
  accepted: { backgroundColor: colors.acceptedBg, borderColor: colors.acceptedBorder },
  text: { fontSize: font.small, fontWeight: '600' },
  pendingText: { color: colors.pendingText },
  acceptedText: { color: colors.acceptedText },
});

export default StatusBadge;

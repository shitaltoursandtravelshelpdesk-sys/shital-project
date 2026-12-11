import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

interface Props {
  bookingNo: string;
  date: string;
}

const BookingInfoCard: React.FC<Props> = ({ bookingNo, date }) => (
  <View style={styles.card}>
    <View style={styles.col}>
      <Text style={styles.label}>Booking No.</Text>
      <Text style={styles.bookingNo}>{bookingNo}</Text>
    </View>
    <View style={styles.divider} />
    <View style={[styles.col, styles.colRight]}>
      <Text style={styles.label}>Date</Text>
      <Text style={styles.date}>{date}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    paddingVertical: spacing.lg,
  },
  col: { flex: 1, paddingHorizontal: spacing.lg },
  colRight: { paddingLeft: spacing.xl },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.secondaryBorder },
  label: { fontSize: font.label, color: colors.textSecondary },
  bookingNo: { fontSize: rs(20), fontWeight: '700', color: colors.primary, marginTop: 4 },
  date: { fontSize: font.value, fontWeight: '700', color: colors.textPrimary, marginTop: 6 },
});

export default BookingInfoCard;

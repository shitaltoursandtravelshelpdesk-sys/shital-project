import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDuration } from '../utils/format';
import { colors } from '../theme/colors';
import { font, rs } from '../theme/spacing';

interface Props {
  startTime: number;
  label?: string;
}

/** Live HH:MM:SS counter computed from startTime, so it stays correct after re-renders or app resume. */
const ElapsedTimer: React.FC<Props> = ({ startTime, label = 'Elapsed Time' }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.time}>{formatDuration(now - startTime)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'flex-end' },
  label: { fontSize: font.label, color: colors.textSecondary },
  time: { fontSize: rs(20), fontWeight: '700', color: colors.primary, fontVariant: ['tabular-nums'] },
});

export default ElapsedTimer;

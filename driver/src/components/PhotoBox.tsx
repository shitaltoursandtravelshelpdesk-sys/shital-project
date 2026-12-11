import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { takePhoto } from '../utils/camera';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

interface Props {
  label: string;
  uri: string | null;
  onChange: (uri: string | null) => void;
}

/** Tap-to-capture photo slot (camera only). Shows the photo with a retake option once taken. */
const PhotoBox: React.FC<Props> = ({ label, uri, onChange }) => {
  const capture = async () => {
    const u = await takePhoto();
    if (u) onChange(u);
  };

  if (uri) {
    return (
      <View style={styles.wrap}>
        <Image source={{ uri }} style={styles.photo} />
        <TouchableOpacity style={styles.retake} onPress={capture}>
          <Ionicons name="camera-reverse-outline" size={rs(16)} color={colors.white} />
          <Text style={styles.retakeText}>Retake</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity style={[styles.wrap, styles.empty]} onPress={capture} activeOpacity={0.75}>
      <Ionicons name="camera-outline" size={rs(28)} color={colors.primary} />
      <Text style={styles.emptyText}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  wrap: { height: rs(130), borderRadius: radius.card, overflow: 'hidden' },
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: font.label, fontWeight: '700', color: colors.primary, marginTop: spacing.xs },
  photo: { width: '100%', height: '100%' },
  retake: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15,23,42,0.7)',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  retakeText: { color: colors.white, fontSize: font.label, fontWeight: '700' },
});

export default PhotoBox;

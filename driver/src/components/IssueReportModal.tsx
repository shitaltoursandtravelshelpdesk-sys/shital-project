import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { takePhoto as capturePhoto } from '../utils/camera';
import Ionicons from '@expo/vector-icons/Ionicons';
import { VehicleIssue } from '../types';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

const MAX_PHOTOS = 4;

interface Props {
  visible: boolean;
  title: string;
  stage: VehicleIssue['stage'];
  /** Issue types to pick from. If one is given, it is preselected. */
  categories: string[];
  onClose: () => void;
  onSubmit: (issue: VehicleIssue) => void;
}

const IssueReportModal: React.FC<Props> = ({ visible, title, stage, categories, onClose, onSubmit }) => {
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  useEffect(() => {
    if (visible) {
      setCategory(categories.length === 1 ? categories[0] : '');
      setNote('');
      setPhotos([]);
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  // Camera only (no gallery) so the driver must send a live photo of the vehicle.
  const takePhoto = async () => {
    if (photos.length >= MAX_PHOTOS) return;
    const uri = await capturePhoto();
    if (uri) setPhotos((p) => [...p, uri].slice(0, MAX_PHOTOS));
  };

  const canSubmit = !!category && photos.length > 0;

  const submit = () =>
    onSubmit({
      id: String(Date.now()),
      stage,
      category,
      note: note.trim(),
      photos,
      reportedAt: new Date().toISOString(),
    });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
              <Ionicons name="close" size={rs(26)} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {categories.length > 1 && (
              <>
                <Text style={styles.label}>What is the problem?</Text>
                <View style={styles.chips}>
                  {categories.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setCategory(c)}
                      style={[styles.chip, category === c && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.label}>Photos (required)</Text>
            <View style={styles.photos}>
              {photos.map((uri) => (
                <View key={uri} style={styles.photoWrap}>
                  <Image source={{ uri }} style={styles.photo} />
                  <TouchableOpacity
                    style={styles.remove}
                    onPress={() => setPhotos((p) => p.filter((x) => x !== uri))}
                    accessibilityLabel="Remove photo"
                  >
                    <Ionicons name="close-circle" size={rs(22)} color={colors.dangerRed} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            {photos.length < MAX_PHOTOS && (
              <View style={styles.photoBtns}>
                <SecondaryButton title="Take Photo" icon="camera-outline" onPress={takePhoto} style={styles.half} />
              </View>
            )}

            <Text style={styles.label}>Details (optional)</Text>
            <TextInput
              style={styles.input}
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Front left tyre punctured"
              placeholderTextColor={colors.textSecondary}
              multiline
            />

            <PrimaryButton title="Submit Report" onPress={submit} disabled={!canSubmit} style={styles.submit} />
            {!canSubmit && (
              <Text style={styles.helper}>{!category ? 'Select the problem type' : 'Add at least one photo'}</Text>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.screen,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { fontSize: font.value, fontWeight: '700', color: colors.textPrimary, flex: 1 },
  body: { padding: spacing.screen, paddingBottom: spacing.xxl },
  label: { fontSize: font.label, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
  },
  chipActive: { backgroundColor: colors.dangerRed, borderColor: colors.dangerRed },
  chipText: { fontSize: font.label, color: colors.primary, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoWrap: { position: 'relative' },
  photo: { width: rs(76), height: rs(76), borderRadius: radius.card, backgroundColor: colors.card },
  remove: { position: 'absolute', top: -8, right: -8, backgroundColor: colors.white, borderRadius: 12 },
  photoBtns: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  half: { flex: 1 },
  input: {
    minHeight: rs(80),
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.md,
    fontSize: font.body,
    color: colors.textPrimary,
    textAlignVertical: 'top',
  },
  submit: { marginTop: spacing.xl },
  helper: { fontSize: font.label, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
});

export default IssueReportModal;

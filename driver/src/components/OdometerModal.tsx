import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FuelPayment, KmReading } from '../types';
import { FUEL_CARDS, PETROL_PUMPS } from '../data/mockData';
import { FuelInput } from '../utils/fuel';
import PrimaryButton from './PrimaryButton';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  /** Previous reading; the new one cannot be lower. */
  minKm?: number;
  submitLabel: string;
  onClose: () => void;
  /** `fuel` is set when the driver also filled diesel at this point. */
  onSubmit: (reading: KmReading, fuel?: FuelInput) => void;
}

const PAYMENTS: FuelPayment[] = ['CARD', 'ONLINE', 'CASH'];
const num = (t: string) => t.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

const Chips: React.FC<{ options: string[]; value: string; onChange: (v: string) => void }> = ({ options, value, onChange }) => (
  <View style={styles.chips}>
    {options.map((o) => (
      <TouchableOpacity key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipOn]}>
        <Text style={[styles.chipText, value === o && styles.chipTextOn]}>{o}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

/** Asks for the vehicle's meter (odometer) reading, and optionally a diesel fill. */
const OdometerModal: React.FC<Props> = ({ visible, title, subtitle, minKm, submitLabel, onClose, onSubmit }) => {
  const [km, setKm] = useState('');
  const [filled, setFilled] = useState<boolean | null>(null);
  const [amount, setAmount] = useState('');
  const [litres, setLitres] = useState('');
  const [payment, setPayment] = useState<FuelPayment | ''>('');
  const [cardNo, setCardNo] = useState('');
  const [pump, setPump] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');

  useEffect(() => {
    if (visible) {
      setKm('');
      setFilled(null);
      setAmount('');
      setLitres('');
      setPayment('');
      setCardNo('');
      setPump('');
      setInvoiceNo('');
    }
  }, [visible]);

  const value = Number(km);
  const tooLow = km !== '' && minKm !== undefined && value < minKm;
  const tooHigh = km !== '' && minKm !== undefined && value - minKm > 2000;
  const error = tooLow
    ? `Reading cannot be less than last reading (${minKm.toLocaleString('en-IN')} km)`
    : tooHigh
      ? `More than 2,000 km since last reading (${minKm!.toLocaleString('en-IN')} km). Please check.`
      : '';

  const amt = Number(amount);
  const lit = Number(litres);
  const fuelMissing = [
    !(amt > 0) && 'amount',
    !(lit > 0) && 'litres',
    !payment && 'payment',
    payment === 'CARD' && !cardNo && 'card no.',
    !pump && 'petrol pump',
  ].filter(Boolean) as string[];

  const missing = [
    km === '' && 'meter reading',
    filled === null && 'diesel yes/no',
    ...(filled ? fuelMissing : []),
  ].filter(Boolean) as string[];
  const ready = missing.length === 0 && !error;

  const submit = () =>
    onSubmit(
      { km: value, at: new Date().toISOString() },
      filled
        ? {
            amount: amt,
            litres: lit,
            payment: payment as FuelPayment,
            cardNo: payment === 'CARD' ? cardNo : undefined,
            invoiceNo: invoiceNo.trim() || undefined,
            pump,
          }
        : undefined,
    );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.flex}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close" hitSlop={10}>
              <Ionicons name="close" size={rs(26)} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Meter reading (KM)</Text>
            <View style={[styles.inputBox, !!error && styles.inputError]}>
              <Ionicons name="speedometer-outline" size={rs(22)} color={colors.primary} />
              <TextInput
                style={styles.kmInput}
                value={km}
                onChangeText={(t) => setKm(t.replace(/[^0-9]/g, '').slice(0, 7))}
                keyboardType="number-pad"
                placeholder={minKm !== undefined ? 'Last: ' + minKm.toLocaleString('en-IN') : 'e.g. 49108'}
                placeholderTextColor={colors.textSecondary}
              />
              <Text style={styles.unit}>km</Text>
            </View>
            {!!error && <Text style={styles.error}>{error}</Text>}
            {!error && minKm !== undefined && km !== '' && (
              <Text style={styles.diff}>+{(value - minKm).toLocaleString('en-IN')} km since last reading</Text>
            )}


            <Text style={styles.label}>Did you fill diesel?</Text>
            <View style={styles.yesNo}>
              {[
                { v: true, t: 'Yes, filled', icon: 'water' as const },
                { v: false, t: 'No', icon: 'close-circle-outline' as const },
              ].map((o) => (
                <TouchableOpacity
                  key={o.t}
                  style={[styles.yesNoBtn, filled === o.v && styles.chipOn]}
                  onPress={() => setFilled(o.v)}
                >
                  <Ionicons name={o.icon} size={rs(18)} color={filled === o.v ? colors.white : colors.primary} />
                  <Text style={[styles.yesNoText, filled === o.v && styles.chipTextOn]}>{o.t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {filled && (
              <View style={styles.fuelBox}>
                <View style={styles.row2}>
                  <View style={styles.flex}>
                    <Text style={styles.label}>Amount (₹)</Text>
                    <TextInput
                      style={styles.input}
                      value={amount}
                      onChangeText={(t) => setAmount(num(t))}
                      keyboardType="decimal-pad"
                      placeholder="3445.80"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.label}>Litres</Text>
                    <TextInput
                      style={styles.input}
                      value={litres}
                      onChangeText={(t) => setLitres(num(t))}
                      keyboardType="decimal-pad"
                      placeholder="35.19"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                </View>
                {amt > 0 && lit > 0 && (
                  <Text style={styles.hint}>Rate: ₹{(amt / lit).toFixed(2)} / L</Text>
                )}

                <Text style={styles.label}>Payment</Text>
                <Chips options={PAYMENTS} value={payment} onChange={(v) => setPayment(v as FuelPayment)} />
                {payment === 'CARD' && (
                  <>
                    <Text style={styles.label}>Card No.</Text>
                    <Chips options={FUEL_CARDS} value={cardNo} onChange={setCardNo} />
                  </>
                )}

                <Text style={styles.label}>Petrol Pump</Text>
                <Chips options={PETROL_PUMPS} value={pump} onChange={setPump} />

                <Text style={styles.label}>Invoice / Receipt No. (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={invoiceNo}
                  onChangeText={setInvoiceNo}
                  autoCapitalize="characters"
                  placeholder="e.g. J2312"
                  placeholderTextColor={colors.textSecondary}
                />

              </View>
            )}

            <PrimaryButton title={submitLabel} onPress={submit} disabled={!ready} style={styles.submit} />
            {!ready && !error && <Text style={styles.helper}>Still needed: {missing.join(', ')}</Text>}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const webNoOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '92%' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.screen,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { fontSize: font.heading, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  body: { padding: spacing.screen, paddingBottom: spacing.xxl },
  label: { fontSize: font.label, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    height: rs(56),
  },
  inputError: { borderColor: colors.danger },
  kmInput: {
    flex: 1,
    minWidth: 0,
    fontSize: rs(22),
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 1,
    ...webNoOutline,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    height: rs(46),
    fontSize: font.body,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  unit: { fontSize: font.body, color: colors.textSecondary, fontWeight: '600' },
  error: { fontSize: font.label, color: colors.danger, marginTop: spacing.xs },
  diff: { fontSize: font.label, color: colors.success, fontWeight: '600', marginTop: spacing.xs },
  hint: { fontSize: font.label, color: colors.textSecondary, marginTop: spacing.xs },
  yesNo: { flexDirection: 'row', gap: spacing.md },
  yesNoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: rs(46),
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
  },
  yesNoText: { fontSize: font.body, fontWeight: '700', color: colors.primary },
  fuelBox: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    marginTop: spacing.md,
  },
  row2: { flexDirection: 'row', gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
    backgroundColor: colors.secondaryBg,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.label, color: colors.primary, fontWeight: '600' },
  chipTextOn: { color: colors.white },
  submit: { marginTop: spacing.xl },
  helper: { fontSize: font.label, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
});

export default OdometerModal;

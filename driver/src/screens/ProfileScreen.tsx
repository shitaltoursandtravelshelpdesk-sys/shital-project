import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { DriverDocument, IoniconName, RootStackParamList } from '../types';
import { driver } from '../data/mockData';
import AppHeader from '../components/AppHeader';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/** "6 yrs 8 mos" style duration from an ISO date until today. */
const durationSince = (iso: string) => {
  const from = new Date(iso);
  const now = new Date();
  let months = (now.getFullYear() - from.getFullYear()) * 12 + (now.getMonth() - from.getMonth());
  if (now.getDate() < from.getDate()) months -= 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y === 1 ? '' : 's'}`);
  if (m || !y) parts.push(`${m} mo${m === 1 ? '' : 's'}`);
  return parts.join(' ');
};

const DAY = 24 * 60 * 60 * 1000;
type DocStatus = { label: string; color: string; bg: string; icon: IoniconName };
const docStatus = (doc: DriverDocument): DocStatus => {
  if (doc.validTill) {
    const daysLeft = Math.ceil((new Date(doc.validTill).getTime() - Date.now()) / DAY);
    if (daysLeft < 0) return { label: 'Expired', color: colors.danger, bg: '#FEECEC', icon: 'close-circle' };
    if (daysLeft <= 30)
      return { label: `Expires in ${daysLeft}d`, color: colors.pendingText, bg: colors.pendingBg, icon: 'alert-circle' };
  }
  if (!doc.verified) return { label: 'Pending', color: colors.pendingText, bg: colors.pendingBg, icon: 'time' };
  return { label: 'Verified', color: colors.acceptedText, bg: colors.acceptedBg, icon: 'checkmark-circle' };
};

const InfoRow: React.FC<{ icon: IoniconName; label: string; value: string; last?: boolean }> = ({
  icon,
  label,
  value,
  last,
}) => (
  <View style={[styles.infoRow, !last && styles.divider]}>
    <Ionicons name={icon} size={rs(20)} color={colors.primary} style={styles.infoIcon} />
    <View style={styles.flex}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  </View>
);

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const p = driver.profile;

  if (!p) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader onBack={navigation.goBack} />
        <Text style={styles.empty}>Profile not available.</Text>
      </SafeAreaView>
    );
  }

  const phone = driver.phone.replace(/(\d{5})(\d{5})/, '$1 $2');
  const attention = p.documents.filter((d) => docStatus(d).label !== 'Verified').length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onBack={navigation.goBack} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Identity card */}
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={rs(40)} color={colors.white} />
          </View>
          <Text style={styles.name}>{driver.name}</Text>
          <Text style={styles.role}>
            {driver.role} · ID {driver.id}
          </Text>
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={rs(14)} color="#F59E0B" />
            <Text style={styles.ratingText}>{p.rating.toFixed(1)} rating</Text>
          </View>
        </View>

        {/* Key stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{durationSince(p.experienceSince)}</Text>
            <Text style={styles.statLabel}>Driving experience</Text>
          </View>
          <View style={[styles.stat, styles.statMid]}>
            <Text style={styles.statValue}>{durationSince(p.joinedOn)}</Text>
            <Text style={styles.statLabel}>With Shital Tours</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{p.totalTrips.toLocaleString('en-IN')}</Text>
            <Text style={styles.statLabel}>Trips completed</Text>
          </View>
        </View>

        {/* Work details */}
        <Text style={styles.section}>Work Details</Text>
        <View style={styles.card}>
          <InfoRow icon="calendar-outline" label="Joined Shital Tours on" value={fmtDate(p.joinedOn)} />
          <InfoRow icon="car-outline" label="Driving since" value={fmtDate(p.experienceSince)} />
          <InfoRow icon="id-card-outline" label="Licence type" value={p.licenseType} last />
        </View>

        {/* Legal documents */}
        <View style={styles.sectionRow}>
          <Text style={styles.section}>Legal Documents</Text>
          {attention > 0 && (
            <Text style={styles.attention}>
              {attention} need{attention === 1 ? 's' : ''} attention
            </Text>
          )}
        </View>
        <View style={styles.card}>
          {p.documents.map((d, i) => {
            const st = docStatus(d);
            return (
              <View key={d.name} style={[styles.docRow, i < p.documents.length - 1 && styles.divider]}>
                <View style={styles.docIcon}>
                  <MaterialCommunityIcons name="file-document-outline" size={rs(20)} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.value}>{d.name}</Text>
                  <Text style={styles.label}>{d.number}</Text>
                  <Text style={styles.label}>{d.validTill ? 'Valid till ' + fmtDate(d.validTill) : 'No expiry'}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: st.bg }]}>
                  <Ionicons name={st.icon} size={rs(14)} color={st.color} />
                  <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Personal */}
        <Text style={styles.section}>Personal Details</Text>
        <View style={styles.card}>
          <InfoRow icon="call-outline" label="Phone" value={'+91 ' + phone} />
          {p.email && <InfoRow icon="mail-outline" label="Email" value={p.email} />}
          <InfoRow icon="gift-outline" label="Date of birth" value={fmtDate(p.dob)} />
          {p.bloodGroup && <InfoRow icon="water-outline" label="Blood group" value={p.bloodGroup} />}
          <InfoRow icon="home-outline" label="Address" value={p.address} />
          <InfoRow
            icon="medkit-outline"
            label="Emergency contact"
            value={`${p.emergencyContact.name} · ${p.emergencyContact.phone}`}
            last
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  empty: { textAlign: 'center', marginTop: spacing.xxl, color: colors.textSecondary },
  flex: { flex: 1 },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    paddingVertical: spacing.xl,
    marginTop: spacing.sm,
  },
  avatar: {
    width: rs(80),
    height: rs(80),
    borderRadius: rs(40),
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  name: { fontSize: font.title, fontWeight: '700', color: colors.primary, marginTop: spacing.md },
  role: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginTop: spacing.sm,
  },
  ratingText: { fontSize: font.label, fontWeight: '700', color: colors.textPrimary },
  stats: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  statMid: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border },
  statValue: { fontSize: font.body, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  statLabel: { fontSize: rs(11), color: colors.textSecondary, marginTop: 2, textAlign: 'center' },
  section: { fontSize: font.value, fontWeight: '700', color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  attention: { fontSize: font.label, fontWeight: '600', color: colors.pendingText },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  infoIcon: { width: rs(32) },
  label: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  value: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary },
  docRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  docIcon: {
    width: rs(38),
    height: rs(38),
    borderRadius: rs(19),
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: spacing.sm,
  },
  badgeText: { fontSize: rs(11), fontWeight: '700' },
});

export default ProfileScreen;

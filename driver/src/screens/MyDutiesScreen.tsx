import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StatusBar, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Booking, RootStackParamList } from '../types';
import { bookings, driver, fetchWebBookings } from '../data/mockData';
import { useTrip } from '../context/TripContext';
import AppHeader from '../components/AppHeader';
import DutyCard from '../components/DutyCard';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'MyDuties'>;

const formatToday = (d: Date): string => {
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' });
  const rest = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return weekday + ', ' + rest;
};

const MyDutiesScreen: React.FC<Props> = ({ navigation }) => {
  const [online, setOnline] = useState(true);
  const [duties, setDuties] = useState<Booking[]>(bookings);
  const { dispatch } = useTrip();
  const today = useMemo(() => formatToday(new Date()), []);

  const [refreshing, setRefreshing] = useState(false);
  // Pagination: show PAGE duties at a time, load more on scroll.
  const PAGE = 10;
  const [shown, setShown] = useState(PAGE);
  const visible = useMemo(() => duties.slice(0, shown), [duties, shown]);
  const loadMore = useCallback(() => {
    setShown((n) => (n < duties.length ? n + PAGE : n));
  }, [duties.length]);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    try {
      const next = await fetchWebBookings();
      // Skip the re-render when nothing changed (most polls).
      setDuties((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      setOffline(false);
    } catch {
      setDuties((prev) => (prev.length === bookings.length && prev.every((b, i) => b === bookings[i]) ? prev : [...bookings]));
      setOffline(true);
    }
  }, []);

  // Reload on focus, then check for new website orders every 15 s — only while
  // this screen is visible, so it stops polling during a trip.
  useFocusEffect(
    useCallback(() => {
      load();
      const t = setInterval(load, 15000);
      return () => clearInterval(t);
    }, [load]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setShown(PAGE);
    await load();
    setRefreshing(false);
  }, [load]);

  const newCount = useMemo(() => duties.filter((d) => d.isNew).length, [duties]);

  // Stable callback so memoised DutyCards don't re-render on every poll.
  const openDuty = useCallback(
    (id: string) => {
      const item = duties.find((d) => d.id === id);
      if (!item) return;
      dispatch({ type: 'SELECT_BOOKING', booking: item });
      navigation.navigate('BookingDetail', { bookingId: id });
    },
    [duties, dispatch, navigation],
  );
  const renderItem = useCallback(
    ({ item }: { item: Booking }) => <DutyCard booking={item} onReview={openDuty} />,
    [openDuty],
  );

  const ListHeader = (
    <View>
      <View style={styles.profileRow}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={rs(26)} color={colors.white} />
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name}>{driver.name}</Text>
          <Text style={styles.role}>{driver.role}</Text>
        </View>
        <View style={styles.toggle}>
          <Text style={[styles.toggleLabel, online ? styles.onlineText : styles.offlineText]}>
            {online ? 'Online' : 'Offline'}
          </Text>
          <Switch
            value={online}
            onValueChange={setOnline}
            trackColor={{ true: colors.online, false: colors.offline }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.offline}
          />
        </View>
      </View>

      <View style={styles.dateCard}>
        <Ionicons name="calendar-outline" size={rs(22)} color={colors.primary} />
        <View style={styles.dateText}>
          <Text style={styles.dateLabel}>Today</Text>
          <Text style={styles.dateValue}>{today}</Text>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>My Duties</Text>
        <Text style={styles.sectionMeta}>
          {newCount} new booking{newCount === 1 ? '' : 's'}
        </Text>
      </View>
      {offline ? (
        <Text style={styles.offlineNote}>Cannot reach server — showing saved duties. Pull down to retry.</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <AppHeader onMenu={() => {}} showBell onBell={() => {}} />
      <FlatList
        data={visible}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          shown < duties.length ? <Text style={styles.empty}>Loading more…</Text> : undefined
        }
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={renderItem}
        initialNumToRender={6}
        windowSize={7}
        removeClippedSubviews
        ListEmptyComponent={<Text style={styles.empty}>No duties assigned for today.</Text>}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  profileRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, marginBottom: spacing.lg },
  avatar: {
    width: rs(50),
    height: rs(50),
    borderRadius: rs(25),
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { flex: 1, marginLeft: spacing.md },
  name: { fontSize: font.heading, fontWeight: '700', color: colors.textPrimary },
  role: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleLabel: { fontSize: font.body, fontWeight: '600' },
  onlineText: { color: colors.online },
  offlineText: { color: colors.textSecondary },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  dateText: { marginLeft: spacing.md },
  dateLabel: { fontSize: font.label, color: colors.textSecondary },
  dateValue: { fontSize: font.value, fontWeight: '700', color: colors.primary, marginTop: 2 },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: font.heading, fontWeight: '700', color: colors.textPrimary },
  sectionMeta: { fontSize: font.label, color: colors.primary, fontWeight: '600' },
  offlineNote: { color: colors.textSecondary, fontSize: font.label, marginBottom: spacing.md },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: spacing.xxl },
});

export default MyDutiesScreen;

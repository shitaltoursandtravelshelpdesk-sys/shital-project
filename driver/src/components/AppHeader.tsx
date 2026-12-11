import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { rs, spacing } from '../theme/spacing';
import { driver } from '../data/mockData';

interface Props {
  onBack?: () => void;
  onMenu?: () => void;
  onBell?: () => void;
  showBell?: boolean;
}

type MenuItem = { label: string; icon: React.ComponentProps<typeof Ionicons>['name']; onPress: () => void; danger?: boolean };

const AppHeader: React.FC<Props> = ({ onBack, onMenu, onBell, showBell }) => {
  const navigation = useNavigation<any>();
  const [open, setOpen] = useState(false);

  const leftIcon = onBack ? 'arrow-back' : onMenu ? 'menu' : null;
  const leftAction = onBack
    ? onBack
    : () => {
        onMenu?.();
        setOpen(true);
      };

  const go = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const items: MenuItem[] = [
    { label: 'My Profile', icon: 'person-circle-outline', onPress: () => navigation.navigate('Profile') },
    { label: 'My Duties', icon: 'list-outline', onPress: () => navigation.navigate('MyDuties') },
    { label: 'Diesel & KM Log', icon: 'speedometer-outline', onPress: () => navigation.navigate('FuelLog') },
    { label: 'Notifications', icon: 'notifications-outline', onPress: () => onBell?.() },
    {
      label: 'Logout',
      icon: 'log-out-outline',
      danger: true,
      onPress: () => navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] }),
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {leftIcon && (
          <TouchableOpacity onPress={leftAction} hitSlop={10} accessibilityRole="button">
            <Ionicons name={leftIcon} size={rs(26)} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
      </View>
      <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
      <View style={[styles.side, styles.right]}>
        {showBell && (
          <TouchableOpacity onPress={onBell} hitSlop={10} accessibilityRole="button">
            <Ionicons name="notifications-outline" size={rs(24)} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <SafeAreaView style={styles.drawer} edges={['top', 'bottom', 'left']}>
            <TouchableOpacity style={styles.drawerHeader} activeOpacity={0.7} onPress={() => go(() => navigation.navigate('Profile'))}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={rs(28)} color={colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{driver.name}</Text>
                <Text style={styles.role}>{driver.role} · View profile</Text>
              </View>
              <TouchableOpacity onPress={() => setOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={rs(24)} color={colors.textPrimary} />
              </TouchableOpacity>
            </TouchableOpacity>
            {items.map((it) => (
              <TouchableOpacity key={it.label} style={styles.item} onPress={() => go(it.onPress)}>
                <Ionicons name={it.icon} size={rs(22)} color={it.danger ? colors.danger : colors.primary} />
                <Text style={[styles.itemText, it.danger && { color: colors.danger }]}>{it.label}</Text>
              </TouchableOpacity>
            ))}
          </SafeAreaView>
          <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)} />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  side: { width: rs(40) },
  right: { alignItems: 'flex-end' },
  logo: { width: rs(56), height: rs(56) },
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(15,23,42,0.45)' },
  drawer: { width: '75%', maxWidth: rs(320), backgroundColor: colors.background, paddingHorizontal: spacing.screen },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs(12),
    paddingVertical: rs(20),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: rs(8),
  },
  avatar: {
    width: rs(48),
    height: rs(48),
    borderRadius: rs(24),
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: rs(16), fontWeight: '700', color: colors.textPrimary },
  role: { fontSize: rs(13), color: colors.textSecondary },
  item: { flexDirection: 'row', alignItems: 'center', gap: rs(14), paddingVertical: rs(14) },
  itemText: { fontSize: rs(15), fontWeight: '600', color: colors.textPrimary },
});

export default AppHeader;

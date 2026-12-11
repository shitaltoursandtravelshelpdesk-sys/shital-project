import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { RootStackParamList } from '../types';
import PrimaryButton from '../components/PrimaryButton';
import CityCarScene from '../components/CityCarScene';
import { useTrip } from '../context/TripContext';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

const SignInScreen: React.FC<Props> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const [phone, setPhone] = useState('9876543210');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { dispatch } = useTrip();

  const formattedPhone = phone.length > 5 ? phone.slice(0, 5) + ' ' + phone.slice(5) : phone;

  const handleSignIn = () => {
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    setError(null);
    dispatch({ type: 'RESET' });
    navigation.replace('MyDuties');
  };

  const skylineHeight = width * 0.55;
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.skyline, { paddingBottom: insets.bottom, backgroundColor: '#0D4A73' }]}>
        <CityCarScene width={width} height={skylineHeight} />
      </View>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: skylineHeight * 0.8 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>Driver Sign In</Text>
          <Text style={styles.subtitle}>Sign in to access your duties and trips</Text>

          <View style={styles.inputBox}>
            <Ionicons name="call-outline" size={rs(20)} color={colors.primary} style={styles.leftIcon} />
            <View style={styles.inputBody}>
              <Text style={styles.inputLabel}>Work Phone Number</Text>
              <TextInput
                style={styles.input}
                value={formattedPhone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                keyboardType="phone-pad"
                maxLength={11}
                placeholder="98765 43210"
                placeholderTextColor={colors.textSecondary}
              />
            </View>
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={rs(20)} color={colors.primary} style={styles.leftIcon} />
            <View style={styles.inputBody}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Enter password"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
              />
            </View>
            <TouchableOpacity onPress={() => setShowPassword((s) => !s)} hitSlop={10}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={rs(20)} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton title="Sign In" onPress={handleSignIn} style={styles.button} />

          <TouchableOpacity style={styles.forgot}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  skyline: { position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
    alignItems: 'stretch',
  },
  logo: { width: rs(150), height: rs(150), alignSelf: 'center', marginBottom: spacing.xxl },
  title: { fontSize: font.title, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  subtitle: {
    fontSize: font.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xxl,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: colors.white,
  },
  leftIcon: { marginRight: spacing.md },
  inputBody: { flex: 1 },
  inputLabel: { fontSize: font.label, color: colors.textSecondary },
  input: {
    fontSize: font.value,
    fontWeight: '600',
    color: colors.textPrimary,
    paddingVertical: Platform.OS === 'ios' ? 4 : 0,
  },
  error: { color: colors.danger, fontSize: font.label, marginBottom: spacing.sm },
  button: { marginTop: spacing.sm },
  forgot: { alignSelf: 'center', marginTop: spacing.lg },
  forgotText: { color: colors.primary, fontSize: font.body, fontWeight: '600', textDecorationLine: 'underline' },
});

export default SignInScreen;

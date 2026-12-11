import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import SignInScreen from '../screens/SignInScreen';
import MyDutiesScreen from '../screens/MyDutiesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FuelLogScreen from '../screens/FuelLogScreen';
import FuelEntryScreen from '../screens/FuelEntryScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';
import SafetyCheckScreen from '../screens/SafetyCheckScreen';
import ReadyToStartScreen from '../screens/ReadyToStartScreen';
import TripInProgressScreen from '../screens/TripInProgressScreen';
import CollectPaymentScreen from '../screens/CollectPaymentScreen';
import PaymentConfirmedScreen from '../screens/PaymentConfirmedScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Mid-trip screens: no iOS swipe-back (Android hardware back is blocked in the screens).
const lockedScreen = { gestureEnabled: false } as const;

const AppNavigator: React.FC = () => (
  <NavigationContainer>
    <Stack.Navigator initialRouteName="SignIn" screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="MyDuties" component={MyDutiesScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="FuelLog" component={FuelLogScreen} />
      <Stack.Screen name="FuelEntry" component={FuelEntryScreen} />
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      <Stack.Screen name="SafetyCheck" component={SafetyCheckScreen} />
      <Stack.Screen name="ReadyToStart" component={ReadyToStartScreen} />
      <Stack.Screen name="TripInProgress" component={TripInProgressScreen} options={lockedScreen} />
      <Stack.Screen name="CollectPayment" component={CollectPaymentScreen} options={lockedScreen} />
      <Stack.Screen name="PaymentConfirmed" component={PaymentConfirmedScreen} options={lockedScreen} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TripProvider } from './src/context/TripContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <TripProvider>
        <AppNavigator />
      </TripProvider>
    </SafeAreaProvider>
  );
}

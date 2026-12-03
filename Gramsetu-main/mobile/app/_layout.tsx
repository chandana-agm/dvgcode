import { DefaultTheme, ThemeProvider } from "expo-router/react-navigation";
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { useEffect } from 'react';
import { View, ActivityIndicator, LogBox, Platform } from 'react-native';

// Suppress unhandled GO_BACK navigation warnings in dev mode
LogBox.ignoreLogs([
  "The action 'GO_BACK' was not handled by any navigator",
  "Cannot update a component while rendering a different component",
]);

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args: any[]) => {
    if (typeof args[0] === 'string' && args[0].includes("The action 'GO_BACK' was not handled")) {
      return;
    }
    originalError.apply(console, args);
  };
}

// Force light theme for consistent GramSetu look
const GramSetuTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8FAFC',
    card: '#FFFFFF',
    primary: '#16A34A',
    text: '#0F172A',
  },
};

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!user && !inAuthGroup) {
      // Redirect to the login page.
      router.replace('/auth');
    } else if (user && inAuthGroup) {
      // Redirect away from the login page.
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    );
  }

  return (
    <ThemeProvider value={GramSetuTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="harvest-rescue" />
        <Stack.Screen name="scan" />
        <Stack.Screen name="swar" />
        <Stack.Screen name="bhavishya" />
        <Stack.Screen name="schemes" />
        <Stack.Screen name="prices" />
        <Stack.Screen name="greenmandi" />
        <Stack.Screen name="weather" />
        <Stack.Screen name="tips" />
        <Stack.Screen name="ledger" />
        <Stack.Screen name="storage" />
        <Stack.Screen name="transport" />
        <Stack.Screen name="kisan" />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <RootLayoutNav />
      </LanguageProvider>
    </AuthProvider>
  );
}

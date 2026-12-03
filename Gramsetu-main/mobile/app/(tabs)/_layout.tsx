import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../context/LanguageContext';

export default function TabLayout() {
  const { isKannada, isHindi } = useLanguage();

  const titles = {
    home: isKannada ? 'ಮುಖಪುಟ' : isHindi ? 'होम' : 'Home',
    history: isKannada ? 'ಇತಿಹಾಸ' : isHindi ? 'इतिहास' : 'History',
    support: isKannada ? 'ಸಹಾಯ' : isHindi ? 'सहायता' : 'Support',
    profile: isKannada ? 'ಪ್ರೊಫೈಲ್' : isHindi ? 'प्रोफ़ाइल' : 'Profile',
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#16A34A',
        tabBarInactiveTintColor: '#94A3B8',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          height: Platform.OS === 'ios' ? 90 : 70,
          paddingBottom: Platform.OS === 'ios' ? 30 : 12,
          paddingTop: 12,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: titles.home,
          tabBarIcon: ({ color }) => <Ionicons name="home" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: titles.history,
          tabBarIcon: ({ color }) => <MaterialIcons name="history-edu" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="support"
        options={{
          title: titles.support,
          tabBarIcon: ({ color }) => <Ionicons name="help-circle" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: titles.profile,
          tabBarIcon: ({ color }) => <Ionicons name="person" size={26} color={color} />,
        }}
      />
    </Tabs>
  );
}

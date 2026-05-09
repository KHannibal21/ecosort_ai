import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].tabIconDefault,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors[colorScheme ?? 'light'].background,
          borderTopColor: colorScheme === 'dark' ? '#333' : '#eee',
          height: 30 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: Colors[colorScheme ?? 'light'].background,
          height: 30 + insets.top,
        },
        headerStatusBarHeight: insets.top,
      }}>
      {/* Главная вкладка */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Басты',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* Вкладка сканирования */}
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Сканер',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "scan" : "scan-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* Вкладка результата */}
      <Tabs.Screen
        name="result"
        options={{
          title: 'Нәтиже',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons 
              name={focused ? "analytics" : "analytics"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* Вкладка справочника */}
      <Tabs.Screen
        name="handbook"
        options={{
          title: 'Анықтама',
          tabBarIcon: ({ color, focused }) => (
            <Feather 
              name={focused ? "book-open" : "book"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}
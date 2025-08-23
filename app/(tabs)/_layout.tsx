import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <span style={{ fontSize: 20 }}>🏠</span>
          ),
        }}
      />
      <Tabs.Screen
        name="practice"
        options={{
          title: 'Practice',
          tabBarIcon: ({ color, focused }) => (
            <span style={{ fontSize: 20 }}>🎹</span>
          ),
        }}
      />
      <Tabs.Screen
        name="auto-play"
        options={{
          title: 'AI Play',
          tabBarIcon: ({ color, focused }) => (
            <span style={{ fontSize: 20 }}>🤖</span>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <span style={{ fontSize: 20 }}>🔍</span>
          ),
        }}
      />
    </Tabs>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';

// Import local screens
import DashboardScreen from '../screens/DashboardScreen';
import MapViewScreen from '../screens/MapViewScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

/**
 * Main Application Navigation Hierarchy for NetSense
 * Separates UI screens cleanly and implements responsive styling matching the corporate brand deck.
 */
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: {
            backgroundColor: theme.colors.navy,
            elevation: 8,
            shadowColor: '#000000',
            shadowOpacity: 0.15,
            shadowOffset: { width: 0, height: 4 },
          },
          headerTintColor: theme.colors.white,
          headerTitleStyle: {
            fontFamily: 'Inter-Bold',
            fontSize: 18,
          },
          tabBarStyle: {
            backgroundColor: theme.colors.navy,
            borderTopWidth: 0,
            paddingBottom: 8,
            paddingTop: 8,
            height: 64,
          },
          tabBarActiveTintColor: theme.colors.teal,
          tabBarInactiveTintColor: theme.colors.slate,
          tabBarLabelStyle: {
            fontFamily: 'Inter-Medium',
            fontSize: 11,
            marginBottom: 2,
          },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'Dashboard') {
              iconName = focused ? 'cellular' : 'cellular-outline';
            } else if (route.name === 'Map') {
              iconName = focused ? 'map' : 'map-outline';
            } else if (route.name === 'Settings') {
              iconName = focused ? 'settings' : 'settings-outline';
            }
            return <Ionicons name={iconName} size={size || 22} color={color} />;
          },
        })}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ title: 'Signal Metrics' }}
        />
        <Tab.Screen 
          name="Map" 
          component={MapViewScreen} 
          options={{ title: 'Coverage Map' }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ title: 'Configuration' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

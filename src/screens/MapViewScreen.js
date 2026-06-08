/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MapViewScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Coverage Map View</Text>
      <Text style={styles.subtitle}>Plots crowdsensed stations in geographical overlay ranges.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 24,
  }
});

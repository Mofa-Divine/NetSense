/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';

export default function DashboardScreen() {
  const [metrics, setMetrics] = useState({
    rssi: -72,
    rsrp: -86,
    rsrq: -11,
    sinr: 18,
    networkType: '5G',
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.statusBanner}>
        <Ionicons name="wifi" size={24} color="#ffffff" />
        <View style={styles.statusTextContainer}>
          <Text style={styles.statusTitle}>Sensing Node Live</Text>
          <Text style={styles.statusSubtitle}>Carrier: NetSense Telecom</Text>
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>RSRP (Power)</Text>
          <Text style={styles.cardValue}>{metrics.rsrp} dBm</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>RSRQ (Quality)</Text>
          <Text style={styles.cardValue}>{metrics.rsrq} dB</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>RSSI</Text>
          <Text style={styles.cardValue}>{metrics.rssi} dBm</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>SINR</Text>
          <Text style={styles.cardValue}>{metrics.sinr} dB</Text>
        </View>
      </View>

      <Text style={styles.disclaimer}>
        Active physical layers telemetry maps current channel coverage metrics in WAL DB queues.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  statusBanner: {
    backgroundColor: '#00004d',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    margin: 16,
    borderRadius: 16,
  },
  statusTextContainer: {
    marginLeft: 12,
  },
  statusTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  statusSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    justifyContent: 'space-between',
  },
  card: {
    width: '45%',
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: '2.5%',
    marginBottom: 16,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#008080',
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    marginTop: 8,
  },
  disclaimer: {
    padding: 16,
    fontSize: 11,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 16,
  }
});

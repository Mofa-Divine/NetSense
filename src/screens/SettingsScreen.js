/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../utils/theme';

/**
 * NetSense Settings Screen
 * Implements Connection & Security groups using brand colors, functional components,
 * and handles monitoring/sync toggles alongside CSV exports.
 */
export default function SettingsScreen() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [dataSync, setDataSync] = useState(true);
  const [vpnMode, setVpnMode] = useState(false);
  const [encStorage, setEncStorage] = useState(true);

  const handleExportCSV = () => {
    Alert.alert(
      'Export Crowdsensed Data',
      'Data logs compiled successfully into CSV format.\nFilename: netsense_telemetry_export.csv',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileIcon}>
          <Text style={styles.profileText}>AJ</Text>
        </View>
        <Text style={styles.username}>Alex Johnson</Text>
        <Text style={styles.userRole}>Telemetry Engineer (ENG-NET-2026)</Text>
      </View>

      {/* Connection Group */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Connection Settings</Text>
        
        <View style={styles.row}>
          <View style={styles.rowLabelContainer}>
            <Ionicons name="radio-outline" size={20} color={theme.colors.navy} style={styles.rowIcon} />
            <View>
              <Text style={styles.rowTitle}>Start Monitoring</Text>
              <Text style={styles.rowSubtitle}>Active cellular signals collection</Text>
            </View>
          </View>
          <Switch
            value={isMonitoring}
            onValueChange={setIsMonitoring}
            trackColor={{ false: '#cbd5e1', true: theme.colors.teal }}
            thumbColor={isMonitoring ? '#ffffff' : '#f1f5f9'}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.rowLabelContainer}>
            <Ionicons name="sync-outline" size={20} color={theme.colors.navy} style={styles.rowIcon} />
            <View>
              <Text style={styles.rowTitle}>Data Sync</Text>
              <Text style={styles.rowSubtitle}>Auto-upload records to REST API</Text>
            </View>
          </View>
          <Switch
            value={dataSync}
            onValueChange={setDataSync}
            trackColor={{ false: '#cbd5e1', true: theme.colors.teal }}
            thumbColor={dataSync ? '#ffffff' : '#f1f5f9'}
          />
        </View>
      </View>

      {/* Security Group */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>Security Settings</Text>

        <View style={styles.row}>
          <View style={styles.rowLabelContainer}>
            <Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.navy} style={styles.rowIcon} />
            <View>
              <Text style={styles.rowTitle}>Encrypted Batching</Text>
              <Text style={styles.rowSubtitle}>Secure SQLite records in transit</Text>
            </View>
          </View>
          <Switch
            value={encStorage}
            onValueChange={setEncStorage}
            trackColor={{ false: '#cbd5e1', true: theme.colors.teal }}
            thumbColor={encStorage ? '#ffffff' : '#f1f5f9'}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.rowLabelContainer}>
            <Ionicons name="git-network-outline" size={20} color={theme.colors.navy} style={styles.rowIcon} />
            <View>
              <Text style={styles.rowTitle}>Secure Routing (VPN)</Text>
              <Text style={styles.rowSubtitle}>Mask crowdsensing connection footprint</Text>
            </View>
          </View>
          <Switch
            value={vpnMode}
            onValueChange={setVpnMode}
            trackColor={{ false: '#cbd5e1', true: theme.colors.teal }}
            thumbColor={vpnMode ? '#ffffff' : '#f1f5f9'}
          />
        </View>
      </View>

      {/* Action triggers */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.exportButton} onPress={handleExportCSV}>
          <Ionicons name="document-text-outline" size={18} color="#ffffff" style={styles.btnIcon} />
          <Text style={styles.exportButtonText}>Export CSV Dataset</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        NetSense Client v1.0.4 • Academic Sandbox Session
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  profileIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#00004d', // Corporate Navy
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  username: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  userRole: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  section: {
    marginTop: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    paddingLeft: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#008080', // Corporate Teal Accent
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rowLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  rowSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  actionContainer: {
    padding: 24,
  },
  exportButton: {
    backgroundColor: '#008080', // Teal brand color
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#008080',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
  },
  btnIcon: {
    marginRight: 8,
  },
  exportButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginVertical: 24,
    textTransform: 'uppercase',
    letterSpacing: 1,
  }
});

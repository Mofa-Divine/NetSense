/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SignalMetrics {
  rssi: number;  // Received Signal Strength Indicator (dBm) [-113 to -51]
  rsrp: number;  // Reference Signal Received Power (dBm) [-140 to -44]
  rsrq: number;  // Reference Signal Received Quality (dB) [-20 to -3]
  sinr: number;  // Signal-to-Interference-plus-Noise Ratio (dB) [-10 to 40]
  battery: number; // Simulated device battery status
  networkType: "5G" | "4G/LTE" | "3G";
  carrier: string;
  cellularBand: string; // e.g., "Band 3 (1800 MHz)", "Band 78 (3500 MHz)"
  cellId: number; // Simulated Cell ID
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface NetworkLocationPoint {
  id: string;
  timestamp: string;
  metrics: SignalMetrics;
  coords: Coordinates;
  isSynced: boolean;
}

export interface AppSettings {
  syncInterval: number; // in seconds
  autoSync: boolean;
  dbType: "SQLite" | "Room" | "Realm";
  refreshRate: number; // in ms
  apiEndpoint: string;
  engineerName: string;
  engineerId: string;
  syncTarget: string; // URL
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: "info" | "success" | "warning" | "error" | "sql";
  message: string;
}

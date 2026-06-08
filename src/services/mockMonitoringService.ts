/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SignalMetrics, Coordinates, NetworkLocationPoint, AppSettings, LogEntry } from "../types";

// Base location for engineering project simulation (University/Tech campus zone)
const BASE_LAT = 3.8480;
const BASE_LON = 11.5020;

// Set of mock historical points collected to populate the map initially
export const INITIAL_POINTS: NetworkLocationPoint[] = [
  {
    id: "hist-1",
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    metrics: { rssi: -68, rsrp: -82, rsrq: -11, sinr: 18, battery: 94, networkType: "5G", carrier: "NetSense Telecom", cellularBand: "n78 (3500 MHz)", cellId: 440212 },
    coords: { latitude: BASE_LAT + 0.0012, longitude: BASE_LON + 0.0008, accuracy: 4.2 },
    isSynced: true,
  },
  {
    id: "hist-2",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    metrics: { rssi: -92, rsrp: -105, rsrq: -16, sinr: 4, battery: 89, networkType: "4G/LTE", carrier: "NetSense Telecom", cellularBand: "Band 3 (1800 MHz)", cellId: 440214 },
    coords: { latitude: BASE_LAT - 0.0018, longitude: BASE_LON + 0.0022, accuracy: 8.5 },
    isSynced: true,
  },
  {
    id: "hist-3",
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    metrics: { rssi: -102, rsrp: -118, rsrq: -19, sinr: -2, battery: 85, networkType: "4G/LTE", carrier: "NetSense Telecom", cellularBand: "Band 20 (800 MHz)", cellId: 440215 },
    coords: { latitude: BASE_LAT + 0.0025, longitude: BASE_LON - 0.0015, accuracy: 12.1 },
    isSynced: true,
  },
  {
    id: "hist-4",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    metrics: { rssi: -58, rsrp: -71, rsrq: -8, sinr: 28, battery: 82, networkType: "5G", carrier: "NetSense Telecom", cellularBand: "n78 (3500 MHz)", cellId: 440212 },
    coords: { latitude: BASE_LAT - 0.0005, longitude: BASE_LON - 0.0011, accuracy: 3.1 },
    isSynced: true,
  }
];

// Helper to determine signal quality index (0 to 4: Dead, Poor, Fair, Good, Excellent)
export function getSignalQualityClass(rsrp: number): {
  score: number; // 0-100
  label: string;
  color: string;
  textColor: string;
  bgColor: string;
} {
  if (rsrp >= -80) {
    return { score: 95, label: "Excellent", color: "#10b981", textColor: "text-emerald-500", bgColor: "bg-emerald-500/10" };
  } else if (rsrp >= -95) {
    return { score: 75, label: "Good", color: "#06b6d4", textColor: "text-cyan-500", bgColor: "bg-cyan-500/10" };
  } else if (rsrp >= -110) {
    return { score: 50, label: "Fair", color: "#f59e0b", textColor: "text-amber-500", bgColor: "bg-amber-500/10" };
  } else if (rsrp >= -120) {
    return { score: 25, label: "Poor", color: "#f97316", textColor: "text-orange-500", bgColor: "bg-orange-500/10" };
  } else {
    return { score: 5, label: "Dead Zone", color: "#ef4444", textColor: "text-rose-500", bgColor: "bg-rose-500/10" };
  }
}

// Generate realistic pseudo-random signal walks
export function generateUpdatedMetrics(current: SignalMetrics, randomFactor = 1): SignalMetrics {
  const signalDelta = (Math.random() - 0.5) * 4 * randomFactor;
  const qualDelta = (Math.random() - 0.5) * 2 * randomFactor;
  const sinrDelta = (Math.random() - 0.5) * 3 * randomFactor;

  // Clamping ranges
  const newRsrp = Math.max(-140, Math.min(-44, Math.round(current.rsrp + signalDelta)));
  const newRssi = Math.max(-113, Math.min(-51, Math.round(newRsrp + 15 + (Math.random() - 0.5) * 2)));
  const newRsrq = Math.max(-20, Math.min(-3, Math.round(current.rsrq + qualDelta)));
  const newSinr = Math.max(-10, Math.min(40, Math.round(current.sinr + sinrDelta)));

  // Deciding dynamic cellular parameters depending on power level
  let networkType = current.networkType;
  let band = current.cellularBand;
  if (newRsrp < -112) {
    networkType = "3G";
    band = "Band 8 (900 MHz)";
  } else if (newRsrp < -98) {
    networkType = "4G/LTE";
    band = "Band 20 (800 MHz)";
  } else if (newRsrp > -85 && Math.random() < 0.15) {
    networkType = "5G";
    band = "n78 (3500 MHz)";
  }

  return {
    ...current,
    rssi: newRssi,
    rsrp: newRsrp,
    rsrq: newRsrq,
    sinr: newSinr,
    networkType,
    cellularBand: band,
    battery: Math.max(1, current.battery - (Math.random() < 0.05 ? 1 : 0))
  };
}

// Generates next coordinate in a random path (simulates walking/driving)
export function generateNextCoordinates(current: Coordinates, bearing: number, speedKnots: number): {
  coords: Coordinates;
  newBearing: number;
} {
  // Speed converted to delta deg
  const distDegree = (speedKnots * 0.0005) / 60; // Approximate degrees per periodic tick
  const radBearing = (bearing * Math.PI) / 180;

  const dLat = distDegree * Math.cos(radBearing);
  const dLon = distDegree * Math.sin(radBearing);

  // Slight random bearing adjust
  let newBearing = bearing + (Math.random() - 0.5) * 30;
  if (newBearing < 0) newBearing += 360;
  if (newBearing > 360) newBearing -= 360;

  return {
    coords: {
      latitude: current.latitude + dLat,
      longitude: current.longitude + dLon,
      accuracy: Math.max(2, Math.min(25, current.accuracy + (Math.random() - 0.5) * 2))
    },
    newBearing
  };
}

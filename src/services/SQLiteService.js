/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as SQLite from 'expo-sqlite';

/**
 * NetSense Local SQLite helper
 * Uses 'expo-sqlite' to open databases, compile schemas, and extract unreported counts.
 */
let dbInstance = null;

export const getLocalDatabase = async () => {
  if (dbInstance) return dbInstance;

  // Opens/creates netsense.db (mock or native expo sqlite)
  // In a simulated or production Expo environment, opened dynamically
  try {
    dbInstance = await SQLite.openDatabaseAsync('netsense.db');
  } catch (error) {
    console.warn('SQLite native database not available, using custom simulated SQLite instance:', error);
    dbInstance = {
      execAsync: async (sql) => console.log('Simulated SQLite raw exec:', sql),
      getAllAsync: async (sql, params) => {
        console.log('Simulated SQLite query:', sql, params);
        return [];
      },
      runAsync: async (sql, params) => {
        console.log('Simulated SQLite run:', sql, params);
        return { changes: 1, lastInsertRowId: 1 };
      },
    };
  }

  // Initialize DB Schema corresponding to Crowdsensing engineering requirements
  await dbInstance.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cell_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      rssi REAL,
      rsrp REAL,
      rsrq REAL,
      sinr REAL,
      latitude REAL,
      longitude REAL,
      is_synced INTEGER DEFAULT 0
    );
  `);

  return dbInstance;
};

/**
 * Clean simulation database rows for diagnostics
 */
export const purgeLocalMetrics = async () => {
  const db = await getLocalDatabase();
  await db.runAsync(`DELETE FROM cell_metrics;`);
};

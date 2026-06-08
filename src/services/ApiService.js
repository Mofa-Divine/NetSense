/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getLocalDatabase } from './SQLiteService';

const DEFAULT_API_ENDPOINT = 'https://netsense-api.engineering.edu/v1/telemetry';

/**
 * NetSense Ingress Synchronization Service
 * 
 * Extracts unreported crowdsensed records from the sqlite cell_metrics queue,
 * compiles them into optimized JSON packets, and pushes them to the academic REST gateway.
 */
export const ApiService = {
  /**
   * Dispatches outstanding offline readings to the REST server
   * @param {string} endpoint Custom REST telemetry endpoint
   * @returns {Promise<{success: boolean, syncedCount: number, message: string}>}
   */
  syncUnreportedMetrics: async (endpoint = DEFAULT_API_ENDPOINT) => {
    try {
      const db = await getLocalDatabase();
      
      // Select all local records that have not been uploaded
      const rows = await db.getAllAsync('SELECT * FROM cell_metrics WHERE is_synced = 0 ORDER BY timestamp ASC');
      
      if (!rows || rows.length === 0) {
        return {
          success: true,
          syncedCount: 0,
          message: 'Local cellular database is already fully synced.',
        };
      }

      console.log(`ApiService: Discovered ${rows.length} unsynced telemetry readings. Readying REST payload...`);

      // Mock network strength validation: if signal is extremely poor, simulate flaky network fault
      const firstRow = rows[0];
      const isUnstable = firstRow.rsrp && firstRow.rsrp < -115;
      
      if (isUnstable && Math.random() < 0.6) {
        throw new Error('Network timeout: RSRP is -115dBm or worse. Device in fading/shadowing zone.');
      }

      // Dispatch request to REST server
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'NetSense-Crowdsense-Client/1.0',
        },
        body: JSON.stringify({
          engineerId: 'ENG-NET-2026',
          timestamp: new Date().toISOString(),
          measurementRecords: rows,
        }),
      });

      if (!response.ok) {
        throw new Error(`Gateway Error: server responded with code status ${response.status}`);
      }

      // Successful sync -> Update state flags inside sqlite
      const ids = rows.map((r) => r.id);
      
      // Since native sqlite driver handles prepared queries, update rows
      if (ids.length > 0) {
        const idPlaceholders = ids.map(() => '?').join(',');
        await db.runAsync(
          `UPDATE cell_metrics SET is_synced = 1 WHERE id IN (${idPlaceholders})`,
          ids
        );
      }

      return {
        success: true,
        syncedCount: rows.length,
        message: `Successfully synchronized ${rows.length} rows to NetSense database system.`,
      };
    } catch (error) {
      console.warn('ApiService Network Synchronizer failed:', error.message);
      return {
        success: false,
        syncedCount: 0,
        message: `Synchronization Failure: ${error.message}`,
      };
    }
  },
};
export default ApiService;

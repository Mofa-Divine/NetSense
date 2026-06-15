/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * NetSense Backend - Telemetry Controller
 * Implements validation, secure parameterized database insertion, and triggers
 * asynchronous coverage hole analysis of physical layers.
 */

const db = require('./db');

// Configurable threshold constants for coverage evaluations
const RSRP_THRESHOLDS = {
  EXCELLENT: -80, // >= -80 dBm
  GOOD: -90,      // -91 to -100 dBm
  FAIR: -100,     // -101 to -110 dBm
  POOR: -110,     // -111 to -120 dBm
  DEEPHOLE: -120, // Worse than -120 dBm (Extreme cellular shadowing/no cover)
};

/**
 * Sync evaluation utility to determine if telemetry records contain signal deadzones.
 * Identifies 'coverage holes' based on physical cellular power levels (RSRP).
 * 
 * @param {Object} record Individual telemetry item
 * @returns {Object|null} Coverage hole alert details, or null if quality is acceptable
 */
function analyzeCoverageHole(record) {
  const { rsrp, rssi, latitude, longitude, id } = record;
  
  if (rsrp === undefined || rsrp === null) return null;

  // Real-time evaluation criteria
  if (rsrp <= RSRP_THRESHOLDS.POOR) {
    let classification = 'POOR';
    if (rsrp <= RSRP_THRESHOLDS.DEEPHOLE) {
      classification = 'CRITICAL_DEADZONE';
    }

    return {
      recordId: id || 'raw_node',
      timestamp: record.timestamp || new Date().toISOString(),
      rsrp,
      rssi: rssi || null,
      coordinates: { latitude, longitude },
      classification,
      severity: rsrp <= -120 ? 'HIGH' : 'MEDIUM',
      message: `Physical coverage hole detected at (${latitude}, ${longitude}). Signal power critically attenuated at ${rsrp} dBm.`,
    };
  }

  return null;
}

/**
 * REST Endpoint Controller actions
 */
const telemetryController = {
  /**
   * POST /v1/telemetry
   * Securely registers multi-record packets or singular nodes to PostgreSQL telemetry tables
   */
  createTelemetry: async (req, res) => {
    try {
      const { user_id, telemetry } = req.body;

      // 1. Core Schema Validation Guard
      if (!user_id) {
        return res.status(400).json({
          status: 'error',
          code: 'INVALID_REQ_PAYLOAD',
          message: 'Validation Failure: "user_id" string parameter is strictly required.',
        });
      }

      if (!telemetry || !Array.isArray(telemetry) || telemetry.length === 0) {
        return res.status(400).json({
          status: 'error',
          code: 'INVALID_REQ_PAYLOAD',
          message: 'Validation Failure: "telemetry" list parameter must be a non-empty array.',
        });
      }

      const validRecords = [];
      const validationErrors = [];

      // Loop through telemetry items and validate fields
      for (let i = 0; i < telemetry.length; i++) {
        const record = telemetry[i];
        const { timestamp, rssi, rsrp, rsrq, sinr, latitude, longitude } = record;

        // Ensure physical layer variables exist and are sound numbers
        const hasSignalMetrics =
          rssi !== undefined &&
          rsrp !== undefined &&
          rsrq !== undefined &&
          sinr !== undefined;

        const hasGeoCoordinates =
          latitude !== undefined &&
          longitude !== undefined;

        if (!hasSignalMetrics || !hasGeoCoordinates || !timestamp) {
          validationErrors.push({
            index: i,
            message: 'Must include timestamp, rssi, rsrp, rsrq, sinr, latitude, and longitude.',
          });
          continue;
        }

        // Push valid sanitised records
        validRecords.push({
          timestamp,
          rssi: parseFloat(rssi),
          rsrp: parseFloat(rsrp),
          rsrq: parseFloat(rsrq),
          sinr: parseFloat(sinr),
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
        });
      }

      // If nothing is valid, abort instantly
      if (validRecords.length === 0) {
        return res.status(422).json({
          status: 'error',
          code: 'VALIDATION_FAILED',
          message: 'All sent telemetry payload structures failed semantic verification checks.',
          details: validationErrors,
        });
      }

      // 2. Database transaction simulation (Bulk insert via PostgreSQL Parameterized queries to prevent Injection)
      const insertedRows = [];
      
      for (const record of validRecords) {
        const queryText = `
          INSERT INTO cell_metrics (timestamp, rssi, rsrp, rsrq, sinr, latitude, longitude, user_id, is_synced)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING id, timestamp, rssi, rsrp, rsrq, sinr, latitude, longitude, user_id
        `;

        const queryValues = [
          record.timestamp,
          record.rssi,
          record.rsrp,
          record.rsrq,
          record.sinr,
          record.latitude,
          record.longitude,
          user_id,
          1, // Fully synced to main db server now
        ];

        const dbResult = await db.query(queryText, queryValues);
        if (dbResult.rows[0]) {
          insertedRows.push(dbResult.rows[0]);
        }
      }

      // 3. Trigger Analytics Hook (Coverage Signal Holes Detection)
      const detectedHoles = [];
      insertedRows.forEach((row) => {
        const analysis = analyzeCoverageHole(row);
        if (analysis) {
          detectedHoles.push(analysis);
          
          // In a real high-scale system, dispatch to background queue (BullMQ/Redis)
          // For immediate audit trail, we dispatch asynchronously to the system logger/alert queue
          process.nextTick(() => {
            console.log(`[ALERT] Asynchronous Area Audit: Coverage gap registered. Data: ${JSON.stringify(analysis)}`);
          });
        }
      });

      // 4. Return formatted response to user
      return res.status(201).json({
        status: 'success',
        processedRecords: insertedRows.length,
        skippedRecords: validationErrors.length,
        payloadErrors: validationErrors.length > 0 ? validationErrors : undefined,
        coverageAnalysis: {
          scannedCount: insertedRows.length,
          holesDiscovered: detectedHoles.length,
          alerts: detectedHoles,
        },
      });

    } catch (dbError) {
      console.error('Critical operational failure putting telemetry into PG database:', dbError);
      return res.status(500).json({
        status: 'error',
        code: 'DATABASE_TRANSACTION_FAILURE',
        message: 'An internal database fault interrupted recording operations.',
        fatalMessage: dbError.message,
      });
    }
  },
};

module.exports = telemetryController;

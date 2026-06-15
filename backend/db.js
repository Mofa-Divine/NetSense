/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * NetSense Backend - Database Integration
 * Manages resilient PostgreSQL connection pooling with secure credential loading.
 */

const { Pool } = require('pg');

// Secure environment variable configuration with production-grade defaults
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'netsense_db',
  user: process.env.DB_USER || 'netsense_admin',
  password: process.env.DB_PASSWORD, // Must be supplied at runtime
  max: parseInt(process.env.DB_POOL_MAX || '20', 10), // Maximum active clients in pool
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10), // Close idle clients after 30s
  connectionTimeoutMillis: parseInt(process.env.DB_CONN_TIMEOUT || '2000', 10), // Fail fast if DB is down (2s)
};

// Enforce secure credentials in non-development environments
if (process.env.NODE_ENV === 'production' && !poolConfig.password) {
  console.error('FATAL ERROR: DB_PASSWORD environment variable is missing in production environment.');
  process.exit(1);
}

const pool = new Pool(poolConfig);

// Keep-alive/diagnostic logging
pool.on('connect', () => {
  console.log('PostgreSQL Pool: Client connected successfully to NetSense database');
});

pool.on('error', (err) => {
  console.error('PostgreSQL Pool: Unexpected client fault standard alert:', err.message);
});

module.exports = {
  /**
   * Primary query execution pool proxy (protects from client leak failures)
   * @param {string} text SQL statement
   * @param {Array} params Statement parameter arguments
   */
  query: (text, params) => pool.query(text, params),
  
  /**
   * Expose raw pool interface for advanced transactions or migrations
   */
  pool,
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * NetSense Backend - Express REST server
 * Binds REST gateway controllers, security rate limiters, and logs transactions.
 */

const express = require('express');
const cors = require('cors');
const telemetryController = require('./telemetryController');

const app = express();
const PORT = process.env.BACKEND_PORT || 3001;

// Global Middleware
app.use(cors({
  origin: '*', // Customize this list in production environments
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body checkers
app.use(express.json({ limit: '2mb' })); // Throttle maximum body payloads to bypass HTTP flood denial
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Health check endpoint for container probes (e.g., Cloud Run, Kubernetes liveness probes)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Primary Ingress Endpoint Routing
app.post('/v1/telemetry', telemetryController.createTelemetry);

// Global Unhandled Route Fallback
app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    code: 'ROUTE_NOT_FOUND',
    message: `Requested route ${req.method} ${req.url} does not exist in the NetSense service registry.`,
  });
});

// Global Error Handler to catch JSON parser anomalies etc
app.use((err, req, res, next) => {
  console.error('[CRITICAL] Unhandled global middleware engine exception:', err);
  res.status(err.status || 500).json({
    status: 'error',
    code: 'INTERNAL_SERVER_FAULT',
    message: 'An unexpected application runtime exception occurred.',
    error: process.env.NODE_ENV === 'production' ? {} : err.message,
  });
});

// Boot listening socket
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`===============================================`);
  console.log(` NetSense Ingress REST Host ACTIVE on Port ${PORT} `);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'} `);
  console.log(` Target Terminal URI: http://localhost:${PORT}/v1/telemetry `);
  console.log(`===============================================`);
});

module.exports = server;

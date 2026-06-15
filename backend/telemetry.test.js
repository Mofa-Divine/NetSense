/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * NetSense Backend - Integration Test Suite
 * Fully validates the POST /v1/telemetry REST API using Jest and Supertest.
 * Employs a robust dependency-mocking strategy to isolate routing/controller logic
 * from real PostgreSQL sockets during CI pipelines.
 */

const request = require('supertest');

// 1. Mock the db module immediately to abstract Postgres connections
jest.mock('./db', () => ({
  query: jest.fn(),
}));

const db = require('./db');
const app = require('./server');

describe('NetSense Telemetry Ingress HTTP API Suite - POST /v1/telemetry', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll((done) => {
    // Gracefully shut down server connection listeners
    app.close(done);
  });

  test('SUCCESS - should parse and store a well-formed telemetry packet', async () => {
    // Arrange: Mock database response for database inserts
    db.query.mockResolvedValue({
      rows: [
        {
          id: 101,
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -65,
          rsrp: -85, // Good signal, no coverage hole alerts expected
          rsrq: -10,
          sinr: 15,
          latitude: 37.7749,
          longitude: -122.4194,
          user_id: 'usr-fb94',
        },
      ],
    });

    const validPayload = {
      user_id: 'usr-fb94',
      telemetry: [
        {
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -65,
          rsrp: -85,
          rsrq: -10,
          sinr: 15,
          latitude: 37.7749,
          longitude: -122.4194,
        },
      ],
    };

    // Act: Send POST request to endpoint
    const response = await request(app)
      .post('/v1/telemetry')
      .send(validPayload)
      .set('Content-Type', 'application/json');

    // Assert: Check response code & schema matching
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('status', 'success');
    expect(response.body.processedRecords).toBe(1);
    expect(response.body.coverageAnalysis.holesDiscovered).toBe(0);
    expect(db.query).toHaveBeenCalledTimes(1);
  });

  test('SUCCESS with ANALYTICS - should flag a deep coverage hole when RSRP is below -110 dBm', async () => {
    // Arrange: Mock database response with deep hole values
    db.query.mockResolvedValue({
      rows: [
        {
          id: 102,
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -90,
          rsrp: -115, // Attenuation below POOR threshold
          rsrq: -18,
          sinr: -2.5,
          latitude: 37.7749,
          longitude: -122.4194,
          user_id: 'usr-fb94',
        },
      ],
    });

    const weakSignalPayload = {
      user_id: 'usr-fb94',
      telemetry: [
        {
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -90,
          rsrp: -115,
          rsrq: -18,
          sinr: -2.5,
          latitude: 37.7749,
          longitude: -122.4194,
        },
      ],
    };

    // Act
    const response = await request(app)
      .post('/v1/telemetry')
      .send(weakSignalPayload)
      .set('Content-Type', 'application/json');

    // Assert
    expect(response.status).toBe(201);
    expect(response.body.coverageAnalysis.holesDiscovered).toBe(1);
    expect(response.body.coverageAnalysis.alerts[0]).toMatchObject({
      classification: 'POOR',
      severity: 'MEDIUM',
    });
  });

  test('BAD REQUEST - should reject with 400 if user_id is completely missing', async () => {
    const invalidPayload = {
      telemetry: [
        {
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -65,
          rsrp: -85,
          rsrq: -10,
          sinr: 15,
          latitude: 37.7749,
          longitude: -122.4194,
        },
      ],
    };

    // Act
    const response = await request(app)
      .post('/v1/telemetry')
      .send(invalidPayload);

    // Assert
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('status', 'error');
    expect(response.body).toHaveProperty('code', 'INVALID_REQ_PAYLOAD');
    expect(db.query).not.toHaveBeenCalled();
  });

  test('UNPROCESSABLE ENTITY - should return 422 if telemetry items have missing/malformed metrics', async () => {
    const malformedMetricsPayload = {
      user_id: 'usr-fb94',
      telemetry: [
        {
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: undefined, // Missing core telemetry parameter
          rsrp: -85,
          rsrq: -10,
          sinr: 15,
          latitude: 37.7749,
          longitude: -122.4194,
        },
      ],
    };

    // Act
    const response = await request(app)
      .post('/v1/telemetry')
      .send(malformedMetricsPayload);

    // Assert
    expect(response.status).toBe(422);
    expect(response.body).toHaveProperty('status', 'error');
    expect(response.body.details).toContainEqual(
      expect.objectContaining({
        index: 0,
        message: expect.stringContaining('Must include timestamp, rssi, rsrp'),
      })
    );
  });

  test('DATABASE FAILURE - should return 500 when database pool query rejects', async () => {
    // Arrange: Simulate database crash / down state
    db.query.mockRejectedValue(new Error('Connection pool closed or network timed out'));

    const payload = {
      user_id: 'usr-fb94',
      telemetry: [
        {
          timestamp: '2026-06-14T19:35:40.000Z',
          rssi: -65,
          rsrp: -85,
          rsrq: -10,
          sinr: 15,
          latitude: 37.7749,
          longitude: -122.4194,
        },
      ],
    };

    // Act
    const response = await request(app)
      .post('/v1/telemetry')
      .send(payload);

    // Assert
    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('status', 'error');
    expect(response.body).toHaveProperty('code', 'DATABASE_TRANSACTION_FAILURE');
  });
});

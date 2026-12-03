import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../app.js';
import { generateToken } from '../utils/generateToken.js';
import { calculateOrderTotals, roundMoney } from '../utils/pricing.js';

/**
 * Invoke an Express app in-process without opening a TCP socket.
 */
function invokeApp(app, { method = 'GET', url = '/', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.originalUrl = url;
    req.headers = { ...headers };
    req.connection = {};
    req.socket = { remoteAddress: '127.0.0.1' };

    const res = new http.ServerResponse(req);
    const chunks = [];

    res.write = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed = raw;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        // leave raw string
      }
      resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsed });
      return res;
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (body !== null) {
        const serialized = typeof body === 'string' ? body : JSON.stringify(body);
        req.headers['content-type'] = req.headers['content-type'] || 'application/json';
        req.headers['content-length'] = String(Buffer.byteLength(serialized));
        req.emit('data', Buffer.from(serialized));
      }
      req.emit('end');
    });
  });
}

test('roundMoney rounds floating-point edges cleanly', () => {
  assert.equal(roundMoney(19.995), 20);
  assert.equal(roundMoney(10.234), 10.23);
  assert.equal(roundMoney(0.1 + 0.2), 0.3);
});

test('calculateOrderTotals applies shipping under ₹2,999 threshold and 18% GST', () => {
  const result = calculateOrderTotals([{ price: 1000, quantity: 1 }]);
  assert.deepEqual(result, {
    itemsPrice: 1000,
    shippingPrice: 149,
    taxPrice: 180,
    totalPrice: 1329
  });
});

test('calculateOrderTotals grants free shipping at or above ₹2,999', () => {
  const result = calculateOrderTotals([
    { price: 2000, quantity: 1 },
    { price: 500, quantity: 2 }
  ]);
  assert.deepEqual(result, {
    itemsPrice: 3000,
    shippingPrice: 0,
    taxPrice: 540,
    totalPrice: 3540
  });
});

test('calculateOrderTotals handles empty cart', () => {
  const result = calculateOrderTotals([]);
  assert.deepEqual(result, {
    itemsPrice: 0,
    shippingPrice: 0,
    taxPrice: 0,
    totalPrice: 0
  });
});

test('generateToken returns a valid 3-part JWT string', () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';
  const token = generateToken('507f1f77bcf86cd799439011');
  assert.equal(token.split('.').length, 3);
});

test('Express app serves /api/health, enforces auth on protected routes, and handles 404', async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key';
  const app = createApp();

  const healthRes = await invokeApp(app, { url: '/api/health' });
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.status, 'ok');

  const cartRes = await invokeApp(app, { url: '/api/cart' });
  assert.equal(cartRes.status, 401);
  assert.match(cartRes.body.message, /Not authorized/i);

  const ordersRes = await invokeApp(app, { url: '/api/orders/my' });
  assert.equal(ordersRes.status, 401);

  const profileRes = await invokeApp(app, { url: '/api/auth/profile' });
  assert.equal(profileRes.status, 401);

  const notFoundRes = await invokeApp(app, { url: '/api/nonexistent-endpoint' });
  assert.equal(notFoundRes.status, 404);
});

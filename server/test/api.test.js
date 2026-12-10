const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// Use a throwaway data file so tests never touch your playground data.
process.env.DB_FILE = path.join(os.tmpdir(), `playground-test-${process.pid}.json`);

const app = require('../src/app');
const { reset } = require('../src/db/store');

let server;
let base;

before(() => new Promise((resolve) => {
    server = app.listen(0, () => {
        base = `http://localhost:${server.address().port}`;
        resolve();
    });
}));
after(() => server.close());

async function call(method, url, { token, body } = {}) {
    const res = await fetch(base + url, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function login(email) {
    const { body } = await call('POST', '/api/auth/login', { body: { email, password: 'playground' } });
    return body.token;
}

test('login rejects a wrong password', async () => {
    reset();
    const { status } = await call('POST', '/api/auth/login', { body: { email: 'owner@playground.dev', password: 'nope' } });
    assert.equal(status, 401);
});

test('menu is public and filtered by location', async () => {
    reset();
    const { status, body } = await call('GET', '/api/menu?location=DOWNTOWN');
    assert.equal(status, 200);
    assert.ok(body.length > 0);
    assert.ok(body.every((m) => m.restaurantId === 'DOWNTOWN'));
});

test('manager can add a menu item to their restaurant but not another', async () => {
    reset();
    const token = await login('manager.downtown@playground.dev');
    const item = { name: 'Test Dish', category: 'Entrees', price: 9.5 };
    const ok = await call('POST', '/api/menu/items', { token, body: { ...item, restaurantId: 'DOWNTOWN' } });
    assert.equal(ok.status, 201);
    const denied = await call('POST', '/api/menu/items', { token, body: { ...item, restaurantId: 'UPTOWN' } });
    assert.equal(denied.status, 403);
});

test('menu item validation rejects a negative price', async () => {
    reset();
    const token = await login('owner@playground.dev');
    const { status } = await call('POST', '/api/menu/items', {
        token,
        body: { restaurantId: 'DOWNTOWN', name: 'Bad', category: 'Entrees', price: -1 }
    });
    assert.equal(status, 400);
});

test('order total is computed from menu prices, ignoring client prices', async () => {
    reset();
    const menu = (await call('GET', '/api/menu?location=DOWNTOWN')).body;
    const dish = menu[0];
    const { status, body } = await call('POST', '/api/orders', {
        body: { restaurantId: 'DOWNTOWN', customerName: 'Test', items: [{ menuItemId: dish.id, qty: 2, price: 0.01 }] }
    });
    assert.equal(status, 201);
    assert.equal(body.total, Math.round(dish.price * 2 * 100) / 100);
    assert.equal(body.status, 'pending');
});

test('order status follows allowed transitions only', async () => {
    reset();
    const token = await login('chef.downtown@playground.dev');
    const menu = (await call('GET', '/api/menu?location=DOWNTOWN')).body;
    const order = (await call('POST', '/api/orders', {
        body: { restaurantId: 'DOWNTOWN', customerName: 'Test', items: [{ menuItemId: menu[0].id, qty: 1 }] }
    })).body;
    const skip = await call('PUT', `/api/orders/${order.id}/status`, { token, body: { status: 'completed' } });
    assert.equal(skip.status, 400);
    const ok = await call('PUT', `/api/orders/${order.id}/status`, { token, body: { status: 'preparing' } });
    assert.equal(ok.status, 200);
});

test('orders require auth', async () => {
    const { status } = await call('GET', '/api/orders?location=DOWNTOWN');
    assert.equal(status, 401);
});

test('inventory is owner only', async () => {
    reset();
    const manager = await login('manager.downtown@playground.dev');
    const denied = await call('GET', '/api/inventory?location=DOWNTOWN', { token: manager });
    assert.equal(denied.status, 403);
    const owner = await login('owner@playground.dev');
    const ok = await call('GET', '/api/inventory?location=DOWNTOWN', { token: owner });
    assert.equal(ok.status, 200);
});

test('inventory usage cannot exceed stock on hand', async () => {
    reset();
    const token = await login('owner@playground.dev');
    const [item] = (await call('GET', '/api/inventory?location=DOWNTOWN', { token })).body;
    const tooMuch = await call('POST', '/api/inventory/usage', { token, body: { id: item.id, amount: item.quantity + 1 } });
    assert.equal(tooMuch.status, 400);
    const ok = await call('POST', '/api/inventory/usage', { token, body: { id: item.id, amount: 1 } });
    assert.equal(ok.body.quantity, item.quantity - 1);
});

test('reset endpoint is owner only', async () => {
    reset();
    const manager = await login('manager.downtown@playground.dev');
    assert.equal((await call('POST', '/api/dev/reset')).status, 401);
    assert.equal((await call('POST', '/api/dev/reset', { token: manager })).status, 403);
});

test('reset endpoint restores seed data', async () => {
    reset();
    const token = await login('owner@playground.dev');
    const [item] = (await call('GET', '/api/inventory?location=DOWNTOWN', { token })).body;
    await call('POST', '/api/inventory/usage', { token, body: { id: item.id, amount: 1 } });
    await call('POST', '/api/dev/reset', { token });
    const [after] = (await call('GET', '/api/inventory?location=DOWNTOWN', { token })).body;
    assert.equal(after.quantity, item.quantity);
});

const express = require('express');
const { getDb, save, newId } = require('../db/store');
const { requireRole } = require('../middleware/auth');

const router = express.Router();
const STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
// Allowed moves. Anything else returns 400.
const TRANSITIONS = {
    pending: ['preparing', 'cancelled'],
    preparing: ['ready', 'cancelled'],
    ready: ['completed'],
    completed: [],
    cancelled: []
};

// GET /api/orders?location=DOWNTOWN&status=pending  (owner, manager, chef)
router.get('/', requireRole('owner', 'manager', 'chef'), (req, res) => {
    const location = String(req.query.location || req.user.restaurantId || '').toUpperCase();
    if (!location) return res.status(400).json({ error: 'location is required' });
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) return res.status(400).json({ error: 'invalid status' });
    const list = getDb()
        .orders.filter((o) => o.restaurantId === location && (!status || o.status === status))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json(list);
});

// POST /api/orders  { restaurantId, customerName, items: [{ menuItemId, qty }] }
// Public, like a customer ordering from the tablet menu. Prices come from the
// menu, never from the request body.
router.post('/', (req, res) => {
    const { restaurantId, customerName, items } = req.body || {};
    const db = getDb();
    if (!db.restaurants.some((r) => r.id === restaurantId)) return res.status(400).json({ error: 'unknown restaurantId' });
    if (!customerName || !String(customerName).trim()) return res.status(400).json({ error: 'customerName is required' });
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'items must be a non-empty array' });

    const lines = [];
    for (const { menuItemId, qty } of items) {
        const menuItem = db.menu.find((m) => m.id === menuItemId && m.restaurantId === restaurantId);
        if (!menuItem) return res.status(400).json({ error: `unknown menu item ${menuItemId}` });
        if (!menuItem.available) return res.status(400).json({ error: `${menuItem.name} is not available` });
        if (!Number.isInteger(qty) || qty < 1) return res.status(400).json({ error: 'qty must be a whole number >= 1' });
        lines.push({ menuItemId, name: menuItem.name, price: menuItem.price, qty });
    }
    const total = Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100;
    const order = {
        id: newId('o'),
        restaurantId,
        customerName: String(customerName).trim(),
        items: lines,
        total,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    db.orders.push(order);
    save();
    res.status(201).json(order);
});

// PUT /api/orders/:id/status  { status }  (owner, manager, chef)
router.put('/:id/status', requireRole('owner', 'manager', 'chef'), (req, res) => {
    const order = getDb().orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (req.user.role !== 'owner' && order.restaurantId !== req.user.restaurantId) {
        return res.status(403).json({ error: 'Not your restaurant' });
    }
    const next = req.body?.status;
    if (!STATUSES.includes(next)) return res.status(400).json({ error: 'invalid status' });
    if (!TRANSITIONS[order.status].includes(next)) {
        return res.status(400).json({ error: `cannot move from ${order.status} to ${next}` });
    }
    order.status = next;
    save();
    res.json(order);
});

module.exports = router;

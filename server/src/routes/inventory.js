const express = require('express');
const { getDb, save, newId } = require('../db/store');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/inventory?location=DOWNTOWN  (owner only, like the real inventory screen)
router.get('/', requireRole('owner'), (req, res) => {
    const location = String(req.query.location || '').toUpperCase();
    if (!location) return res.status(400).json({ error: 'location is required' });
    res.json(getDb().inventory.filter((i) => i.restaurantId === location));
});

// POST /api/inventory  { restaurantId, name, unit, quantity, reorderLevel }
router.post('/', requireRole('owner'), (req, res) => {
    const { restaurantId, name, unit, quantity, reorderLevel = 0 } = req.body || {};
    const db = getDb();
    if (!db.restaurants.some((r) => r.id === restaurantId)) return res.status(400).json({ error: 'unknown restaurantId' });
    if (!name || !String(name).trim()) return res.status(400).json({ error: 'name is required' });
    if (!unit) return res.status(400).json({ error: 'unit is required' });
    if (typeof quantity !== 'number' || quantity < 0) return res.status(400).json({ error: 'quantity must be a number >= 0' });
    if (typeof reorderLevel !== 'number' || reorderLevel < 0) return res.status(400).json({ error: 'reorderLevel must be a number >= 0' });
    const item = { id: newId('i'), restaurantId, name: name.trim(), unit, quantity, reorderLevel };
    db.inventory.push(item);
    save();
    res.status(201).json(item);
});

// POST /api/inventory/usage  { id, amount }  subtracts stock. Amount may not exceed what is on hand.
router.post('/usage', requireRole('owner'), (req, res) => {
    const { id, amount } = req.body || {};
    const item = getDb().inventory.find((i) => i.id === id);
    if (!item) return res.status(404).json({ error: 'Inventory item not found' });
    if (typeof amount !== 'number' || !(amount > 0)) return res.status(400).json({ error: 'amount must be a number > 0' });
    if (amount > item.quantity) return res.status(400).json({ error: `only ${item.quantity} ${item.unit} on hand` });
    item.quantity = Math.round((item.quantity - amount) * 1000) / 1000;
    save();
    res.json(item);
});

// DELETE /api/inventory/:id
router.delete('/:id', requireRole('owner'), (req, res) => {
    const db = getDb();
    const idx = db.inventory.findIndex((i) => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Inventory item not found' });
    db.inventory.splice(idx, 1);
    save();
    res.status(204).end();
});

module.exports = router;

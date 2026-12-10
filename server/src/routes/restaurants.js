const express = require('express');
const { getDb, save } = require('../db/store');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/restaurants  owners see all, others see only their own
router.get('/', requireAuth, (req, res) => {
    const { restaurants } = getDb();
    res.json(req.user.role === 'owner' ? restaurants : restaurants.filter((r) => r.id === req.user.restaurantId));
});

// POST /api/restaurants  (owner) { id, name, city, address }
router.post('/', requireRole('owner'), (req, res) => {
    const { id, name, city = '', address = '' } = req.body || {};
    if (!/^[A-Z0-9_-]{2,20}$/.test(id || '')) {
        return res.status(400).json({ error: 'id must be 2-20 characters: A-Z, 0-9, _ or -' });
    }
    if (!name || !String(name).trim()) return res.status(400).json({ error: 'name is required' });
    const db = getDb();
    if (db.restaurants.some((r) => r.id === id)) return res.status(409).json({ error: 'id already exists' });
    const restaurant = { id, name: String(name).trim(), city, address };
    db.restaurants.push(restaurant);
    save();
    res.status(201).json(restaurant);
});

module.exports = router;

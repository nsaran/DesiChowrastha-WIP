const express = require('express');
const { getDb, save, newId } = require('../db/store');
const { requireRole } = require('../middleware/auth');

const router = express.Router();
const TYPES = ['veg', 'nonveg', 'egg'];

function validate(body, { partial = false } = {}) {
    const errors = [];
    const has = (k) => body[k] !== undefined;
    if (!partial || has('name')) {
        if (!body.name || !String(body.name).trim()) errors.push('name is required');
    }
    if (!partial || has('price')) {
        if (typeof body.price !== 'number' || !(body.price >= 0)) errors.push('price must be a number >= 0');
    }
    if (!partial || has('category')) {
        if (!body.category || !String(body.category).trim()) errors.push('category is required');
    }
    if (has('type') && !TYPES.includes(body.type)) errors.push(`type must be one of ${TYPES.join(', ')}`);
    return errors;
}

// GET /api/menu?location=DOWNTOWN   public (the TV menu and tablet menu need it)
router.get('/', (req, res) => {
    const location = String(req.query.location || '').toUpperCase();
    if (!location) return res.status(400).json({ error: 'location is required' });
    res.json(getDb().menu.filter((m) => m.restaurantId === location));
});

// POST /api/menu/items  (owner, manager)
router.post('/items', requireRole('owner', 'manager'), (req, res) => {
    const errors = validate(req.body || {});
    if (errors.length) return res.status(400).json({ errors });
    const db = getDb();
    if (!db.restaurants.some((r) => r.id === req.body.restaurantId)) {
        return res.status(400).json({ error: 'unknown restaurantId' });
    }
    const { restaurantId, name, category, price, type = 'veg', spicy = false, description = '', available = true } = req.body;
    const item = { id: newId('m'), restaurantId, name: name.trim(), category: category.trim(), price, type, spicy, description, available };
    db.menu.push(item);
    save();
    res.status(201).json(item);
});

// PUT /api/menu/items/:id  (owner, manager)  partial update
router.put('/items/:id', requireRole('owner', 'manager'), (req, res) => {
    const item = getDb().menu.find((m) => m.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    if (req.user.role !== 'owner' && item.restaurantId !== req.user.restaurantId) {
        return res.status(403).json({ error: 'Not your restaurant' });
    }
    const errors = validate(req.body || {}, { partial: true });
    if (errors.length) return res.status(400).json({ errors });
    ['name', 'category', 'price', 'type', 'spicy', 'description', 'available'].forEach((k) => {
        if (req.body[k] !== undefined) item[k] = req.body[k];
    });
    save();
    res.json(item);
});

// DELETE /api/menu/items/:id  (owner, manager)
router.delete('/items/:id', requireRole('owner', 'manager'), (req, res) => {
    const db = getDb();
    const idx = db.menu.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Menu item not found' });
    if (req.user.role !== 'owner' && db.menu[idx].restaurantId !== req.user.restaurantId) {
        return res.status(403).json({ error: 'Not your restaurant' });
    }
    db.menu.splice(idx, 1);
    save();
    res.status(204).end();
});

// POST /api/menu/ask  STUB. The real app calls OpenAI here.
router.post('/ask', (req, res) => {
    res.json({ answer: `[stub] The AI assistant is turned off in the playground. You asked: "${req.body?.question || ''}"` });
});

// POST /api/menu/generate-details  STUB. The real app calls OpenAI here.
router.post('/generate-details', (req, res) => {
    res.json({ description: `[stub] A tasty ${req.body?.name || 'dish'}, generated text goes here.` });
});

module.exports = router;

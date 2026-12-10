const express = require('express');
const { getDb } = require('../db/store');
const { requireAuth, tokenFor, publicUser } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login  { email, password } -> { token, user }
router.post('/login', (req, res) => {
    const { email, password } = req.body || {};
    const user = getDb().users.find((u) => u.email === String(email || '').toLowerCase());
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
});

// GET /api/auth/me -> current user (stands in for reading Firebase token claims)
router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

module.exports = router;

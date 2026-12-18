const express = require('express');
const cors = require('cors');
const { reset } = require('./db/store');
const { requireRole } = require('./middleware/auth');

const app = express();

app.use(cors({ origin: ['http://localhost:3000'], credentials: true }));
app.use(express.json());

// Same as the real app: API responses are never cached.
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/supplier-invoices', require('./routes/supplierInvoices'));

// STUB. The real app emails the owner. Here the message is only logged.
app.post('/api/feedback', (req, res) => {
    console.log('[stub] feedback received:', req.body);
    res.json({ success: true, stub: true });
});

// Playground only: restore the seed data. Not part of the real app.
app.post('/api/dev/reset', requireRole('owner'), (req, res) => {
    reset();
    res.json({ success: true, message: 'Data reset to seed' });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Last-resort error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' });
});

module.exports = app;

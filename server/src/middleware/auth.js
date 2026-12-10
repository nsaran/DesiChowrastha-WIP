/**
 * Mock authentication.
 *
 * The real app verifies Firebase ID tokens and reads `role` and `restaurantId`
 * from the token claims. Here a token is just "mock-<uid>", and the same two
 * values come from the users list. Handlers use req.user the same way in both.
 *
 * NEVER use this approach in production code.
 */
const { getDb } = require('../db/store');

function tokenFor(user) {
    return `mock-${user.uid}`;
}

function publicUser(user) {
    return { uid: user.uid, email: user.email, name: user.name, role: user.role, restaurantId: user.restaurantId };
}

function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    const uid = token && token.startsWith('mock-') ? token.slice(5) : null;
    const user = uid && getDb().users.find((u) => u.uid === uid);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = publicUser(user);
    next();
}

/** Allows the listed roles. Non-owners may only touch their assigned restaurant. */
function requireRole(...roles) {
    return [
        requireAuth,
        (req, res, next) => {
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({ error: 'Insufficient permissions' });
            }
            const location = req.query.location || req.body?.restaurantId;
            if (req.user.role !== 'owner' && location && location !== req.user.restaurantId) {
                return res.status(403).json({ error: 'Not your restaurant' });
            }
            next();
        }
    ];
}

module.exports = { requireAuth, requireRole, tokenFor, publicUser };

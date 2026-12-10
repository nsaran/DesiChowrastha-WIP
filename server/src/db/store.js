/**
 * Tiny JSON-file database.
 *
 * The whole data set lives in memory and is written to server/data/db.json
 * after every change. Delete that file, or run `npm run reset`, to start over.
 * Set DB_FILE to use a different file (the tests do this).
 */
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { buildSeed } = require('./seed');

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '..', '..', 'data', 'db.json');

let db = null;

function save() {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getDb() {
    if (db) return db;
    if (fs.existsSync(DB_FILE)) {
        try {
            db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
            return db;
        } catch (err) {
            console.warn('db.json is unreadable, re-seeding:', err.message);
        }
    }
    db = buildSeed();
    save();
    return db;
}

function reset() {
    db = buildSeed();
    save();
    return db;
}

function newId(prefix) {
    return `${prefix}_${randomUUID().slice(0, 8)}`;
}

module.exports = { getDb, save, reset, newId, DB_FILE };

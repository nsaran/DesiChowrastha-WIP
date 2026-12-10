const { reset, DB_FILE } = require('../src/db/store');

reset();
console.log(`Playground data reset to seed: ${DB_FILE}`);

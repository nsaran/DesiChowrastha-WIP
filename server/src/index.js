const app = require('./app');
const { getDb, DB_FILE } = require('./db/store');

const PORT = process.env.PORT || 3010;

getDb(); // load or create the data file at startup
app.listen(PORT, () => {
    console.log(`Playground API running at http://localhost:${PORT}`);
    console.log(`Data file: ${DB_FILE}`);
});

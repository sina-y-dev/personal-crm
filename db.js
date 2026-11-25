const Database = require('better-sqlite3');

const db = new Database('crm.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL
    )
`);

const columns = db.prepare('PRAGMA table_info(contacts)').all();

if (!columns.some(column => column.name === 'notes')) {
    db.exec('ALTER TABLE contacts ADD COLUMN notes TEXT');
}

if (!columns.some(column => column.name === 'follow_up_date')) {
    db.exec('ALTER TABLE contacts ADD COLUMN follow_up_date TEXT');
}

module.exports = db;
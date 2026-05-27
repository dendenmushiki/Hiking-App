const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '..', 'hiking.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open DB:', err.message);
    process.exit(1);
  }
});

const queries = [
  { label: 'species_count', sql: 'SELECT COUNT(*) as cnt FROM species' },
  { label: 'mountain_species_count', sql: 'SELECT COUNT(*) as cnt FROM mountain_species' },
  { label: 'mountain_biodiversity_count', sql: 'SELECT COUNT(*) as cnt FROM mountain_biodiversity' },
  { label: 'mountain_1_species', sql: "SELECT s.id, s.common_name, ms.is_endemic FROM species s JOIN mountain_species ms ON s.id = ms.species_id WHERE ms.mountain_id = '1' LIMIT 10" },
  { label: 'mountain_1_info', sql: "SELECT * FROM mountain_biodiversity WHERE id = '1'" },
];

let pending = queries.length;

console.log('Checking DB at', dbPath);

queries.forEach(q => {
  if (q.label.endsWith('_species')) {
    db.all(q.sql, [], (err, rows) => {
      if (err) {
        console.error(q.label, 'ERROR:', err.message);
      } else {
        console.log(`\n== ${q.label} ==`);
        console.table(rows);
      }
      if (--pending === 0) finish();
    });
  } else {
    db.get(q.sql, [], (err, row) => {
      if (err) {
        console.error(q.label, 'ERROR:', err.message);
      } else {
        console.log(`\n== ${q.label} ==`);
        console.log(row);
      }
      if (--pending === 0) finish();
    });
  }
});

function finish() {
  db.close();
  process.exit(0);
}

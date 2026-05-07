const fs = require('fs');
const path = require('path');
const db = require('./db');

async function run() {
  // schema.sql is located at repository root under /db/schema.sql
  const file = path.resolve(__dirname, '..', '..', 'db', 'schema.sql');
  let sql;
  try {
    sql = fs.readFileSync(file, 'utf8');
  } catch (err) {
    console.error('Could not read schema.sql:', err.message);
    process.exit(1);
  }
  try {
    await db.pool.query(sql);
    console.log('Schema applied');
    process.exit(0);
  } catch (err) {
    console.error('Failed to apply schema:');
    console.error(err);
    process.exit(1);
  }
}

run();

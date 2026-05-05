require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function migrate() {
  try {
    // Drop constraint
    await pool.query(`ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;`);
    // Update existing rows
    await pool.query(`UPDATE appointments SET status = 'Pending' WHERE status = 'pending';`);
    await pool.query(`UPDATE appointments SET status = 'Confirmed' WHERE status = 'approved';`);
    await pool.query(`UPDATE appointments SET status = 'Cancelled' WHERE status = 'rejected';`);
    // Add new constraint
    await pool.query(`ALTER TABLE appointments ADD CONSTRAINT appointments_status_check CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled'));`);
    
    // Change DEFAULT constraint
    await pool.query(`ALTER TABLE appointments ALTER COLUMN status SET DEFAULT 'Pending';`);
    console.log("Migration successful");
  } catch (err) {
    console.error(err);
  } finally {
    pool.end();
  }
}
migrate();

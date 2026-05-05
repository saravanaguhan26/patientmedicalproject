const { Pool } = require('pg');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const poolConfig = process.env.DATABASE_URL ? {
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
} : {
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
};

const pool = new Pool(poolConfig);

pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Helper to initialize tables
const initDB = async () => {
  try {
    const client = await pool.connect();
    
    // Check if the DB schema needs to be seeded
    const res = await client.query(`
        SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'users'
        );
    `);
    
    if (!res.rows[0].exists) {
        console.log('Database tables not found. Initializing schema...');
        const sqlPath = path.join(__dirname, '../sql/setup.sql');
        const sqlScript = fs.readFileSync(sqlPath, 'utf8');
        await client.query(sqlScript);
        console.log('Database schema created and seeded successfully.');
    } else {
        console.log('Database connected successfully. Active tables found.');
    }
    client.release();
  } catch (error) {
    if (error.code === '3D000') {
      console.warn(`Database "${process.env.DB_NAME}" does not exist. Please create it manually before running the server.`);
    } else {
      console.error('Database connection error:', error.message);
    }
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDB
};

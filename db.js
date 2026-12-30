const { Pool } = require('pg');
require('dotenv').config();

const ssl = process.env.DB_SSL === 'true' ? true : undefined;
const connectionString = process.env.DATABASE_URL;

let poolConfig;

if (connectionString) {
  poolConfig = { connectionString, ssl };
} else {
  const requiredVariables = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  const missingVariables = requiredVariables.filter(
    (name) => !process.env[name]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Konfigurasi database belum lengkap. Isi DATABASE_URL atau variabel: ${missingVariables.join(', ')}.`
    );
  }

  poolConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME,
    ssl,
  };
}

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Koneksi database PostgreSQL terputus:', err.message);
});

module.exports = pool;
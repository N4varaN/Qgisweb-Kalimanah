const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

const isHosted =
  process.env.VERCEL === '1' ||
  Boolean(
    process.env.RENDER ||
      process.env.RAILWAY_ENVIRONMENT ||
      process.env.FLY_APP_NAME ||
      process.env.DYNO ||
      process.env.K_SERVICE ||
      process.env.WEBSITE_INSTANCE_ID ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
const isProduction = process.env.NODE_ENV === 'production' || isHosted;

function isLoopback(host) {
  const normalizedHost = String(host).toLowerCase().replace(/^\[|\]$/g, '');
  return (
    normalizedHost === 'localhost' ||
    normalizedHost === '::1' ||
    /^127(?:\.\d{1,3}){3}$/.test(normalizedHost)
  );
}

let databaseHost = process.env.DB_HOST;

if (connectionString) {
  let parsedConnectionString;
  try {
    parsedConnectionString = new URL(connectionString);
  } catch {
    throw new Error('DATABASE_URL bukan URL PostgreSQL yang valid.');
  }

  if (!['postgres:', 'postgresql:'].includes(parsedConnectionString.protocol)) {
    throw new Error('DATABASE_URL harus menggunakan protokol PostgreSQL.');
  }

  databaseHost = parsedConnectionString.hostname;
}

const isLocal = isLoopback(databaseHost);

if (isProduction && isLocal) {
  throw new Error(
    'Database production mengarah ke localhost. Atur DATABASE_URL atau DB_HOST ke alamat PostgreSQL eksternal pada Environment Variables platform hosting, lalu deploy ulang.'
  );
}

const ssl =
  process.env.DB_SSL === 'false'
    ? false
    : connectionString && !isLocal
      ? { rejectUnauthorized: false }
      : process.env.DB_SSL === 'true'
        ? { rejectUnauthorized: false }
        : undefined;

let poolConfig;

if (connectionString) {
  poolConfig = {
    connectionString,
    ssl,
    max: 1,
  };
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
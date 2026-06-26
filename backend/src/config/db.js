const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'SnapTheScrap',
  port: parseInt(process.env.DB_PORT, 10) || 1433,
  options: {
    encrypt: false, // Set to true if connecting to Azure
    trustServerCertificate: true // Trust local self-signed certificate
  }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL Database successfully.');
    return pool;
  })
  .catch(err => {
    console.error('Database Connection Failed! Continuing in offline/fallback mode. ', err);
  });

module.exports = {
  sql,
  poolPromise
};

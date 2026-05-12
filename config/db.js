const mysql = require('mysql2/promise');
require('dotenv').config();

// ── XAMPP MySQL defaults: host=localhost, port=3306, user=root, password=''
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',        // XAMPP default: no password
  database: process.env.DB_NAME     || 'a1tour',  // Your XAMPP database
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection on startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected — Database: a1tour (XAMPP)');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
    console.error('👉 Make sure XAMPP MySQL is running on port 3306');
    console.error('👉 Check your DB_PASSWORD in the .env file');
  });

module.exports = pool;

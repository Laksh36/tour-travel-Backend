// ─── Run this script to create the admin user ─────────────────────────────
// Usage: node create-admin.js
// Run from the backend folder

require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function createAdmin() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'a1tour',
  });

  console.log('✅ Connected to a1tour database');

  // Create tables if they don't exist
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('superadmin', 'editor') DEFAULT 'editor',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Admins table ready');

  // Remove old admin and insert fresh
  await conn.execute('DELETE FROM admins WHERE email = ?', ['admin@a1tour.com']);

  const password = 'Admin@123';
  const hash = bcrypt.hashSync(password, 10);

  await conn.execute(
    'INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['Super Admin', 'admin@a1tour.com', hash, 'superadmin']
  );

  console.log('✅ Admin created successfully!');
  console.log('   Email:    admin@a1tour.com');
  console.log('   Password: Admin@123');

  // Verify it works
  const [rows] = await conn.execute('SELECT * FROM admins WHERE email = ?', ['admin@a1tour.com']);
  const isMatch = bcrypt.compareSync(password, rows[0].password);
  console.log('✅ Password verified:', isMatch);

  await conn.end();
  console.log('\n🚀 Now login at: http://localhost:3000/admin/login');
}

createAdmin().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});

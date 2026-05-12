require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function createAdmin() {
  const conn = await mysql.createConnection({
    host:     'localhost',
    port:     3306,
    user:     'root',
    password: '',
    database: 'a1tour',
  });

  // ── Aapki details ──────────────────────────────────────
  const name     = 'Lakhan Rathore';
  const email    = 'lakhanrathore36@gmail.com';
  const password = 'Laksh@8173';
  const role     = 'superadmin';
  // ───────────────────────────────────────────────────────

  const hash = bcrypt.hashSync(password, 10);

  // Pehle delete karo agar exist karta hai
  await conn.execute('DELETE FROM admins WHERE email = ?', [email]);

  // Naya admin insert karo
  await conn.execute(
    'INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hash, role]
  );

  // Verify karo
  const [rows] = await conn.execute('SELECT * FROM admins WHERE email = ?', [email]);
  const verified = bcrypt.compareSync(password, rows[0].password);

  console.log('\n✅ Admin created successfully!');
  console.log('   Name     :', name);
  console.log('   Email    :', email);
  console.log('   Password :', password);
  console.log('   Role     :', role);
  console.log('   Verified :', verified);
  console.log('\n🚀 Login at: http://localhost:3000/admin/login\n');

  await conn.end();
}

createAdmin().catch(err => {
  console.error('❌ Error:', err.message);
});

// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
// Admins are created here only; the public API can never grant the role.
const bcrypt = require('bcryptjs');
const { config } = require('../config');
const { createDatabase } = require('../db');

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name = 'Admin' } = process.env;
if (!email || !password || password.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8 characters or more).');
  process.exit(1);
}

createDatabase(config.databaseFile)
  .prepare(`
    INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')
    ON CONFLICT(email) DO UPDATE SET role = 'admin', password_hash = excluded.password_hash
  `)
  .run(name, email.toLowerCase(), bcrypt.hashSync(password, 10));
console.log(`Admin ready: ${email}`);

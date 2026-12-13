const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { HttpError } = require('../errors');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createAuthService({ db, jwtSecret }) {
  const issueSession = ({ id, name, email, role }) => ({
    token: jwt.sign({ sub: String(id), role }, jwtSecret, { expiresIn: '1d' }),
    user: { id, name, email, role },
  });

  return {
    register({ name, email, password } = {}) {
      if (typeof name !== 'string' || !name.trim()) throw new HttpError(400, 'Name is required');
      if (typeof email !== 'string' || !EMAIL_PATTERN.test(email)) {
        throw new HttpError(400, 'A valid email is required');
      }
      // bcrypt silently ignores everything after 72 bytes, so longer input is refused.
      if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new HttpError(400, 'Password must be 8 to 72 characters');
      }
      if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
        throw new HttpError(409, 'Email is already registered');
      }
      const user = { name: name.trim(), email: email.toLowerCase(), role: 'user' };
      const { lastInsertRowid } = db
        .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
        .run(user.name, user.email, bcrypt.hashSync(password, 10), user.role);
      return issueSession({ id: lastInsertRowid, ...user });
    },

    login({ email, password } = {}) {
      const user = typeof email === 'string' && db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user || typeof password !== 'string' || !bcrypt.compareSync(password, user.password_hash)) {
        throw new HttpError(401, 'Invalid email or password');
      }
      return issueSession(user);
    },
  };
}

module.exports = { createAuthService };

const jwt = require('jsonwebtoken');
const { HttpError } = require('../errors');

/** Requires a valid Bearer token and exposes the caller as req.user. */
const authenticate = (jwtSecret) => (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  try {
    if (scheme !== 'Bearer') throw new Error('missing token');
    const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    throw new HttpError(401, 'Authentication required');
  }
  next();
};

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Admin access required');
  next();
}

module.exports = { authenticate, requireAdmin };

const { HttpError } = require('../errors');
const { isCalendarDay } = require('../validation');

const escapeLike = (text) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;

function day(value, field) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !isCalendarDay(value)) {
    throw new HttpError(400, `${field} must be a date as YYYY-MM-DD`);
  }
  return value;
}

function price(value, field) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) throw new HttpError(400, `${field} must be 0 or more`);
  return Math.round(amount * 100);
}

// Adding a filter means adding one entry here; the query builder stays unchanged.
const FILTERS = {
  name: (v) => ["name LIKE ? ESCAPE '\\'", escapeLike(v)],
  venue: (v) => ["venue LIKE ? ESCAPE '\\'", escapeLike(v)],
  category: (v) => ['category = ?', v.toLowerCase()],
  from: (v) => ['starts_at >= ?', `${day(v, 'from')}T00:00:00.000Z`],
  to: (v) => ['starts_at <= ?', `${day(v, 'to')}T23:59:59.999Z`], // whole day, UTC
  minPrice: (v) => ['price_minor >= ?', price(v, 'minPrice')],
  maxPrice: (v) => ['price_minor <= ?', price(v, 'maxPrice')],
};

/** Turns query-string parameters into SQL clauses with bound values. */
function buildFilters(query) {
  const clauses = [];
  const values = [];
  for (const [key, toClause] of Object.entries(FILTERS)) {
    const raw = query[key];
    if (raw === undefined || raw === '') continue;
    if (typeof raw !== 'string') throw new HttpError(400, `${key} may only be given once`);
    const [clause, value] = toClause(raw);
    clauses.push(clause);
    values.push(value);
  }
  if (query.from && query.to && query.from > query.to) throw new HttpError(400, 'from must not be after to');
  if (query.minPrice && query.maxPrice && Number(query.minPrice) > Number(query.maxPrice)) {
    throw new HttpError(400, 'minPrice must not exceed maxPrice');
  }
  return { clauses, values };
}

module.exports = { buildFilters };

const { HttpError } = require('./errors');

const ISO_WITH_ZONE = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

/** True for a real calendar day written as YYYY-MM-DD (rejects 30 February). */
function isCalendarDay(day) {
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
}

function requireText(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${field} is required`);
  return value.trim();
}

function requireInteger(value, field, min) {
  if (!Number.isSafeInteger(value) || value < min) {
    throw new HttpError(400, `${field} must be a whole number of at least ${min}`);
  }
  return value;
}

function requirePrice(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e9) {
    throw new HttpError(400, 'price must be a number of 0 or more');
  }
  return Math.round(value * 100);
}

function requireDateTime(value) {
  const match = typeof value === 'string' && value.match(ISO_WITH_ZONE);
  if (!match || !isCalendarDay(match[1]) || Number.isNaN(Date.parse(value))) {
    throw new HttpError(400, 'startsAt must be an ISO 8601 date-time with a timezone');
  }
  return new Date(value).toISOString();
}

module.exports = { isCalendarDay, requireText, requireInteger, requirePrice, requireDateTime };

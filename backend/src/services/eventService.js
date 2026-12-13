const { HttpError } = require('../errors');
const v = require('../validation');
const { buildFilters } = require('./searchFilters');

const toEvent = (row) => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: row.price_minor / 100,
  seatsAvailable: row.seats_available,
});

/** Validates a request body and maps it to database columns. */
const toColumns = (body = {}) => ({
  code: v.requireText(body.code, 'code'),
  name: v.requireText(body.name, 'name'),
  venue: v.requireText(body.venue, 'venue'),
  category: v.requireText(body.category, 'category').toLowerCase(),
  starts_at: v.requireDateTime(body.startsAt),
  price_minor: v.requirePrice(body.price),
  seats_available: v.requireInteger(body.seatsAvailable, 'seatsAvailable', 0),
});

function createEventService({ db, now }) {
  const findRow = (id) => {
    const row = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    if (!row) throw new HttpError(404, 'Event not found');
    return row;
  };

  // The UNIQUE constraint is the single source of truth for event codes.
  const rejectDuplicateCode = (write) => {
    try {
      return write();
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new HttpError(409, 'Event code already exists');
      throw err;
    }
  };

  return {
    create(body) {
      const { lastInsertRowid } = rejectDuplicateCode(() => db.prepare(`
        INSERT INTO events (code, name, venue, category, starts_at, price_minor, seats_available)
        VALUES (@code, @name, @venue, @category, @starts_at, @price_minor, @seats_available)
      `).run(toColumns(body)));
      return toEvent(findRow(lastInsertRowid));
    },

    listUpcoming() {
      return this.search({});
    },

    search(query) {
      const { clauses, values } = buildFilters(query);
      const where = ['starts_at > ?', ...clauses].join(' AND ');
      return db.prepare(`SELECT * FROM events WHERE ${where} ORDER BY starts_at, id`)
        .all(now().toISOString(), ...values)
        .map(toEvent);
    },

    update(id, body = {}) {
      const current = findRow(id);
      const columns = toColumns({ ...body, seatsAvailable: body.seatsAvailable ?? current.seats_available });
      rejectDuplicateCode(() => db.prepare(`
        UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
          starts_at = @starts_at, price_minor = @price_minor, seats_available = @seats_available
        WHERE id = @id
      `).run({ ...columns, id: current.id }));
      return toEvent(findRow(current.id));
    },

    remove(id) {
      const event = findRow(id);
      // Booking records are history, so their event must not disappear.
      if (db.prepare('SELECT 1 FROM bookings WHERE event_id = ?').get(event.id)) {
        throw new HttpError(409, 'Event has bookings and cannot be deleted');
      }
      db.prepare('DELETE FROM events WHERE id = ?').run(event.id);
    },

    addSeats(id, body = {}) {
      const event = findRow(id);
      const seats = v.requireInteger(body.seats, 'seats', 1);
      v.requireInteger(event.seats_available + seats, 'total seats', 0);
      db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(seats, event.id);
      return toEvent(findRow(event.id));
    },
  };
}

module.exports = { createEventService };

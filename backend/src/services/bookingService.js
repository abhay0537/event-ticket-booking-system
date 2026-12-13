const { HttpError } = require('../errors');
const { requireInteger } = require('../validation');

const SELECT_BOOKINGS = `
  SELECT b.*, e.code, e.name, e.venue, e.starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

function createBookingService({ db, now }) {
  const hasStarted = (startsAt) => startsAt <= now().toISOString();

  const toBooking = (row) => ({
    id: row.id,
    eventId: row.event_id,
    tickets: row.tickets,
    totalPrice: row.total_minor / 100,
    bookedAt: row.booked_at,
    status: row.status,
    canCancel: row.status === 'confirmed' && !hasStarted(row.starts_at),
    event: { code: row.code, name: row.name, venue: row.venue, startsAt: row.starts_at },
  });

  const findBooking = (id) => {
    const row = db.prepare(`${SELECT_BOOKINGS} WHERE b.id = ?`).get(id);
    if (!row) throw new HttpError(404, 'Booking not found');
    return row;
  };

  // Each transaction either applies every change or none of them.
  const book = db.transaction((userId, eventId, tickets) => {
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
    if (!event) throw new HttpError(404, 'Event not found');
    requireInteger(tickets, 'tickets', 1);
    if (hasStarted(event.starts_at)) throw new HttpError(409, 'Event has already started');
    if (tickets > event.seats_available) throw new HttpError(409, 'Not enough seats available');

    db.prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ?').run(tickets, event.id);
    return db.prepare(`
      INSERT INTO bookings (user_id, event_id, tickets, total_minor, booked_at) VALUES (?, ?, ?, ?, ?)
    `).run(userId, event.id, tickets, event.price_minor * tickets, now().toISOString()).lastInsertRowid;
  });

  const cancel = db.transaction((userId, bookingId) => {
    const booking = findBooking(bookingId);
    if (booking.user_id !== userId) throw new HttpError(403, 'You can only cancel your own bookings');
    if (booking.status === 'cancelled') throw new HttpError(409, 'Booking is already cancelled');
    if (hasStarted(booking.starts_at)) throw new HttpError(409, 'Event has already started');

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
    db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?')
      .run(booking.tickets, booking.event_id);
  });

  return {
    book(userId, eventId, body = {}) {
      return toBooking(findBooking(book.immediate(userId, eventId, body.tickets)));
    },
    cancel(userId, bookingId) {
      cancel.immediate(userId, bookingId);
      return toBooking(findBooking(bookingId));
    },
    listForUser(userId) {
      return db.prepare(`${SELECT_BOOKINGS} WHERE b.user_id = ? ORDER BY b.id DESC`)
        .all(userId)
        .map(toBooking);
    },
  };
}

module.exports = { createBookingService };

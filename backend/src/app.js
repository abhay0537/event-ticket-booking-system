const express = require('express');
const cors = require('cors');
const { createAuthService } = require('./services/authService');
const { authRoutes } = require('./routes/auth');
const { createEventService } = require('./services/eventService');
const { createBookingService } = require('./services/bookingService');
const { bookingRoutes } = require('./routes/bookings');
const { eventRoutes } = require('./routes/events');
const { authenticate } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');

/** Composition root: dependencies are injected so tests can control the database and clock. */
function createApp({ db, jwtSecret, now = () => new Date() }) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(createAuthService({ db, jwtSecret })));
  const auth = authenticate(jwtSecret);
  const bookings = createBookingService({ db, now });
  app.use('/api/events', auth, eventRoutes(createEventService({ db, now }), bookings));
  app.use('/api/bookings', auth, bookingRoutes(bookings));
  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };

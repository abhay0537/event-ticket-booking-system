const { Router } = require('express');

function bookingRoutes(bookings) {
  const router = Router();
  router.get('/me', (req, res) => res.json(bookings.listForUser(req.user.id)));
  router.post('/:id/cancel', (req, res) => res.json(bookings.cancel(req.user.id, req.params.id)));
  return router;
}

module.exports = { bookingRoutes };

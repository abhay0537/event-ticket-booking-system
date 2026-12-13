const { Router } = require('express');
const { requireAdmin } = require('../middleware/auth');

function eventRoutes(events) {
  const router = Router();
  router.get('/', (req, res) => res.json(events.listUpcoming()));
  router.get('/search', (req, res) => res.json(events.search(req.query)));
  router.post('/', requireAdmin, (req, res) => res.status(201).json(events.create(req.body)));
  router.put('/:id', requireAdmin, (req, res) => res.json(events.update(req.params.id, req.body)));
  router.delete('/:id', requireAdmin, (req, res) => {
    events.remove(req.params.id);
    res.status(204).end();
  });
  return router;
}

module.exports = { eventRoutes };

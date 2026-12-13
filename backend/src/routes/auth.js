const { Router } = require('express');

function authRoutes(authService) {
  const router = Router();
  router.post('/register', (req, res) => res.status(201).json(authService.register(req.body)));
  router.post('/login', (req, res) => res.json(authService.login(req.body)));
  return router;
}

module.exports = { authRoutes };

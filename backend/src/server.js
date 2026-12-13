const { config } = require('./config');
const { createApp } = require('./app');
const { createDatabase } = require('./db');

if (!config.jwtSecret) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env first.');
  process.exit(1);
}

const app = createApp({ db: createDatabase(config.databaseFile), jwtSecret: config.jwtSecret });
app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));

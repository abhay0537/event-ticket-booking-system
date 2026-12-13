require('dotenv').config({ quiet: true });

const config = {
  port: Number(process.env.PORT) || 3000,
  databaseFile: process.env.DATABASE_FILE || 'data.db',
  jwtSecret: process.env.JWT_SECRET,
};

module.exports = { config };

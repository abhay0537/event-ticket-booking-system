# Backend test report

```

> event-ticket-booking-backend@1.0.0 test:coverage
> jest --runInBand --coverage --verbose

PASS tests/bookings.test.js
  booking tickets
    ✓ stores the booking and reduces the seats (199 ms)
    ✓ allows booking every remaining seat (149 ms)
    ✓ rejects a ticket count of 0 (149 ms)
    ✓ rejects a ticket count of -1 (152 ms)
    ✓ rejects a ticket count of 1.5 (152 ms)
    ✓ rejects a ticket count of "2" (142 ms)
    ✓ rejects a ticket count of null (144 ms)
    ✓ rejects a ticket count of undefined (143 ms)
    ✓ rejects more tickets than are available (156 ms)
    ✓ rejects an event that has started (147 ms)
    ✓ returns 404 for an unknown event (145 ms)
    ✓ keeps the price paid when the event price changes later (151 ms)
  adding seats
    ✓ lets an admin add seats (155 ms)
    ✓ forbids normal users (156 ms)
    ✓ rejects 0 seats (153 ms)
    ✓ rejects -5 seats (150 ms)
    ✓ rejects 2.5 seats (150 ms)
    ✓ rejects "10" seats (159 ms)
  my bookings and cancellation
    ✓ lists only the caller's bookings with event details (159 ms)
    ✓ cancels a booking and returns the seats (160 ms)
    ✓ cannot cancel twice (160 ms)
    ✓ forbids another user (159 ms)
    ✓ forbids an admin (155 ms)
    ✓ cannot cancel once the event has started (154 ms)
    ✓ returns 404 for an unknown booking (148 ms)
    ✓ refuses to delete an event that has booking records (155 ms)

PASS tests/events.test.js
  event management
    ✓ requires a valid token (101 ms)
    ✓ lets an admin create an event (79 ms)
    ✓ forbids normal users from creating, updating and deleting (141 ms)
    ✓ rejects blank code (102 ms)
    ✓ rejects blank name (77 ms)
    ✓ rejects missing venue (82 ms)
    ✓ rejects blank category (76 ms)
    ✓ rejects date without timezone (79 ms)
    ✓ rejects impossible date (87 ms)
    ✓ rejects negative price (76 ms)
    ✓ rejects price as text (81 ms)
    ✓ rejects fractional seats (80 ms)
    ✓ rejects negative seats (77 ms)
    ✓ rejects a duplicate event code on create (82 ms)
    ✓ rejects changing a code to one already in use (83 ms)
    ✓ updates an event, keeping seats when they are omitted (78 ms)
    ✓ deletes an event (86 ms)
    ✓ returns 404 for an unknown event (78 ms)
    ✓ lists only upcoming events, soonest first (86 ms)

PASS tests/auth.test.js
  POST /api/auth/register
    ✓ creates a user and returns a token without the password (86 ms)
    ✓ never lets the client choose the admin role (71 ms)
    ✓ rejects a duplicate email, ignoring case (74 ms)
    ✓ rejects missing name (11 ms)
    ✓ rejects bad email (5 ms)
    ✓ rejects short password (4 ms)
    ✓ rejects password over 72 bytes (3 ms)
    ✓ rejects malformed JSON with 400 (3 ms)
  POST /api/auth/login
    ✓ returns a token for valid credentials (135 ms)
    ✓ rejects wrong password with 401 (136 ms)
    ✓ rejects unknown email with 401 (74 ms)
    ✓ rejects empty body with 401 (74 ms)

PASS tests/search.test.js
  GET /api/events/search
    ✓ filters upcoming events by { name: 'rock' } (4 ms)
    ✓ filters upcoming events by { venue: 'hall' } (2 ms)
    ✓ filters upcoming events by { category: 'Theatre' } (2 ms)
    ✓ filters upcoming events by { from: '2030-04-01', to: '2030-04-15' } (3 ms)
    ✓ filters upcoming events by { minPrice: 400, maxPrice: 1000 } (3 ms)
    ✓ filters upcoming events by { name: '%' } (2 ms)
    ✓ filters upcoming events by { name: 'rock', category: 'conference' } (2 ms)
    ✓ filters upcoming events by {} (2 ms)
    ✓ rejects invalid filters { from: 'yesterday' } (2 ms)
    ✓ rejects invalid filters { to: '2030-02-30' } (6 ms)
    ✓ rejects invalid filters { minPrice: 'cheap' } (2 ms)
    ✓ rejects invalid filters { minPrice: 10, maxPrice: 5 } (2 ms)
    ✓ rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } (4 ms)
    ✓ rejects invalid filters { name: [ 'a', 'b', [length]: 2 ] } (2 ms)

--------------------|---------|----------|---------|---------|-------------------
File                | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
--------------------|---------|----------|---------|---------|-------------------
All files           |    97.6 |    87.93 |   96.92 |   98.13 |                   
 src                |    90.9 |    82.14 |      80 |   92.45 |                   
  app.js            |   91.66 |        0 |   33.33 |   95.65 | 13                
  config.js         |       0 |        0 |     100 |       0 | 1-9               
  db.js             |     100 |      100 |     100 |     100 |                   
  errors.js         |     100 |      100 |     100 |     100 |                   
  validation.js     |     100 |      100 |     100 |     100 |                   
 src/middleware     |   95.23 |       75 |     100 |     100 |                   
  auth.js           |     100 |      100 |     100 |     100 |                   
  errorHandler.js   |      80 |       50 |     100 |     100 | 4-6               
 src/routes         |     100 |      100 |     100 |     100 |                   
  auth.js           |     100 |      100 |     100 |     100 |                   
  bookings.js       |     100 |      100 |     100 |     100 |                   
  events.js         |     100 |      100 |     100 |     100 |                   
 src/services       |     100 |     92.1 |     100 |     100 |                   
  authService.js    |     100 |    91.66 |     100 |     100 | 14,33             
  bookingService.js |     100 |    94.11 |     100 |     100 | 54                
  eventService.js   |     100 |    72.72 |     100 |     100 | 17,65,85          
  searchFilters.js  |     100 |      100 |     100 |     100 |                   
--------------------|---------|----------|---------|---------|-------------------
Test Suites: 4 passed, 4 total
Tests:       71 passed, 71 total
Snapshots:   0 total
Time:        7.731 s
Ran all test suites.
```

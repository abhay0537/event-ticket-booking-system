/** Why an event cannot be booked, or null when it can. */
export function bookingBlock(event, now = new Date()) {
  if (new Date(event.startsAt) <= now) return 'Started';
  return event.seatsAvailable < 1 ? 'Sold out' : null;
}

export const toQuery = (filters) =>
  new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '')).toString();

/** UTC ISO string to the local value a datetime-local input expects. */
export function toLocalInput(iso) {
  const date = new Date(iso);
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

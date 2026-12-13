import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { bookingBlock, toQuery } from './rules.js';
import EventForm from './EventForm.jsx';

const FILTERS = [['name', 'Name'], ['venue', 'Venue'], ['category', 'Category'],
  ['from', 'From', 'date'], ['to', 'To', 'date'], ['minPrice', 'Min price', 'number'], ['maxPrice', 'Max price', 'number']];

export default function Events({ isAdmin }) {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // {} for a new event
  const [message, setMessage] = useState('');

  const load = useCallback(
    () => api(`/events/search?${query}`).then(setEvents).catch((e) => setMessage(e.message)),
    [query],
  );
  useEffect(() => { load(); }, [load]);

  /** Runs an API call, reports the outcome and refreshes the list. */
  const run = async (action, success) => {
    try {
      await action();
      setMessage(success);
      setEditing(null);
    } catch (e) {
      setMessage(e.message);
    }
    load();
  };

  const submit = (e, path, success) => {
    e.preventDefault();
    const body = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, Number(v)]));
    run(() => api(path, { method: 'POST', body }), success);
  };

  return (
    <>
      <form className="card mb-4 grid gap-2 sm:grid-cols-4"
        onSubmit={(e) => { e.preventDefault(); setQuery(toQuery(Object.fromEntries(new FormData(e.target)))); }}>
        {FILTERS.map(([name, label, type = 'text']) => (
          <label key={name} className="text-sm">{label}
            <input className="input" name={name} type={type} min="0" step="any" />
          </label>
        ))}
        <button className="btn self-end">Search</button>
      </form>
      {message && <p role="status" className="mb-4 font-medium text-indigo-700">{message}</p>}
      {isAdmin && !editing && <button className="btn mb-4" onClick={() => setEditing({})}>Add event</button>}
      {editing && (
        <EventForm key={editing.id ?? 'new'} event={editing} onCancel={() => setEditing(null)}
          onSave={(body) => run(() => api(editing.id ? `/events/${editing.id}` : '/events',
            { method: editing.id ? 'PUT' : 'POST', body }), 'Event saved')} />
      )}
      {events.length === 0 && <p>No upcoming events found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => {
          const block = bookingBlock(event);
          return (
            <article key={event.id} className="card space-y-2">
              <p className="text-sm uppercase text-indigo-600">{event.category} · {event.code}</p>
              <h2 className="text-xl font-bold">{event.name}</h2>
              <p>{event.venue}<br />{new Date(event.startsAt).toLocaleString()}</p>
              <p>₹{event.price} · {event.seatsAvailable} seats left</p>
              <form className="flex gap-2" onSubmit={(e) => submit(e, `/events/${event.id}/book`, 'Booking confirmed')}>
                <input className="input" name="tickets" type="number" aria-label="Tickets"
                  min="1" max={event.seatsAvailable} defaultValue="1" required disabled={!!block} />
                <button className="btn whitespace-nowrap" disabled={!!block}>{block || 'Book'}</button>
              </form>
              {isAdmin && (
                <>
                  <form className="flex gap-2" onSubmit={(e) => submit(e, `/events/${event.id}/add-seats`, 'Seats added')}>
                    <input className="input" name="seats" type="number" min="1" placeholder="Seats" required />
                    <button className="btn whitespace-nowrap">Add seats</button>
                  </form>
                  <div className="flex gap-4">
                    <button className="text-indigo-600" onClick={() => setEditing(event)}>Edit</button>
                    <button className="text-red-600" onClick={() => window.confirm(`Delete ${event.name}?`) &&
                      run(() => api(`/events/${event.id}`, { method: 'DELETE' }), 'Event deleted')}>Delete</button>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

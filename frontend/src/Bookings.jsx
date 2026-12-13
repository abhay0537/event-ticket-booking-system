import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function Bookings() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/bookings/me').then(setBookings).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    try {
      await api(`/bookings/${id}/cancel`, { method: 'POST' });
      setError('');
    } catch (e) {
      setError(e.message);
    }
    load();
  };

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {bookings?.length === 0 && <p>You have no bookings yet.</p>}
      {bookings?.map((b) => (
        <article key={b.id} className="card flex flex-wrap items-center gap-4">
          <div className="mr-auto">
            <h2 className="font-bold">{b.event.name}</h2>
            <p>{b.event.venue} · {new Date(b.event.startsAt).toLocaleString()}</p>
            <p>{b.tickets} ticket(s) · ₹{b.totalPrice} · {b.status}</p>
            <p className="text-sm text-slate-500">Booked {new Date(b.bookedAt).toLocaleString()}</p>
          </div>
          {b.canCancel && <button className="btn" onClick={() => cancel(b.id)}>Cancel</button>}
        </article>
      ))}
    </div>
  );
}

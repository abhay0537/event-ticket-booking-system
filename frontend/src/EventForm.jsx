import { toLocalInput } from './rules.js';

const FIELDS = [['code', 'Code'], ['name', 'Name'], ['venue', 'Venue'], ['category', 'Category'],
  ['startsAt', 'Date and time', 'datetime-local'], ['price', 'Price', 'number'], ['seatsAvailable', 'Seats', 'number']];

export default function EventForm({ event, onSave, onCancel }) {
  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    onSave({
      ...data,
      startsAt: new Date(data.startsAt).toISOString(),
      price: Number(data.price),
      // Left blank while editing: the server keeps the current seat count.
      seatsAvailable: data.seatsAvailable === '' ? undefined : Number(data.seatsAvailable),
    });
  };

  return (
    <form onSubmit={submit} className="card mb-4 grid gap-2 sm:grid-cols-2">
      {FIELDS.map(([name, label, type = 'text']) => {
        const keepSeats = name === 'seatsAvailable' && event.id;
        const value = name === 'startsAt' && event.startsAt ? toLocalInput(event.startsAt) : event[name];
        return (
          <label key={name} className="text-sm">{label}
            <input className="input" name={name} type={type} min="0" step={name === 'price' ? '0.01' : undefined}
              defaultValue={keepSeats ? '' : value} required={!keepSeats}
              placeholder={keepSeats ? 'Unchanged' : ''} />
          </label>
        );
      })}
      <button className="btn">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import './index.css';
import Auth from './Auth.jsx';
import Events from './Events.jsx';
import Bookings from './Bookings.jsx';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [page, setPage] = useState('events');

  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setPage('events');
    setUser(user);
  };

  useEffect(() => {
    const logout = () => { localStorage.clear(); setUser(null); };
    window.addEventListener('logout', logout);
    return () => window.removeEventListener('logout', logout);
  }, []);

  if (!user) return <Auth onLogin={login} />;
  const tab = (id, label) => (
    <button onClick={() => setPage(id)} className={page === id ? 'font-bold text-indigo-600' : ''}>{label}</button>
  );
  return (
    <div className="mx-auto max-w-5xl p-4">
      <nav className="mb-6 flex flex-wrap items-center gap-4">
        <span className="mr-auto text-2xl font-bold">🎟️ TicketHub</span>
        {tab('events', 'Events')}
        {tab('bookings', 'My Bookings')}
        <button onClick={() => window.dispatchEvent(new Event('logout'))}>Log out ({user.name})</button>
      </nav>
      {page === 'events' ? <Events isAdmin={user.role === 'admin'} /> : <Bookings />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);

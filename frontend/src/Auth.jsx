import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(e.target));
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-20 max-w-sm space-y-3">
      <h1 className="text-2xl font-bold">{isNew ? 'Create account' : 'Log in'}</h1>
      {isNew && <input className="input" name="name" placeholder="Name" required />}
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" minLength={8} required />
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button className="btn w-full">{isNew ? 'Register' : 'Log in'}</button>
      <button type="button" className="text-indigo-600" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { registerUser } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (form.password.length < 8) {
      toast.error('Use a password with at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const response = await registerUser(form);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Your account is ready.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create account. Check the API connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-aside">
        <span className="eyebrow">A better money routine</span>
        <h1>Build clarity.<br /><em>Stay in control.</em></h1>
        <p>Track what comes in, understand what goes out, and make informed decisions.</p>
        <div className="aside-note"><span className="aside-note-dot" /> Simple tracking. Clear insights.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand"><span className="brand-mark">F</span> fintrack.</div>
          <span className="eyebrow">GET STARTED</span>
          <h2>Create account</h2>
          <p className="muted">Set up your personal finance workspace.</p>
          <form onSubmit={submit} className="form-stack">
            <label>Full name<input name="name" autoComplete="name" value={form.name} onChange={update} placeholder="Your name" required /></label>
            <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={update} placeholder="At least 8 characters" required /></label>
            <button className="button button-primary button-full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </main>
  );
}

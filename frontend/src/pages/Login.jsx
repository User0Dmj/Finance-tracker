import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { loginUser } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await loginUser(form);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Welcome back.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to sign in. Check the API connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-aside">
        <span className="eyebrow">A clearer view of your money</span>
        <h1>Make every<br /><em>decision count.</em></h1>
        <p>One calm place to understand your income, expenses, and monthly habits.</p>
        <div className="aside-note"><span className="aside-note-dot" /> Your finances, organized.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand"><span className="brand-mark">F</span> fintrack.</div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in</h2>
          <p className="muted">Enter your details to access your dashboard.</p>
          <form onSubmit={submit} className="form-stack">
            <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" value={form.password} onChange={update} placeholder="Your password" required /></label>
            <button className="button button-primary button-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
        </div>
      </section>
    </main>
  );
}

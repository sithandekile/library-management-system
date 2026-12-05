import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postJson } from '../api.js';
import { saveAccessToken } from '../auth.js';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await postJson('/auth/register', form);
      saveAccessToken(result.access_token);
      await navigate('/reading-list', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Account registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <p className="eyebrow">Join the community</p>
        <h1 id="register-title">Make yourself at home</h1>
        <p className="auth-intro">Create an account to keep your reading list close.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input
              autoComplete="name"
              name="name"
              onChange={updateField}
              required
              type="text"
              value={form.name}
            />
          </label>
          <label>
            Email address
            <input
              autoComplete="email"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password <span className="field-hint">At least 8 characters</span>
            <input
              autoComplete="new-password"
              minLength={8}
              name="password"
              onChange={updateField}
              required
              type="password"
              value={form.password}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button button-dark auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          Already a member? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

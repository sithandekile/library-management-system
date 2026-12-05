import { useEffect, useState } from 'react';
import { getSpaces, postAuthenticatedJson } from '../api.js';

function todayAsLocalDate() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getSpaces(controller.signal)
      .then(setSpaces)
      .catch((spacesError) => {
        if (spacesError.name !== 'AbortError') {
          setError(spacesError.message || 'Library spaces could not be loaded.');
        }
      })
      .finally(() => setLoadingSpaces(false));

    return () => controller.abort();
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice('');
    setError('');

    if (form.endTime <= form.startTime) {
      setError('Choose an end time that is later than the start time.');
      return;
    }

    setSubmitting(true);
    try {
      await postAuthenticatedJson('/bookings', {
        ...form,
        spaceId: Number(form.spaceId),
      });
      setNotice('Your booking is confirmed.');
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (requestError) {
      setError(requestError.message || 'The booking request could not be saved.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="workflow-page page-width">
      <div className="workflow-heading">
        <p className="eyebrow">A place to focus</p>
        <h1>Book a library space</h1>
        <p>Choose a spot and a time that works for you.</p>
      </div>

      <div className="booking-layout">
        <form className="booking-form" onSubmit={handleSubmit}>
          <label>
            Choose a space
            <select
              disabled={loadingSpaces || spaces.length === 0}
              name="spaceId"
              onChange={updateField}
              required
              value={form.spaceId}
            >
              <option value="">Select a space</option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              min={todayAsLocalDate()}
              name="date"
              onChange={updateField}
              required
              type="date"
              value={form.date}
            />
          </label>
          <div className="time-field-row">
            <label>
              Start time
              <input
                name="startTime"
                onChange={updateField}
                required
                type="time"
                value={form.startTime}
              />
            </label>
            <label>
              End time
              <input
                name="endTime"
                onChange={updateField}
                required
                type="time"
                value={form.endTime}
              />
            </label>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="form-success" role="status">
              {notice}
            </p>
          )}
          <button className="button button-dark auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Saving request…' : 'Save booking request'}
          </button>
          {loadingSpaces && <p role="status">Loading available spaces…</p>}
        </form>

        <aside className="booking-aside">
          <span className="booking-aside-mark" aria-hidden="true">
            03
          </span>
          <p className="eyebrow">Make a little space</p>
          <h2>Good work needs room to happen.</h2>
          <p>
            Reserve a quiet corner for reading, studying, or sharing ideas. Choose the space
            that suits your day.
          </p>
        </aside>
      </div>
    </main>
  );
}

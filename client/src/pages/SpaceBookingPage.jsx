import { useState } from 'react';

const BOOKINGS_KEY = 'library-space-bookings';
const spaces = [
  { id: 'quiet-room', name: 'Quiet study room' },
  { id: 'group-room', name: 'Group study room' },
  { id: 'window-desk', name: 'Window reading desk' },
];

function todayAsLocalDate() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setNotice('');
    setError('');

    if (form.endTime <= form.startTime) {
      setError('Choose an end time that is later than the start time.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = window.localStorage.getItem(BOOKINGS_KEY);
      const bookings = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(bookings)) {
        throw new Error('Saved bookings are not in the expected format.');
      }

      const selectedSpace = spaces.find((space) => space.id === form.space);
      const booking = {
        id: Date.now(),
        ...form,
        spaceName: selectedSpace?.name,
        requestedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify([...bookings, booking]));
      setNotice(
        'Your booking request is saved on this device. It has not been sent to library staff.',
      );
      setForm({ space: '', date: '', startTime: '', endTime: '' });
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
            <select name="space" onChange={updateField} required value={form.space}>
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
          <p className="local-only-note">
            Booking requests are currently saved only in this browser; they are not sent to
            the library server.
          </p>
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

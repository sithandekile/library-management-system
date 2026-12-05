import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const BORROW_REQUESTS_KEY = 'library-borrow-requests';

export default function ReadingListPage() {
  const { books, clearList, storageError } = useReadingList();
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  function submitBorrowRequest() {
    setNotice('');
    setError('');

    try {
      const saved = window.localStorage.getItem(BORROW_REQUESTS_KEY);
      const requests = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(requests)) {
        throw new Error('Saved borrow requests are not in the expected format.');
      }

      const request = {
        id: Date.now(),
        bookIds: books.map((book) => book.id),
        requestedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(
        BORROW_REQUESTS_KEY,
        JSON.stringify([...requests, request]),
      );
      setNotice(
        'Your borrow request is saved on this device. Server-side borrowing is not available yet.',
      );
    } catch (requestError) {
      setError(requestError.message || 'The borrow request could not be saved.');
    }
  }

  return (
    <main className="workflow-page page-width">
      <div className="workflow-heading">
        <p className="eyebrow">Saved for later</p>
        <h1>Your reading list</h1>
        <p>Keep the stories you want to explore together in one place.</p>
      </div>

      {storageError && (
        <p className="form-error workflow-message" role="alert">
          {storageError}
        </p>
      )}
      {notice && (
        <p className="form-success workflow-message" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="form-error workflow-message" role="alert">
          {error}
        </p>
      )}

      {books.length === 0 ? (
        <section className="feedback-card reading-list-empty">
          <span className="feedback-icon feedback-icon-open" aria-hidden="true">
            +
          </span>
          <h2>Your list is waiting for its first story.</h2>
          <p>Browse the catalog and add a book whenever something catches your eye.</p>
          <Link className="button button-dark" to="/">
            Browse the catalog
          </Link>
        </section>
      ) : (
        <>
          <div className="reading-list-toolbar">
            <p>
              {books.length} {books.length === 1 ? 'book' : 'books'} saved
            </p>
            <button className="clear-list-button" type="button" onClick={clearList}>
              Clear list
            </button>
          </div>
          <div className="book-grid">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          <section className="borrow-request-panel">
            <div>
              <p className="eyebrow">Ready when you are</p>
              <h2>Request these books</h2>
              <p>
                This demo saves the request in your browser. The API does not yet accept
                borrow requests.
              </p>
            </div>
            <button
              className="button button-dark"
              type="button"
              onClick={submitBorrowRequest}
            >
              Save borrow request
            </button>
          </section>
        </>
      )}
    </main>
  );
}

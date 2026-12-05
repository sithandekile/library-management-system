import { useEffect, useState } from 'react';
import { getBooks } from '../api.js';
import BookCard from './BookCard.jsx';

function LoadingGrid() {
  return (
    <div className="book-grid" aria-label="Loading books" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="book-skeleton" key={index}>
          <div className="skeleton-cover" />
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-medium" />
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    getBooks({ genreId, search }, controller.signal)
      .then(setBooks)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Books could not be loaded.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [genreId, retry, search]);

  if (loading) return <LoadingGrid />;

  if (error) {
    return (
      <div className="feedback-card" role="alert">
        <span className="feedback-icon" aria-hidden="true">
          !
        </span>
        <h3>We couldn't reach the shelves.</h3>
        <p>{error} Check that the API is running, then try again.</p>
        <button className="button button-dark" onClick={() => setRetry((count) => count + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="feedback-card">
        <span className="feedback-icon feedback-icon-open" aria-hidden="true">
          0
        </span>
        <h3>No books on this shelf yet.</h3>
        <p>Try a different search or choose another genre to keep exploring.</p>
      </div>
    );
  }

  return (
    <>
      <p className="results-count" aria-live="polite">
        {books.length} {books.length === 1 ? 'book' : 'books'} in this selection
      </p>
      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}

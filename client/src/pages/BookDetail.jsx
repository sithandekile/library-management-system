import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = ['cover-ink', 'cover-olive', 'cover-rust', 'cover-plum'];

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { books, addBook, removeBook } = useReadingList();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setBook(null);

    getBook(id, controller.signal)
      .then(setBook)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'This book could not be loaded.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="detail-state page-width" aria-live="polite">
        <div className="detail-loading-cover" />
        <div className="detail-loading-copy">
          <span className="skeleton-line skeleton-short" />
          <span className="skeleton-line" />
          <span className="skeleton-line skeleton-medium" />
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="detail-state page-width">
        <div className="feedback-card" role={error ? 'alert' : 'status'}>
          <h1>{error ? "We couldn't find that book." : 'This book is not on our shelves.'}</h1>
          {error && <p>{error}</p>}
          <Link className="button button-dark" to="/">
            Back to the catalog
          </Link>
        </div>
      </main>
    );
  }

  const coverStyle = coverStyles[Math.abs(book.id) % coverStyles.length];
  const isAdded = books.some((item) => item.id === book.id);

  return (
    <div className="site-shell">
      <main className="detail-main page-width">
        <p className="eyebrow detail-breadcrumb">
          <Link to="/">The collection</Link> <span>/</span> Book no. {book.id}
        </p>
        <section className="detail-layout" aria-labelledby="book-title">
          <div className={`detail-cover book-cover ${coverStyle}`} aria-hidden="true">
            <span className="cover-rule" />
            <span className="cover-title">{book.title}</span>
            <span className="cover-author">{book.author}</span>
            <span className="cover-edition">COMMONPLACE EDITIONS</span>
          </div>

          <div className="detail-copy">
            <p className="detail-genre">{book.genre?.name || 'From the collection'}</p>
            <h1 id="book-title">{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
            <p className="detail-intro">
              A story waiting to be discovered. Explore the details below, then find your next
              favorite on the shelves.
            </p>

            <dl className="book-facts">
              <div>
                <dt>Genre</dt>
                <dd>{book.genre?.name || 'Not specified'}</dd>
              </div>
              <div>
                <dt>ISBN</dt>
                <dd>{book.isbn || 'Not provided'}</dd>
              </div>
              <div>
                <dt>Copies in the library</dt>
                <dd>{book.totalCopies}</dd>
              </div>
              {book.publishedAt && (
                <div>
                  <dt>Published</dt>
                  <dd>{new Date(book.publishedAt).getFullYear()}</dd>
                </div>
              )}
            </dl>

            <Link className="button button-dark detail-return" to="/">
              Explore more books <span aria-hidden="true">↗</span>
            </Link>
            <button
              className={`reading-list-toggle detail-list-toggle${isAdded ? ' is-added' : ''}`}
              type="button"
              onClick={() =>
                isAdded ? removeBook(book.id) : addBook(book)
              }
              aria-pressed={isAdded}
            >
              <span aria-hidden="true">{isAdded ? '✓' : '+'}</span>
              {isAdded ? 'In your reading list' : 'Add to reading list'}
            </button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <span>Commonplace Library</span>
          <span>Good stories are meant to be shared.</span>
        </div>
      </footer>
    </div>
  );
}

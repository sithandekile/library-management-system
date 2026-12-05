import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = ['cover-ink', 'cover-olive', 'cover-rust', 'cover-plum'];

export default function BookCard({ book }) {
  const coverStyle = coverStyles[Math.abs(book.id) % coverStyles.length];
  const { books, addBook, removeBook } = useReadingList();
  const isAdded = books.some((item) => item.id === book.id);

  function toggleReadingList() {
    if (isAdded) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="book-card">
      <Link
        className="book-card-link"
        to={`/books/${book.id}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <div className={`book-cover ${coverStyle}`} aria-hidden="true">
          <span className="cover-rule" />
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
          <span className="cover-edition">COMMONPLACE EDITIONS</span>
        </div>
        <div className="book-card-copy">
          <p className="book-card-genre">{book.genre?.name || 'From the collection'}</p>
          <h3>{book.title}</h3>
          <p className="book-card-author">{book.author}</p>
          <span className="card-link">
            View book <span aria-hidden="true">↗</span>
          </span>
        </div>
      </Link>
      <button
        className={`reading-list-toggle${isAdded ? ' is-added' : ''}`}
        type="button"
        onClick={toggleReadingList}
        aria-pressed={isAdded}
      >
        <span aria-hidden="true">{isAdded ? '✓' : '+'}</span>
        {isAdded ? 'In your reading list' : 'Add to reading list'}
      </button>
    </article>
  );
}

import { Link } from 'react-router-dom';

const coverStyles = ['cover-ink', 'cover-olive', 'cover-rust', 'cover-plum'];

export default function BookCard({ book }) {
  const coverStyle = coverStyles[Math.abs(book.id) % coverStyles.length];

  return (
    <Link
      className="book-card"
      to={`/books/${book.id}`}
      aria-label={`View ${book.title} by ${book.author}`}
    >
      <article>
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
      </article>
    </Link>
  );
}

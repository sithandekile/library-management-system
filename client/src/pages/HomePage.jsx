import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getGenres } from '../api.js';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState('');
  const [genreRetry, setGenreRetry] = useState(0);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setGenresLoading(true);
    setGenresError('');

    getGenres(controller.signal)
      .then(setGenres)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setGenresError(requestError.message || 'Genres could not be loaded.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setGenresLoading(false);
      });

    return () => controller.abort();
  }, [genreRetry]);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="page-width header-inner">
          <Link className="brand" to="/" aria-label="Commonplace Library home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="brand-name">commonplace</span>
          </Link>
          <div className="header-note">
            <span className="status-dot" />
            <span>Your neighborhood library</span>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="page-width hero-inner">
            <p className="eyebrow hero-eyebrow">A good book finds its way</p>
            <h1>
              Make room for
              <br />
              <span>one more story.</span>
            </h1>
            <p className="hero-copy">
              Browse the shelves, follow a curiosity, and find the book you didn't know you
              needed.
            </p>
            <SearchBar onSearch={handleSearch} />
            <div className="hero-footnote">
              <span className="hero-footnote-line" />
              <span>Thoughtfully gathered. Ready to be discovered.</span>
            </div>
          </div>
          <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
          <span className="hero-number" aria-hidden="true">
            01
          </span>
        </section>

        <section className="catalog-section page-width" aria-labelledby="catalog-heading">
          <div className="catalog-heading-row">
            <div>
              <p className="eyebrow">The collection</p>
              <h2 id="catalog-heading">Find your next favorite</h2>
            </div>
            <div className="filter-control">
              <label htmlFor="genre-filter">Browse by genre</label>
              <select
                id="genre-filter"
                value={genreId}
                onChange={(event) => setGenreId(event.target.value)}
                disabled={genresLoading || Boolean(genresError)}
              >
                <option value="">All genres</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
              {genresError && (
                <span className="filter-error" role="status">
                  {genresError}{' '}
                  <button type="button" onClick={() => setGenreRetry((count) => count + 1)}>
                    Retry
                  </button>
                </span>
              )}
            </div>
          </div>

          <BookGrid genreId={genreId} search={search} />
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

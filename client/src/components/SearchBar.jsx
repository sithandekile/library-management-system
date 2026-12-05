import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => onSearch(value.trim()), 350);
    return () => clearTimeout(timeoutId);
  }, [onSearch, value]);

  return (
    <label className="search-field">
      <span className="search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2" />
        </svg>
      </span>
      <span className="sr-only">Search by book title or author</span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author"
        autoComplete="off"
      />
      {value && (
        <button
          className="search-clear"
          type="button"
          onClick={() => setValue('')}
          aria-label="Clear search"
        >
          Clear
        </button>
      )}
      <span className="search-hint">LIVE SEARCH</span>
    </label>
  );
}

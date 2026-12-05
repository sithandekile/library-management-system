import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { clearAccessToken, getAccessToken } from '../auth.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { books } = useReadingList();
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAccessToken()));
  const navigate = useNavigate();

  useEffect(() => {
    const updateAuthentication = () => setIsAuthenticated(Boolean(getAccessToken()));
    window.addEventListener('library-auth-change', updateAuthentication);
    window.addEventListener('storage', updateAuthentication);
    return () => {
      window.removeEventListener('library-auth-change', updateAuthentication);
      window.removeEventListener('storage', updateAuthentication);
    };
  }, []);

  function handleLogout() {
    clearAccessToken();
    void navigate('/');
  }

  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <Link className="brand" to="/" aria-label="Commonplace Library home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="brand-name">commonplace</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink className="nav-link" to="/" end>
            Catalog
          </NavLink>
          <NavLink className="nav-link reading-list-link" to="/reading-list">
            Reading list <span className="reading-list-count">{books.length}</span>
          </NavLink>
          <NavLink className="nav-link booking-nav-link" to="/space-booking">
            Book a space
          </NavLink>
          {isAuthenticated ? (
            <button className="nav-auth-button" type="button" onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <NavLink className="nav-auth-button" to="/login">
              Log in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">Shelf not found</p>
      <h1>We couldn't find that page.</h1>
      <Link className="text-link" to="/">
        Return to the catalog
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

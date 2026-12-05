import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

const READING_LIST_KEY = 'library-reading-list';

function readStoredBooks() {
  try {
    const stored = window.localStorage.getItem(READING_LIST_KEY);
    if (!stored) return { books: [], error: '' };

    const books = JSON.parse(stored);
    if (!Array.isArray(books)) {
      throw new Error('Saved reading list must be an array.');
    }

    return { books, error: '' };
  } catch {
    return {
      books: [],
      error: 'Your saved reading list could not be restored. It will be reset on this device.',
    };
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id === undefined || state.some((item) => item.id === book.id)) {
        return state;
      }
      return [...state, book];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [initialState] = useState(readStoredBooks);
  const [books, dispatch] = useReducer(readingListReducer, initialState.books);
  const [storageError, setStorageError] = useState(initialState.error);
  const hasWrittenOnce = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(READING_LIST_KEY, JSON.stringify(books));
      if (hasWrittenOnce.current) setStorageError('');
    } catch {
      setStorageError('Your reading list could not be saved in this browser.');
    }
    hasWrittenOnce.current = true;
  }, [books]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);
  const removeBook = useCallback((bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }, []);
  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const value = useMemo(
    () => ({ books, addBook, removeBook, clearList, storageError }),
    [books, addBook, removeBook, clearList, storageError],
  );

  return (
    <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider.');
  }
  return context;
}

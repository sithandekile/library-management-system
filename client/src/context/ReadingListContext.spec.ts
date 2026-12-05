import { readingListReducer } from './ReadingListContext.jsx';

describe('readingListReducer', () => {
  const dune = { id: 1, title: 'Dune', author: 'Frank Herbert' };
  const hobbit = { id: 2, title: 'The Hobbit', author: 'J. R. R. Tolkien' };

  it('adds a book once and removes it by id', () => {
    const withBook = readingListReducer([], { type: 'ADD_BOOK', payload: dune });
    const withoutDuplicate = readingListReducer(withBook, {
      type: 'ADD_BOOK',
      payload: dune,
    });

    expect(withBook).toEqual([dune]);
    expect(withoutDuplicate).toBe(withBook);
    expect(readingListReducer(withBook, { type: 'REMOVE_BOOK', payload: dune.id })).toEqual(
      [],
    );
  });

  it('clears every saved book', () => {
    expect(
      readingListReducer([dune, hobbit], { type: 'CLEAR_LIST' }),
    ).toEqual([]);
  });
});

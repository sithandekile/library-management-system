import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-10T12:00:00.000Z');

  it('charges no fine for an on-time return', () => {
    expect(calculateFine(dueDate, dueDate, 1.5)).toBe(0);
  });

  it('charges the daily rate for each day late', () => {
    const returnDate = new Date('2026-01-12T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(3);
  });
});

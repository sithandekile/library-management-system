const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (
    !Number.isFinite(dueDate.getTime()) ||
    !Number.isFinite(returnDate.getTime()) ||
    !Number.isFinite(ratePerDay) ||
    ratePerDay < 0
  ) {
    throw new RangeError('Fine calculation requires valid dates and a non-negative rate.');
  }

  const overdueMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (overdueMilliseconds <= 0) {
    return 0;
  }

  const daysLate = Math.ceil(overdueMilliseconds / MILLISECONDS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}

// Small, dependency-free helpers that client components can import without loading any course catalog.
export function hours(minutes: number) {
  const value = Math.round(minutes / 30) / 2;
  return (Number.isInteger(value) ? String(value) : value.toFixed(1)) + (value === 1 ? ' hour' : ' hours');
}

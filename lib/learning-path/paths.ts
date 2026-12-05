// Route constants only. Keep this file free of imports so lib/marketing/site.ts can use it
// without loading any course catalog.
export const pathSlug = 'python-backend-ai-engineer';
export const pathHref = '/learn/paths/' + pathSlug;
export const learningPathPaths = [pathHref];

export function hours(minutes: number) {
  const value = Math.round(minutes / 30) / 2;
  return (Number.isInteger(value) ? String(value) : value.toFixed(1)) + (value === 1 ? ' hour' : ' hours');
}

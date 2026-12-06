// Route constants only. Keep this file free of imports so lib/marketing/site.ts can use it
// without loading any course catalog.
export const pathSlug = 'python-backend-ai-engineer';
export const pathHref = '/learn/paths/' + pathSlug;
// Ids of the lessons written for this path (lib/learning-path/lessons.json). A test keeps the two lists in step.
export const pathLessonIds = ['http-and-rest', 'async-python-for-fastapi', 'test-fastapi-with-pytest', 'connect-fastapi-to-postgresql'];
export const learningPathPaths = [pathHref, ...pathLessonIds.map(id => pathHref + '/' + id)];
// A static download under public/. It is a file, not a page, so it is not listed in the sitemap.
export const capstoneStarterHref = '/learn/paths/files/handbook-assistant-starter.zip';

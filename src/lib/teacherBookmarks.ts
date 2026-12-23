export const TEACHER_BOOKMARKS_UPDATED_EVENT =
  'np_fy_teacher_bookmarks_updated';
const STORAGE_KEY = 'np_fy_teacher_bookmarks_v1';

export function getTeacherBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function isTaskBookmarked(taskId: string): boolean {
  return getTeacherBookmarks().includes(taskId);
}

export function toggleTeacherBookmark(taskId: string): boolean {
  const current = getTeacherBookmarks();
  const exists = current.includes(taskId);
  const next = exists
    ? current.filter((id) => id !== taskId)
    : [...current, taskId];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignorera lagringsfel
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TEACHER_BOOKMARKS_UPDATED_EVENT));
  }
  return !exists;
}

export function removeTeacherBookmark(taskId: string): void {
  const current = getTeacherBookmarks();
  const next = current.filter((id) => id !== taskId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignorera lagringsfel
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TEACHER_BOOKMARKS_UPDATED_EVENT));
  }
}

export function clearTeacherBookmarks(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorera lagringsfel
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TEACHER_BOOKMARKS_UPDATED_EVENT));
  }
}
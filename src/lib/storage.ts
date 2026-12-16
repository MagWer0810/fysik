import type { MathTask } from '../types';
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  fetchSharedTasks,
  insertSharedTasks,
  deleteSharedTask,
  type TeacherAuthInfo,
} from './supabase';
import { normalizeTask } from './taskParser';

const CACHE_KEY = 'fy_shared_tasks_cache_v1';
const CACHE_META_KEY = 'fy_shared_tasks_meta_v1';
const STUDENT_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 timmar
const SIGNATURE_CHECK_COOLDOWN_MS = 5 * 60 * 1000; // 5 minuter mellan kontroller
const LEGACY_LOCAL_KEY = 'np_ma_custom_tasks_v1';
const PIN_SESSION_KEY = 'np_ma_teacher_pin_v1';
const AUTH_INFO_SESSION_KEY = 'np_ma_teacher_auth_info_v1';
const GEMINI_KEY_STORAGE = 'np_ma_gemini_api_key_v1';

export function getCachedTasks(): MathTask[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed.map(normalizeTask) : [];
    const hasPin = Boolean(getStoredTeacherPin());
    return hasPin ? list : list.filter((t) => !t.isExamOnly);
  } catch {
    return [];
  }
}

export function setCachedTasks(tasks: MathTask[]): void {
  const publicOnly = tasks.map(normalizeTask).filter((t) => !t.isExamOnly);
  const serialized = JSON.stringify(publicOnly);
  try {
    // Spara aldrig dolda provbanksuppgifter i webbläsarens lokala cache
    localStorage.setItem(CACHE_KEY, serialized);
  } catch {
    // Om lagringsutrymmet är fullt: rensa gammal legacy-cache och försök en gång till
    try {
      localStorage.removeItem(LEGACY_LOCAL_KEY);
      localStorage.setItem(CACHE_KEY, serialized);
    } catch {
      // Ignorera om webbläsaren fortfarande nekar lagring
    }
  }
}

export function getLegacyLocalTasks(): MathTask[] {
  try {
    const raw = localStorage.getItem(LEGACY_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeTask) : [];
  } catch {
    return [];
  }
}

export function clearLegacyLocalTasks(): void {
  try {
    localStorage.removeItem(LEGACY_LOCAL_KEY);
  } catch {
    // Ignorera
  }
}

export function getStoredTeacherPin(): string {
  try {
    return sessionStorage.getItem(PIN_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

const TEACHER_AUTH_STORAGE_KEY = 'np_fy_teacher_auth_v1';

export function setStoredTeacherPin(pin: string): void {
  try {
    if (pin.trim()) {
      sessionStorage.setItem(PIN_SESSION_KEY, pin.trim());
    } else {
      sessionStorage.removeItem(PIN_SESSION_KEY);
      sessionStorage.removeItem(AUTH_INFO_SESSION_KEY);
      localStorage.removeItem(TEACHER_AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignorera
  }
}

export function getStoredTeacherAuth(): TeacherAuthInfo | null {
  try {
    const raw = localStorage.getItem(TEACHER_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.teacherName === 'string' &&
      (parsed.role === 'admin' || parsed.role === 'teacher')
    ) {
      return parsed as TeacherAuthInfo;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredTeacherAuth(auth: TeacherAuthInfo | null): void {
  try {
    if (!auth) {
      localStorage.removeItem(TEACHER_AUTH_STORAGE_KEY);
      return;
    }
    localStorage.setItem(TEACHER_AUTH_STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // Ignorera lagringsfel
  }
}

export function getStoredTeacherAuthInfo(): TeacherAuthInfo | null {
  try {
    const raw = sessionStorage.getItem(AUTH_INFO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TeacherAuthInfo>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      id: String(parsed.id || ''),
      teacherName: String(parsed.teacherName || 'Lärare'),
      role: parsed.role === 'admin' ? 'admin' : 'teacher',
    };
  } catch {
    return null;
  }
}

export function setStoredTeacherAuthInfo(info: TeacherAuthInfo | null): void {
  try {
    if (info) {
      sessionStorage.setItem(AUTH_INFO_SESSION_KEY, JSON.stringify(info));
    } else {
      sessionStorage.removeItem(AUTH_INFO_SESSION_KEY);
    }
  } catch {
    // Ignorera
  }
}

export function getStoredGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // Ignorera
  }
}

interface CacheMeta {
  syncedAt: number;
  checkedAt?: number;
  totalCount: number;
  latestId: string;
}

async function fetchPublicBankSignature(): Promise<{
  totalCount: number;
  latestId: string;
} | null> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/tasks?select=id&or=(is_exam_only.eq.false,is_exam_only.is.null)&order=created_at.desc&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Prefer: 'count=exact',
        },
      }
    );
    if (!res.ok) return null;

    const rows: Array<{ id: string }> = await res.json();
    const contentRange = res.headers.get('content-range') || '';
    const totalStr = contentRange.split('/')[1];
    const totalCount = Number(totalStr);

    if (!Number.isFinite(totalCount)) return null;
    return {
      totalCount,
      latestId: rows[0]?.id || '',
    };
  } catch {
    return null;
  }
}

export async function syncTasksFromCloud(
  teacherPin?: string,
  forceRefresh = false
): Promise<{
  tasks: ReturnType<typeof getCachedTasks>;
  online: boolean;
  error?: string;
}> {
  const activePin = (teacherPin ?? getStoredTeacherPin()).trim();
  const cached = getCachedTasks();

  // För elever (utan lärarkod): kontrollera först om cachen redan är aktuell
  if (!forceRefresh && !activePin && cached.length > 0) {
    try {
      const rawMeta = localStorage.getItem(CACHE_META_KEY);
      if (rawMeta) {
        const meta = JSON.parse(rawMeta) as Partial<CacheMeta>;
        const now = Date.now();
        const isFresh =
          typeof meta.syncedAt === 'number' &&
          now - meta.syncedAt < STUDENT_CACHE_TTL_MS;

        if (isFresh) {
          // Vid omladdning inom 5 minuter behövs inte ens en signature-koll
          if (
            typeof meta.checkedAt === 'number' &&
            now - meta.checkedAt < SIGNATURE_CHECK_COOLDOWN_MS
          ) {
            return { tasks: cached, online: true };
          }

          const sig = await fetchPublicBankSignature();
          if (
            sig &&
            sig.totalCount === meta.totalCount &&
            sig.latestId === meta.latestId
          ) {
            localStorage.setItem(
              CACHE_META_KEY,
              JSON.stringify({ ...meta, checkedAt: now })
            );
            return { tasks: cached, online: true };
          }
        }
      }
    } catch {
      // Fortsätt till full synk om cache-metadata inte kan läsas
    }
  }

  try {
    const cloudTasks = (await fetchSharedTasks(activePin || undefined)).map(
      normalizeTask
    );
    setCachedTasks(cloudTasks);

    if (!activePin) {
      const now = Date.now();
      const publicTasks = cloudTasks.filter((t) => !t.isExamOnly);
      const meta: CacheMeta = {
        syncedAt: now,
        checkedAt: now,
        totalCount: publicTasks.length,
        latestId: publicTasks[0]?.id || '',
      };
      try {
        localStorage.setItem(CACHE_META_KEY, JSON.stringify(meta));
      } catch {
        // Ignorera lagringsfel
      }
    }

    return { tasks: cloudTasks, online: true };
  } catch (err) {
    return {
      tasks: cached,
      online: false,
      error: err instanceof Error ? err.message : 'Offline-läge',
    };
  }
}

export async function saveTasksToCloud(
  newTasks: MathTask[],
  teacherPin: string
): Promise<MathTask[]> {
  await insertSharedTasks(newTasks.map(normalizeTask), teacherPin);
  const updated = (await fetchSharedTasks(teacherPin)).map(normalizeTask);
  setCachedTasks(updated);
  return updated;
}

export async function removeTaskFromCloud(
  id: string,
  teacherPin: string
): Promise<MathTask[]> {
  await deleteSharedTask(id, teacherPin);
  const updated = (await fetchSharedTasks(teacherPin)).map(normalizeTask);
  setCachedTasks(updated);
  return updated;
}
/**
 * User preferences (last-used settings), stored in localStorage.
 * This is the only user data Fileward keeps: files are never stored.
 */
export const PREFS_KEY = 'fileward:prefs';
export const EXPORT_KIND = 'fileward-settings';

export const DEFAULT_PREFS = Object.freeze({
  compressQuality: 75,
  compressMaxDim: 0,
  compressFormat: 'same',
  compressTarget: 0,
  resizeFormat: 'webp',
  resizeQuality: 85,
  heicQuality: 90,
  redactDpi: 150
});

const int = (lo, hi) => (v) => Number.isInteger(v) && v >= lo && v <= hi;
const RULES = {
  compressQuality: int(1, 100),
  compressMaxDim: int(0, 20000),
  compressFormat: (v) => ['same', 'jpeg', 'webp', 'png'].includes(v),
  compressTarget: (v) => [0, 102400, 204800, 512000, 1048576, 2097152].includes(v),
  resizeFormat: (v) => ['jpeg', 'png', 'webp', 'avif'].includes(v),
  resizeQuality: int(1, 100),
  heicQuality: int(1, 100),
  redactDpi: (v) => [100, 150, 200, 300].includes(v)
};

/** Keep only known keys with valid values; fill the rest from defaults. */
export function sanitizePrefs(input) {
  const out = { ...DEFAULT_PREFS };
  if (input && typeof input === 'object') {
    for (const [k, ok] of Object.entries(RULES)) {
      if (Object.prototype.hasOwnProperty.call(input, k) && ok(input[k])) out[k] = input[k];
    }
  }
  return out;
}

export function loadPrefs(storage = globalThis.localStorage) {
  try {
    return sanitizePrefs(JSON.parse(storage?.getItem(PREFS_KEY) ?? 'null'));
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(patch, storage = globalThis.localStorage) {
  const next = sanitizePrefs({ ...loadPrefs(storage), ...patch });
  try {
    storage?.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: settings just won't persist */
  }
  return next;
}

export function clearPrefs(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(PREFS_KEY);
  } catch {
    /* ignore */
  }
}

/** JSON export envelope. */
export function exportPrefs(prefs, version) {
  return JSON.stringify(
    { kind: EXPORT_KIND, version, exportedAt: new Date().toISOString(), prefs: sanitizePrefs(prefs) },
    null,
    2
  );
}

/** Parse an exported settings file. Throws a friendly error if it isn't one. */
export function parseImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!data || data.kind !== EXPORT_KIND || !data.prefs || typeof data.prefs !== 'object') {
    throw new Error('That file is not a Fileward settings export.');
  }
  return sanitizePrefs(data.prefs);
}

/* ------------------------------------------------------------------ */
/* Recently used tools (tool slugs only, never file names), shown on   */
/* the home page. Cleared by "Forget recent tools" and by Reset.      */
/* ------------------------------------------------------------------ */
export const RECENT_KEY = 'fileward:recent';
export const RECENT_MAX = 4;

/** Recently used tool slugs, newest first. Unknown slugs are dropped when a list of known slugs is given. */
export function loadRecent(storage = globalThis.localStorage, known = null) {
  try {
    const list = JSON.parse(storage?.getItem(RECENT_KEY) ?? '[]');
    if (!Array.isArray(list)) return [];
    const ok = list.filter((s, i) => typeof s === 'string' && /^[a-z0-9-]{1,40}$/.test(s) && list.indexOf(s) === i);
    return (known ? ok.filter((s) => known.includes(s)) : ok).slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

/** Move a tool to the front of the recent list. */
export function noteRecent(slug, storage = globalThis.localStorage) {
  const next = [slug, ...loadRecent(storage).filter((s) => s !== slug)].slice(0, RECENT_MAX);
  try {
    storage?.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled */
  }
  return next;
}

export function clearRecent(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(RECENT_KEY);
  } catch {
    /* ignore */
  }
}

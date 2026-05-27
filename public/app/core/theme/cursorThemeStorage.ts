/** localStorage key for Cursor brand light/dark preference (MDS-4). */
export const CURSOR_THEME_STORAGE_KEY = 'grafana.cursor-theme-preference';

export type CursorThemePreference = 'light' | 'dark';

export const CURSOR_LIGHT_THEME_ID = 'cursor-light';
export const CURSOR_DARK_THEME_ID = 'cursor-dark';

export function getStoredCursorThemePreference(): CursorThemePreference | null {
  try {
    const value = window.localStorage.getItem(CURSOR_THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') {
      return value;
    }
  } catch {
    // localStorage may be unavailable in restricted contexts
  }
  return null;
}

export function setStoredCursorThemePreference(preference: CursorThemePreference): void {
  try {
    window.localStorage.setItem(CURSOR_THEME_STORAGE_KEY, preference);
  } catch {
    // ignore write failures
  }
}

export function resolveCursorThemeId(preference: CursorThemePreference | null): string {
  if (preference === 'light') {
    return CURSOR_LIGHT_THEME_ID;
  }
  if (preference === 'dark') {
    return CURSOR_DARK_THEME_ID;
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? CURSOR_DARK_THEME_ID : CURSOR_LIGHT_THEME_ID;
}

export function getCursorThemePreferenceFromThemeId(themeId: string): CursorThemePreference {
  return themeId === CURSOR_DARK_THEME_ID ? 'dark' : 'light';
}

export function isCursorBrandThemeId(themeId: string): boolean {
  return themeId === CURSOR_LIGHT_THEME_ID || themeId === CURSOR_DARK_THEME_ID;
}

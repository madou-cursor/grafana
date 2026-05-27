import { getThemeById } from '@grafana/data/internal';
import { config } from '@grafana/runtime';

import { changeTheme } from '../services/theme';

import {
  getCursorThemePreferenceFromThemeId,
  getStoredCursorThemePreference,
  resolveCursorThemeId,
  setStoredCursorThemePreference,
  type CursorThemePreference,
} from './cursorThemeStorage';

export {
  CURSOR_DARK_THEME_ID,
  CURSOR_LIGHT_THEME_ID,
  CURSOR_THEME_STORAGE_KEY,
  getCursorThemePreferenceFromThemeId,
  getStoredCursorThemePreference,
  isCursorBrandThemeId,
  resolveCursorThemeId,
  setStoredCursorThemePreference,
  type CursorThemePreference,
} from './cursorThemeStorage';

export function isCursorBrandThemesEnabled(): boolean {
  return Boolean(config.featureToggles.cursorBrandThemes);
}

/** Apply resolved Cursor theme to runtime config (used at boot before React mounts). */
export function applyCursorThemeToConfig(themeId: string): void {
  const newTheme = getThemeById(themeId);
  config.theme2 = newTheme;
  config.theme = newTheme.v1;
  config.bootData.user.lightTheme = newTheme.isLight;
  config.bootData.user.theme = themeId;
}

/**
 * Initialize Cursor brand themes from storage or system preference (MDS-4).
 * Call once during app bootstrap when the feature flag is enabled.
 */
export async function initCursorBrandTheme(): Promise<void> {
  if (!isCursorBrandThemesEnabled()) {
    return;
  }

  const stored = getStoredCursorThemePreference();
  const themeId = resolveCursorThemeId(stored);
  applyCursorThemeToConfig(themeId);

  // Persist only when the user has an explicit saved preference
  await changeTheme(themeId, stored === null);
}

export async function toggleCursorBrandTheme(): Promise<void> {
  const isDark = config.theme2.isDark;
  const nextPreference: CursorThemePreference = isDark ? 'light' : 'dark';
  setStoredCursorThemePreference(nextPreference);
  const themeId = resolveCursorThemeId(nextPreference);
  await changeTheme(themeId, false);
}

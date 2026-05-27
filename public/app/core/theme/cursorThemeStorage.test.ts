import {
  CURSOR_DARK_THEME_ID,
  CURSOR_LIGHT_THEME_ID,
  CURSOR_THEME_STORAGE_KEY,
  getStoredCursorThemePreference,
  resolveCursorThemeId,
  setStoredCursorThemePreference,
} from './cursorThemeStorage';

describe('cursorThemeStorage', () => {
  beforeEach(() => {
    window.localStorage.removeItem(CURSOR_THEME_STORAGE_KEY);
  });

  it('returns null when nothing is stored', () => {
    expect(getStoredCursorThemePreference()).toBeNull();
  });

  it('round-trips light and dark preferences', () => {
    setStoredCursorThemePreference('light');
    expect(getStoredCursorThemePreference()).toBe('light');
    setStoredCursorThemePreference('dark');
    expect(getStoredCursorThemePreference()).toBe('dark');
  });

  it('resolves explicit preferences to cursor theme ids', () => {
    expect(resolveCursorThemeId('light')).toBe(CURSOR_LIGHT_THEME_ID);
    expect(resolveCursorThemeId('dark')).toBe(CURSOR_DARK_THEME_ID);
  });

  it('falls back to system preference when storage is empty', () => {
    const matchMedia = jest.spyOn(window, 'matchMedia');
    matchMedia.mockReturnValue({ matches: true } as MediaQueryList);
    expect(resolveCursorThemeId(null)).toBe(CURSOR_DARK_THEME_ID);
    matchMedia.mockReturnValue({ matches: false } as MediaQueryList);
    expect(resolveCursorThemeId(null)).toBe(CURSOR_LIGHT_THEME_ID);
    matchMedia.mockRestore();
  });
});

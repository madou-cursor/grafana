const mockConfig = {
  bootData: {
    assets: {
      dark: 'grafana.dark.css',
      light: 'grafana.light.css',
    },
  },
  featureToggles: {
    cursorBrandThemes: true,
  },
  theme2: {
    colors: {
      mode: 'dark',
    },
  },
};

jest.mock('@grafana/data/internal', () => ({
  getThemeById: jest.fn((themeId: string) => ({
    colors: {
      mode: themeId.includes('light') ? 'light' : 'dark',
    },
    isDark: !themeId.includes('light'),
    isLight: themeId.includes('light'),
    v1: {},
  })),
}));

jest.mock('@grafana/runtime', () => ({
  config: mockConfig,
  ThemeChangedEvent: class ThemeChangedEvent {
    constructor(readonly payload: unknown) {}
  },
}));

jest.mock('../app_events', () => ({
  appEvents: {
    publish: jest.fn(),
  },
}));

jest.mock('./context_srv', () => ({
  contextSrv: {
    isSignedIn: false,
  },
}));

jest.mock('./PreferencesService', () => ({
  PreferencesService: jest.fn(() => ({
    patch: jest.fn(),
  })),
}));

import {
  CURSOR_DARK_THEME_ID,
  CURSOR_THEME_STORAGE_KEY,
  getStoredCursorThemePreference,
} from '../theme/cursorThemeStorage';

import { changeTheme } from './theme';

describe('changeTheme', () => {
  beforeEach(() => {
    window.localStorage.removeItem(CURSOR_THEME_STORAGE_KEY);
    mockConfig.featureToggles.cursorBrandThemes = true;
    mockConfig.theme2 = {
      colors: {
        mode: 'dark',
      },
    };
  });

  afterEach(() => {
    window.localStorage.removeItem(CURSOR_THEME_STORAGE_KEY);
    mockConfig.featureToggles.cursorBrandThemes = false;
  });

  it('does not store a Cursor preference for runtime-only theme changes', async () => {
    await changeTheme(CURSOR_DARK_THEME_ID, true);

    expect(getStoredCursorThemePreference()).toBeNull();
  });

  it('stores Cursor preference for persistent theme changes', async () => {
    await changeTheme(CURSOR_DARK_THEME_ID, false);

    expect(getStoredCursorThemePreference()).toBe('dark');
  });
});

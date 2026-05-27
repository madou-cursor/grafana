import { useCallback } from 'react';

import { t } from '@grafana/i18n';
import { ToolbarButton, useTheme2 } from '@grafana/ui';

import { isCursorBrandThemesEnabled, toggleCursorBrandTheme } from '../../../theme/cursorThemePreference';
import { toggleTheme } from '../../../services/theme';

export function DarkModeToggleButton() {
  const theme = useTheme2();
  const isDark = theme.isDark;

  const onToggle = useCallback(async () => {
    if (isCursorBrandThemesEnabled()) {
      await toggleCursorBrandTheme();
    } else {
      await toggleTheme(false);
    }
  }, []);

  if (!isCursorBrandThemesEnabled()) {
    return null;
  }

  const label =
    isDark
      ? t('theme.cursor.toggle-to-light', 'Switch to light mode')
      : t('theme.cursor.toggle-to-dark', 'Switch to dark mode');

  return (
    <ToolbarButton
      iconOnly
      narrow
      onClick={onToggle}
      tooltip={label}
      aria-label={label}
      icon={isDark ? 'sun' : 'moon'}
    />
  );
}

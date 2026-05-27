# Cursor brand theme contract (MDS-3)

Grafana extra themes `cursor-light` and `cursor-dark` map Cursor internal brand tokens to the Grafana theme v2 color model.

## Token map

| Brand token | Light | Dark | Grafana field |
| --- | --- | --- | --- |
| bg | `#f7f7f4` | `#14120b` | `background.canvas` |
| fg | `#26251e` | `#edecec` | `text.primary` |
| fg (secondary) | 60% opacity | 60% opacity | `text.secondary` |
| accent | `#f54e00` | `#f54e00` | `primary.main`, `text.link` |
| card | `#f2f1ed` | `#1b1913` | `background.primary` |
| card-01 | `#f0efeb` | `#1d1b15` | `background.elevated` |
| card-02 | `#ebeae5` | `#201e18` | `background.secondary` (dark uses `#26241e` for secondary surface) |
| card-03 | `#e6e5e0` | `#26241e` | `border.medium` |
| card-04 | `#e1e0db` | `#2b2923` | `border.strong` |

## API

- Theme IDs: `cursor-light`, `cursor-dark` (registered in `@grafana/data` theme registry).
- Persistence: `localStorage` key `grafana.cursor-theme-preference` (`light` | `dark`).
- Feature flag: `cursorBrandThemes` enables boot resolution, top-bar toggle, and theme selector entries.
- Toggle: `DarkModeToggleButton` in app chrome; `toggleCursorBrandTheme()` for programmatic use.

## Accessibility

Primary text on canvas/primary backgrounds is intended to meet WCAG AA contrast against the mapped surfaces.

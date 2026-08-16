# Video Script Agent - Design System

Based on `frontend-design-pro/commands/design.md`.

## Color

| Token | Hex | Usage |
| --- | --- | --- |
| `bg-base` | `#0a0a0f` | Page background |
| `bg-panel` | `#111118` | Panels, sidebar, toolbar |
| `bg-panel-hover` | `#1a1a24` | Hover state on panels |
| `bg-surface` | `#16161f` | Cards, nodes, inputs |
| `bg-surface-hover` | `#1f1f2a` | Hover on cards/nodes |
| `border` | `#1f1f2e` | Borders, dividers |
| `border-focus` | `#f59e0b` | Focus rings, active borders |
| `text-primary` | `#f0f0f5` | Headings, primary text |
| `text-secondary` | `#8f8fa3` | Body, captions, placeholders |
| `text-tertiary` | `#5c5c6d` | Disabled, meta info |
| `accent` | `#f59e0b` | Primary actions, highlights |
| `accent-hover` | `#fbbf24` | Accent hover |
| `info` | `#38bdf8` | Input nodes, info states |
| `ai` | `#a78bfa` | AI nodes |
| `output` | `#34d399` | Output nodes, success |
| `utility` | `#9ca3af` | Utility nodes |
| `error` | `#f87171` | Errors, warnings |

## Typography

- **Headings**: `Space Grotesk`
- **Body**: `IBM Plex Sans`
- **Mono**: `JetBrains Mono` (for code, data, node labels)

Loaded via Google Fonts CDN in `index.html`.

## Spacing & Radius

- Base grid: `4px`
- Panel padding: `16px`
- Section gap: `12px`
- Card radius: `10px`
- Button radius: `8px`
- Input radius: `6px`
- Full node radius: `12px`

## Principles

- Dark-first, high-contrast tool UI.
- No decorative blobs, no purple-blue gradients, no generic default fonts.
- Clear hierarchy through typography scale and spacing.
- Consistent 8–12px spacing rhythm.
- Visible focus states for keyboard navigation.

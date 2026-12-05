# Design: Wineline

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: atmospheric
- Shape of the first page: Catalogue
- Theme: Spore (`cellar`)
- Axes: dark/roman-serif/warm · posture: committed

## Tokens
`src/app/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(15% 0.012 60);  --color-paper-2: oklch(19% 0.014 58);  --color-paper-3: oklch(24% 0.02 50);
  --color-ink: oklch(93% 0.022 85);  --color-ink-2: oklch(84% 0.022 78);  --color-muted: oklch(67% 0.02 70);  --color-rule: oklch(31% 0.016 60);
  --color-accent: oklch(77% 0.09 30);  --color-accent-ink: oklch(15% 0.012 60);  --color-focus: oklch(86% 0.06 30);
  --font-display: "Fraunces", Georgia, serif;  --font-body: "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;  --font-outlier: "KineticBravely", Georgia, serif;
  --radius-card: 14px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: 0 16px 40px oklch(8% 0.01 60 / 0.4);
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `src/app/tokens.css`.

## Controls
- Primary: `--color-accent` fill with `--color-accent-ink` text · `--radius-pill` · 52px (44px compact in app/catalog rows)
- Secondary: transparent with 1.5px `--color-ink-2` outline · `--radius-pill` · same height
- Inputs: square (`0px` radius) · 1.5px `--color-ink-2` edge · 44px · inset `--color-focus` outline

## Motion
- Character: still; state-only transitions in one frame (`--dur-micro` 120ms), no scroll reveals; under reduced motion everything ends at once.

## Exports
`src/app/tokens.css` (`@theme static` for Tailwind CSS v4) in this project.

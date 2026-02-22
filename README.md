# bento-corners

Lightweight helper to square inner corners and round only the outer corners of a bento grid.

## Usage

1. Add `data-bento-grid` to the grid wrapper.
2. Ensure grid children use the `.card` class.
3. Load the script.

```html
<div class="bento-grid" data-bento-grid>
  <section class="card">...</section>
</div>
<script src="bento-corners/bento-corners.js" defer></script>
```

The script sets per-card CSS variables (`--corner-tl`, `--corner-tr`, `--corner-br`, `--corner-bl`) that you can use in your card styles:

```css
.card {
  border-radius: var(--corner-tl, var(--radius)) var(--corner-tr, var(--radius)) var(--corner-br, var(--radius)) var(--corner-bl, var(--radius));
}
```

## Options

If needed, you can call `window["bento-corners"]({ ... })` to override defaults.

- `gridSelector` (default: `[data-bento-grid]`)
- `itemSelector` (default: `.card`)
- `cornerValue` (default: `var(--radius-corner)`)
- `baseValue` (default: `0px`)
- `epsilon` (default: `6`)

## Notes

The helper measures element positions on load/resize and uses `ResizeObserver` (when available) to keep corners correct for responsive layouts.

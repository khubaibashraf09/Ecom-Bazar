# Ecom Bazar

A small static product catalog demo (HTML/CSS/JS) with product filtering, search, and a simple cart UI.

## What this project contains

- `index.html` — main UI (header, filters, product grid, cart, footer)
- `styles.css` — all styles and responsive rules
- `script.js` — client-side logic: load products, search, filters, cart, and small UI helpers
- `products.json` — product data (used by `script.js`)

## Run locally

You can open `index.html` directly in your browser, but to avoid local file restrictions you may prefer a simple HTTP server. From the project folder run:

```powershell
# from the project root (Windows PowerShell)
python -m http.server 8000; Start-Process http://localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Recent UI improvements

I made several UI and UX improvements to the project (CSS + small JS wiring):

- Header
  - Search bar restyled as an elevated rounded card with a prominent search action button.
  - Cart button redesigned with better spacing, subtle shadow and improved badge styling.
  - Mobile behavior adjusted so logo and cart stay on the top row while the search becomes a full-width row below.

- Filters
  - Filters can horizontally scroll on tablet/laptop widths with left/right nav buttons.
  - Filter buttons are pill-shaped with hover/active/focus states and scroll-snap alignment for better discoverability.

- Footer
  - Footer restyled to a cleaner, professional layout (grid-based columns) with improved spacing and vertical social link buttons.

- Accessibility
  - Focus-visible styles added to improve keyboard navigation for interactive elements.

## Files you may want to edit

- `styles.css` — change colors, spacing, breakpoints
- `script.js` — change the scroll behavior, adjust cart logic, or load different `products.json`
- `index.html` — edit footer text, filters, or add icons

## Notes

- No build step required — this is a static site.
- Tested visually at desktop, tablet, and mobile widths. If you see layout differences on a specific device, tell me the device width and I can tune breakpoints.

## Want next?
- Replace social text links with SVG icons for a sharper footer.
- Collapse the search into an icon on very small screens.
- Add keyboard navigation for the filters scroller.

If you'd like any of these, tell me which and I can implement it.

# QUOTELY

**Words that stay with you.** A premium, editorial-style random quote generator — glassy, warm, and fully offline.

## Description

QUOTELY is a frontend-only quote app styled like a luxury digital journal: frosted-glass cards float over a soft, drifting color field, with Playfair Display for the quotes and DM Sans for the interface. It ships with 40 hand-picked quotes across six categories and every feature is fully wired — no placeholders.

## Features

- Random quote on every load, with a **New Quote** button that never immediately repeats the last quote
- Category filter (Motivation, Life, Wisdom, Creativity, Success, Happiness, or All)
- **Favorites** — save quotes with a heart, browse them in their own tab, remove them any time; persisted in `localStorage`
- **Copy** the quote + author to the clipboard with a confirmation toast
- **Share** via the native Web Share API, with an automatic clipboard fallback on unsupported browsers
- Smooth fade/slide transitions, a liked-heart pulse, and a page-load entrance — all disabled automatically for users who prefer reduced motion
- Fully responsive, from desktop down to small phones, with no horizontal scroll

## Technologies used

- HTML5
- CSS3 (custom properties, `backdrop-filter` glassmorphism, Grid/Flexbox)
- Vanilla JavaScript (ES6+, no frameworks, no build step)
- `localStorage` for persistence
- Inline SVG icons (no icon library dependency)
- Google Fonts: Playfair Display, DM Sans

## Folder structure

```
QUOTELY/
  index.html
  css/
    style.css
  js/
    quotes.js      # the 40-quote collection
    storage.js      # localStorage helpers for favorites
    app.js          # app logic / event wiring
  assets/
  README.md
  .gitignore
```

## Installation

No build tools or dependencies required.

```bash
git clone <your-repo-url>
cd QUOTELY
```

## How to run

Just open `index.html` in any modern browser — double-click it, or serve it locally:

```bash
# Python 3
python -m http.server 8000
# then visit http://localhost:8000
```

(A local server is only needed if your browser restricts `fetch`/clipboard APIs on the `file://` protocol — opening the file directly works for most features.)

## How to use

1. Open the app — a random quote appears immediately.
2. Click **New Quote** for another one (it won't repeat the quote you're currently looking at).
3. Use the category chips to narrow the pool — New Quote then only draws from that category.
4. Tap the heart to save a quote; visit the **Favorites** tab to review or remove saved quotes.
5. Use the copy icon to copy the quote + author, or the share icon to open your device's native share sheet (falls back to copying if sharing isn't supported).

## License

Built for educational/project use.

# FLIP — Next-Generation Flashcard Learning Studio

FLIP is a lightweight, zero-framework, single-page flashcard quiz and active recall studio built with HTML5, CSS3, and Vanilla JavaScript. Designed with a deep obsidian frosted-glass interface, warm ivory typography, and electric lime accents, FLIP stores all decks, cards, study sessions, and analytics locally in your browser via `LocalStorage`.

---

## Features

- **Home / Dashboard**
  - Live metrics for Total Flashcards, Total Decks, Cards Mastered, and Study Progress.
  - Interactive 3D preview card on the hero canvas.
  - Recently studied decks with quick-launch **Study** buttons.
  - 14-day study activity chart computed from real review history.
- **Immersive 3D Study Mode**
  - Smooth 3D CSS card flip (`perspective` + `rotateY(180deg)`), with automatic `prefers-reduced-motion` support.
  - Study **All Decks**, **Needs Revision**, or any individual deck.
  - Self-grading after revealing the answer: **Got it** or **Need to revise**.
  - **Shuffle** (Fisher-Yates), **Restart**, **Previous / Next** navigation, progress bar, and Session Complete summary.
  - Full keyboard shortcuts: `Space` (flip), `←` (previous), `→` (next).
  - **Refresh resilience**: active study session, card order, flip state, and tallies persist in `LocalStorage`.
- **Flashcard Management**
  - Create, edit, and delete flashcards with inline validation and character counters.
  - Quick inline deck creation directly inside the card editor.
  - Real-time search across questions, answers, and deck names, plus Deck and Mastery Status filters.
- **Deck Management**
  - Create, rename, color-tag, and delete decks (with confirmation dialogs for destructive actions).
  - View card counts and mastery percentages per deck.
  - Includes 3 removable starter decks on first visit.
- **Progress & Statistics**
  - Live calculations for Total Cards Studied, Mastered Cards, Cards Needing Revision, Sessions Completed, Overall Progress, Mastery Distribution, 14-Day Review Volume, and Deck Breakdown.
  - One-click **Revise Weak Cards** and **Reset Progress** (with confirmation).

---

## Tech Stack

- **HTML5** — Semantic SPA layout and accessible dialogs
- **CSS3** — Custom properties, frosted glass surfaces (`backdrop-filter`), CSS Grid/Flexbox, 3D transforms, responsive breakpoints
- **Vanilla JavaScript** — Modular IIFE architecture (`FlipStorage`, `FlipStore`, `FlipApp`)
- **LocalStorage** — Client-side persistence across reloads
- **Icons & Fonts** — Lucide Icons (with built-in SVG fallbacks for offline use), `Space Grotesk`, `DM Sans`, and `JetBrains Mono`

---

## Project Structure

```text
FLIPCARD-APP/
  index.html          # Single-page application markup and modals
  css/
    style.css         # Obsidian & frosted-glass design system, 3D card styles, responsive rules
  js/
    storage.js        # LocalStorage wrapper, schema normalization, and first-time seed data
    flashcards.js     # Deck/card CRUD, study session engine, and live analytics
    app.js            # UI rendering, event delegation, keyboard shortcuts, and toast/modal controllers
  assets/
    logo.svg          # Custom geometric FLIP logo
  README.md           # Project documentation
  .gitignore          # Ignored OS/IDE files
```

---

## Setup & Running Locally

No build tools or package installation required.

### Option 1: Open directly
Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Run with a local HTTP server (recommended)
```bash
cd FLIPCARD-APP
python -m http.server 4173
```
Then visit `http://localhost:4173`.

---

## Usage Guide

1. **Explore or Customize Starter Decks**: Open **Decks** to rename, recolor, delete, or create new decks.
2. **Add Cards**: Click **New Card** in the header (or inside **Cards**), select a deck, and enter a question and answer.
3. **Study**: Click **Start Learning** (or open **Study**), pick a deck scope, press `Space` or click the card to reveal the answer, then mark **Got it** or **Need to revise**.
4. **Track Retention**: Check **Home** or **Stats** to monitor mastery breakdown, deck progress, and daily review volume.

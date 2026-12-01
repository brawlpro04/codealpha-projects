/**
 * app.js
 * Wires up QUOTELY's UI to the quote collection and storage layer.
 */

(function () {
  "use strict";

  // ---------- State ----------
  let activeCategory = "All";
  let currentQuote = null;
  let currentView = "home"; // "home" | "favorites"
  let toastTimer = null;

  // ---------- DOM ----------
  const el = {
    quoteText: document.getElementById("quoteText"),
    quoteAuthor: document.getElementById("quoteAuthor"),
    quoteCategory: document.getElementById("quoteCategory"),
    quoteCard: document.getElementById("quoteCard"),
    newQuoteBtn: document.getElementById("newQuoteBtn"),
    favoriteBtn: document.getElementById("favoriteBtn"),
    copyBtn: document.getElementById("copyBtn"),
    shareBtn: document.getElementById("shareBtn"),
    filters: document.getElementById("filters"),
    toast: document.getElementById("toast"),
    collectionCount: document.getElementById("collectionCount"),
    navHome: document.getElementById("navHome"),
    navFavorites: document.getElementById("navFavorites"),
    themeToggle: document.getElementById("themeToggle"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    homeView: document.getElementById("homeView"),
    favoritesView: document.getElementById("favoritesView"),
    favoritesGrid: document.getElementById("favoritesGrid"),
    favoritesEmpty: document.getElementById("favoritesEmpty"),
  };

  // ---------- Helpers ----------
  function quotesForCategory(category) {
    if (category === "All") return QUOTES;
    return QUOTES.filter((q) => q.category === category);
  }

  function pickRandomQuote(excludeQuote) {
    const pool = quotesForCategory(activeCategory);
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];

    let next = pool[Math.floor(Math.random() * pool.length)];
    // Avoid immediately repeating the previous quote when another exists.
    let guard = 0;
    while (
      excludeQuote &&
      next.text === excludeQuote.text &&
      next.author === excludeQuote.author &&
      guard < 20
    ) {
      next = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    return next;
  }

  function renderQuote(quote) {
    if (!quote) {
      el.quoteText.textContent = "No quotes in this category yet.";
      el.quoteAuthor.textContent = "";
      el.quoteCategory.textContent = "";
      return;
    }
    currentQuote = quote;
    el.quoteText.textContent = quote.text;
    el.quoteAuthor.textContent = quote.author;
    el.quoteCategory.textContent = quote.category;

    el.quoteCard.classList.remove("quote-fade");
    // Force reflow so the animation can replay.
    void el.quoteCard.offsetWidth;
    el.quoteCard.classList.add("quote-fade");

    syncFavoriteButton();
  }

  function showNewQuote() {
    const next = pickRandomQuote(currentQuote);
    renderQuote(next);
  }

  function syncFavoriteButton() {
    if (!currentQuote) return;
    const favorites = Storage.getFavorites();
    const liked = Storage.isFavorite(favorites, currentQuote);
    el.favoriteBtn.classList.toggle("liked", liked);
    el.favoriteBtn.setAttribute("aria-pressed", String(liked));
    el.favoriteBtn.querySelector("svg").setAttribute(
      "fill",
      liked ? "currentColor" : "none"
    );
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1800);
  }

  function renderFavorites() {
    const favorites = Storage.getFavorites();
    el.favoritesGrid.innerHTML = "";

    if (favorites.length === 0) {
      el.favoritesEmpty.style.display = "block";
      el.favoritesGrid.style.display = "none";
      return;
    }

    el.favoritesEmpty.style.display = "none";
    el.favoritesGrid.style.display = "grid";

    favorites.forEach((fav) => {
      const card = document.createElement("div");
      card.className = "fav-card glass";
      card.innerHTML = `
        <p>&ldquo;${escapeHTML(fav.text)}&rdquo;</p>
        <div class="fav-meta">
          <span class="fav-author">${escapeHTML(fav.author)}</span>
          <button class="fav-remove" aria-label="Remove from favorites">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
          </button>
        </div>
      `;
      card.querySelector(".fav-remove").addEventListener("click", () => {
        Storage.removeFavorite(fav);
        renderFavorites();
        syncFavoriteButton();
      });
      el.favoritesGrid.appendChild(card);
    });
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function setView(view) {
    currentView = view;
    el.homeView.classList.toggle("active", view === "home");
    el.favoritesView.classList.toggle("active", view === "favorites");
    el.navHome.classList.toggle("active", view === "home");
    el.navFavorites.classList.toggle("active", view === "favorites");
    if (view === "favorites") renderFavorites();
  }

  // ---------- Theme ----------
  const THEME_KEY = "quotely.theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    el.themeToggle.setAttribute("aria-pressed", String(isDark));
    el.themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    el.themeIconSun.style.display = isDark ? "none" : "block";
    el.themeIconMoon.style.display = isDark ? "block" : "none";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      console.error("QUOTELY: could not save theme preference", err);
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (err) {
      console.error("QUOTELY: could not read theme preference", err);
    }
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  el.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Event wiring ----------
  el.newQuoteBtn.addEventListener("click", showNewQuote);

  el.favoriteBtn.addEventListener("click", () => {
    if (!currentQuote) return;
    const favorites = Storage.getFavorites();
    if (Storage.isFavorite(favorites, currentQuote)) {
      Storage.removeFavorite(currentQuote);
      showToast("Removed from favorites");
    } else {
      Storage.addFavorite(currentQuote);
      showToast("Added to favorites");
    }
    syncFavoriteButton();
  });

  el.copyBtn.addEventListener("click", async () => {
    if (!currentQuote) return;
    const text = `"${currentQuote.text}" — ${currentQuote.author}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied!");
    } catch (err) {
      console.error("QUOTELY: clipboard write failed", err);
      showToast("Could not copy — try selecting the text manually");
    }
  });

  el.shareBtn.addEventListener("click", async () => {
    if (!currentQuote) return;
    const shareText = `"${currentQuote.text}" — ${currentQuote.author}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText, title: "QUOTELY" });
      } catch (err) {
        // User cancelled the share sheet — not an error worth surfacing.
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast("Link unavailable — quote copied instead");
      } catch (err) {
        console.error("QUOTELY: share fallback failed", err);
      }
    }
  });

  el.filters.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    activeCategory = chip.dataset.category;
    [...el.filters.children].forEach((c) =>
      c.classList.toggle("active", c === chip)
    );
    showNewQuote();
  });

  el.navHome.addEventListener("click", () => setView("home"));
  el.navFavorites.addEventListener("click", () => setView("favorites"));

  // ---------- Init ----------
  function init() {
    initTheme();
    el.collectionCount.innerHTML = `<strong>${QUOTES.length}</strong> quotes`;
    renderQuote(pickRandomQuote(null));
    setView("home");
  }

  document.addEventListener("DOMContentLoaded", init);
})();

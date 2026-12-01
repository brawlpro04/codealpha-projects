/**
 * storage.js
 * Thin wrapper around LocalStorage for favorite quotes.
 * Keeps app.js from touching localStorage directly.
 */

const STORAGE_KEY = "quotely.favorites";

const Storage = {
  getFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.error("QUOTELY: could not read favorites", err);
      return [];
    }
  },

  saveFavorites(favorites) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      return true;
    } catch (err) {
      console.error("QUOTELY: could not save favorites", err);
      return false;
    }
  },

  isFavorite(favorites, quote) {
    return favorites.some(
      (f) => f.text === quote.text && f.author === quote.author
    );
  },

  addFavorite(quote) {
    const favorites = Storage.getFavorites();
    if (!Storage.isFavorite(favorites, quote)) {
      favorites.unshift(quote);
      Storage.saveFavorites(favorites);
    }
    return favorites;
  },

  removeFavorite(quote) {
    const favorites = Storage.getFavorites().filter(
      (f) => !(f.text === quote.text && f.author === quote.author)
    );
    Storage.saveFavorites(favorites);
    return favorites;
  },
};

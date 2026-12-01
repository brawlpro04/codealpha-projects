/**
 * FLIP — LocalStorage Persistence Layer
 * Handles safe serialization, schema defaults, date keys, and first-time seed data.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'flip_app_state_v1';

  /**
   * Generate a compact unique identifier.
   * @param {string} prefix
   * @returns {string}
   */
  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  /**
   * Format a Date object into local YYYY-MM-DD key.
   * @param {Date} date
   * @returns {string}
   */
  function toDateKey(date) {
    const d = date instanceof Date ? date : new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  /**
   * Return an ordered array of the last N days (oldest to today).
   * @param {number} count
   * @returns {Array<{ key: string, label: string, isToday: boolean }>}
   */
  function getRecentDateKeys(count) {
    const days = [];
    const now = new Date();
    const today = toDateKey(now);
    const weekdayFmt = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      days.push({
        key: key,
        label: weekdayFmt[d.getDay()],
        isToday: key === today
      });
    }
    return days;
  }

  /**
   * Build starter decks and cards for first-time visitors.
   * Users can edit or delete any of these at any time.
   */
  function createSeedState() {
    const now = Date.now();
    const deck1 = 'deck_system_design';
    const deck2 = 'deck_cognitive_science';
    const deck3 = 'deck_web_engineering';

    return {
      version: 1,
      activeView: 'home',
      decks: [
        {
          id: deck1,
          name: 'System Design & Architecture',
          description: 'Core scalability, reliability, and distributed systems principles.',
          color: '#D6FF62',
          createdAt: now - 3600000 * 3,
          lastStudiedAt: null
        },
        {
          id: deck2,
          name: 'Cognitive Science & Learning',
          description: 'Evidence-based memory and active recall techniques.',
          color: '#68D8FF',
          createdAt: now - 3600000 * 2,
          lastStudiedAt: null
        },
        {
          id: deck3,
          name: 'Modern Web Engineering',
          description: 'Browser internals, performance, and client-side architecture.',
          color: '#B69EFF',
          createdAt: now - 3600000,
          lastStudiedAt: null
        }
      ],
      cards: [
        {
          id: 'card_sd_1',
          deckId: deck1,
          question: 'What does the CAP theorem state for distributed data stores?',
          answer: 'During a network partition (P), a distributed system must choose between Consistency (every read receives the most recent write) and Availability (every request receives a non-error response).',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 50000,
          lastReviewedAt: null
        },
        {
          id: 'card_sd_2',
          deckId: deck1,
          question: 'Why is Consistent Hashing used in distributed caches?',
          answer: 'It maps both nodes and keys onto a hash ring so adding or removing a node only remaps roughly 1/N of the keys instead of invalidating almost the entire cache.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 49000,
          lastReviewedAt: null
        },
        {
          id: 'card_sd_3',
          deckId: deck1,
          question: 'What makes an API endpoint idempotent?',
          answer: 'Repeating the exact same request multiple times produces the same server state as executing it once (for example, using an Idempotency-Key header on payment charges).',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 48000,
          lastReviewedAt: null
        },
        {
          id: 'card_sd_4',
          deckId: deck1,
          question: 'How does Write-Through caching differ from Write-Back caching?',
          answer: 'Write-Through updates the cache and database synchronously together for consistency; Write-Back updates the cache first and flushes to the database asynchronously for lower write latency.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 47000,
          lastReviewedAt: null
        },
        {
          id: 'card_cs_1',
          deckId: deck2,
          question: 'Why does Active Recall outperform passive re-reading?',
          answer: 'Actively retrieving a concept from memory strengthens neural pathways, surfaces blind spots immediately, and builds durable recall cues.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 46000,
          lastReviewedAt: null
        },
        {
          id: 'card_cs_2',
          deckId: deck2,
          question: 'What is the Spacing Effect in memory formation?',
          answer: 'Reviewing information across expanding time intervals yields significantly stronger long-term retention than massed cramming in a single session.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 45000,
          lastReviewedAt: null
        },
        {
          id: 'card_cs_3',
          deckId: deck2,
          question: 'How does Interleaving improve problem-solving transfer?',
          answer: 'Mixing related topics during practice forces the brain to identify which strategy applies to each problem, rather than relying on repetitive muscle memory.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 44000,
          lastReviewedAt: null
        },
        {
          id: 'card_web_1',
          deckId: deck3,
          question: 'What is the execution order of microtasks vs macrotasks in the JS Event Loop?',
          answer: 'After each macrotask (such as setTimeout or UI events) finishes and the call stack empties, the runtime drains the entire microtask queue (Promises, queueMicrotask) before painting or running the next macrotask.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 43000,
          lastReviewedAt: null
        },
        {
          id: 'card_web_2',
          deckId: deck3,
          question: 'What is the difference between Debouncing and Throttling?',
          answer: 'Debouncing delays execution until a pause after the last event (great for search inputs), while Throttling enforces a maximum execution frequency at regular intervals (great for scroll/resize handlers).',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 42000,
          lastReviewedAt: null
        },
        {
          id: 'card_web_3',
          deckId: deck3,
          question: 'When should you prefer IndexedDB over LocalStorage?',
          answer: 'Use IndexedDB for large structured datasets, binary blobs, or asynchronous queries; LocalStorage is synchronous, string-only, and typically capped around 5 MB.',
          status: 'unstudied',
          correctCount: 0,
          reviseCount: 0,
          createdAt: now - 41000,
          lastReviewedAt: null
        }
      ],
      stats: {
        totalReviews: 0,
        sessionsCompleted: 0,
        activityLog: {}
      },
      studySession: null
    };
  }

  /**
   * Ensure loaded data conforms to the expected shape without crashing on stale keys.
   * @param {object} parsed
   * @returns {object}
   */
  function normalizeState(parsed) {
    const base = {
      version: 1,
      activeView: 'home',
      decks: [],
      cards: [],
      stats: {
        totalReviews: 0,
        sessionsCompleted: 0,
        activityLog: {}
      },
      studySession: null
    };

    if (!parsed || typeof parsed !== 'object') return base;

    base.activeView = typeof parsed.activeView === 'string' ? parsed.activeView : 'home';
    base.decks = Array.isArray(parsed.decks) ? parsed.decks : [];
    base.cards = Array.isArray(parsed.cards) ? parsed.cards : [];

    if (parsed.stats && typeof parsed.stats === 'object') {
      base.stats.totalReviews = Number(parsed.stats.totalReviews) || 0;
      base.stats.sessionsCompleted = Number(parsed.stats.sessionsCompleted) || 0;
      base.stats.activityLog =
        parsed.stats.activityLog && typeof parsed.stats.activityLog === 'object'
          ? parsed.stats.activityLog
          : {};
    }

    if (parsed.studySession && typeof parsed.studySession === 'object') {
      base.studySession = parsed.studySession;
    }

    return base;
  }

  /**
   * Load application state from LocalStorage or initialize starter data on first visit.
   * @returns {object}
   */
  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      console.warn('FLIP Storage load fallback:', err);
      return createSeedState();
    }
  }

  /**
   * Persist application state to LocalStorage safely.
   * @param {object} state
   * @returns {boolean}
   */
  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.error('FLIP Storage save failed:', err);
      return false;
    }
  }

  global.FlipStorage = {
    STORAGE_KEY: STORAGE_KEY,
    uid: uid,
    toDateKey: toDateKey,
    getRecentDateKeys: getRecentDateKeys,
    loadState: loadState,
    saveState: saveState
  };
})(window);

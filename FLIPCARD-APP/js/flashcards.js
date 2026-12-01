/**
 * FLIP — Domain Store & Flashcard Engine
 * Manages decks, flashcards, search/filtering, study sessions, and live analytics.
 */
(function (global) {
  'use strict';

  var Storage = global.FlipStorage;
  var state = Storage.loadState();

  function persist() {
    Storage.saveState(state);
  }

  /**
   * Fisher-Yates unbiased shuffle on a copy of an array.
   * @param {Array} list
   * @returns {Array}
   */
  function shuffleArray(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* --------------------------------------------------------------------------
     Navigation State
     -------------------------------------------------------------------------- */
  function getActiveView() {
    return state.activeView || 'home';
  }

  function setActiveView(viewName) {
    var allowed = ['home', 'study', 'cards', 'decks', 'stats'];
    state.activeView = allowed.indexOf(viewName) !== -1 ? viewName : 'home';
    persist();
  }

  /* --------------------------------------------------------------------------
     Deck Management
     -------------------------------------------------------------------------- */
  function getDecks() {
    return state.decks.slice();
  }

  function getDeckById(deckId) {
    return state.decks.find(function (d) { return d.id === deckId; }) || null;
  }

  function getDecksWithStats() {
    return state.decks.map(function (deck) {
      var deckCards = state.cards.filter(function (c) { return c.deckId === deck.id; });
      var mastered = deckCards.filter(function (c) { return c.status === 'mastered'; }).length;
      var revise = deckCards.filter(function (c) { return c.status === 'revise'; }).length;
      var total = deckCards.length;
      var progressPct = total > 0 ? Math.round((mastered / total) * 100) : 0;

      return {
        id: deck.id,
        name: deck.name,
        description: deck.description || '',
        color: deck.color || '#D6FF62',
        createdAt: deck.createdAt,
        lastStudiedAt: deck.lastStudiedAt,
        cardCount: total,
        masteredCount: mastered,
        reviseCount: revise,
        progressPct: progressPct
      };
    });
  }

  function getRecentDecks(limit) {
    var enriched = getDecksWithStats();
    enriched.sort(function (a, b) {
      var aTime = a.lastStudiedAt || 0;
      var bTime = b.lastStudiedAt || 0;
      if (bTime !== aTime) return bTime - aTime;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return enriched.slice(0, limit || 4);
  }

  function createDeck(payload) {
    var name = (payload.name || '').trim();
    var description = (payload.description || '').trim();
    var color = payload.color || '#D6FF62';

    if (!name) {
      return { ok: false, error: 'Deck name cannot be empty.' };
    }

    var duplicate = state.decks.some(function (d) {
      return d.name.trim().toLowerCase() === name.toLowerCase();
    });
    if (duplicate) {
      return { ok: false, error: 'A deck with this name already exists.' };
    }

    var deck = {
      id: Storage.uid('deck'),
      name: name,
      description: description,
      color: color,
      createdAt: Date.now(),
      lastStudiedAt: null
    };

    state.decks.unshift(deck);
    persist();
    return { ok: true, deck: deck };
  }

  function updateDeck(deckId, payload) {
    var deck = getDeckById(deckId);
    if (!deck) return { ok: false, error: 'Deck not found.' };

    var name = (payload.name || '').trim();
    var description = (payload.description || '').trim();
    var color = payload.color || deck.color || '#D6FF62';

    if (!name) {
      return { ok: false, error: 'Deck name cannot be empty.' };
    }

    var duplicate = state.decks.some(function (d) {
      return d.id !== deckId && d.name.trim().toLowerCase() === name.toLowerCase();
    });
    if (duplicate) {
      return { ok: false, error: 'Another deck already uses this name.' };
    }

    deck.name = name;
    deck.description = description;
    deck.color = color;
    persist();
    return { ok: true, deck: deck };
  }

  function deleteDeck(deckId) {
    var existing = getDeckById(deckId);
    if (!existing) return { ok: false, error: 'Deck not found.' };

    var removedCardsCount = state.cards.filter(function (c) { return c.deckId === deckId; }).length;
    state.decks = state.decks.filter(function (d) { return d.id !== deckId; });
    state.cards = state.cards.filter(function (c) { return c.deckId !== deckId; });

    if (state.studySession && state.studySession.deckId === deckId) {
      state.studySession.deckId = 'all';
    }
    syncSessionWithCards();
    persist();
    return { ok: true, removedCardsCount: removedCardsCount, deckName: existing.name };
  }

  /* --------------------------------------------------------------------------
     Flashcard Management
     -------------------------------------------------------------------------- */
  function getCards() {
    return state.cards.slice();
  }

  function getCardById(cardId) {
    return state.cards.find(function (c) { return c.id === cardId; }) || null;
  }

  function getFilteredCards(filters) {
    var query = ((filters && filters.query) || '').trim().toLowerCase();
    var deckId = (filters && filters.deckId) || 'all';
    var status = (filters && filters.status) || 'all';

    return state.cards.filter(function (card) {
      if (deckId !== 'all' && card.deckId !== deckId) return false;
      if (status !== 'all' && card.status !== status) return false;

      if (query) {
        var deck = getDeckById(card.deckId);
        var deckName = deck ? deck.name.toLowerCase() : '';
        var qMatch = card.question.toLowerCase().indexOf(query) !== -1;
        var aMatch = card.answer.toLowerCase().indexOf(query) !== -1;
        var dMatch = deckName.indexOf(query) !== -1;
        if (!qMatch && !aMatch && !dMatch) return false;
      }

      return true;
    });
  }

  function createCard(payload) {
    var deckId = payload.deckId;
    var question = (payload.question || '').trim();
    var answer = (payload.answer || '').trim();
    var errors = {};

    if (!deckId || !getDeckById(deckId)) {
      errors.deckId = 'Please select a valid deck.';
    }
    if (!question) {
      errors.question = 'Please enter a question for the front of the card.';
    }
    if (!answer) {
      errors.answer = 'Please enter an answer for the back of the card.';
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors: errors };
    }

    var card = {
      id: Storage.uid('card'),
      deckId: deckId,
      question: question,
      answer: answer,
      status: 'unstudied',
      correctCount: 0,
      reviseCount: 0,
      createdAt: Date.now(),
      lastReviewedAt: null
    };

    state.cards.unshift(card);

    // If a study session is active and not finished, include the newly added matching card
    if (state.studySession && !state.studySession.completed) {
      var scope = state.studySession.deckId;
      if (scope === 'all' || scope === deckId) {
        state.studySession.cardIds.push(card.id);
      }
    }

    persist();
    return { ok: true, card: card };
  }

  function updateCard(cardId, payload) {
    var card = getCardById(cardId);
    if (!card) return { ok: false, errors: { general: 'Card not found.' } };

    var deckId = payload.deckId;
    var question = (payload.question || '').trim();
    var answer = (payload.answer || '').trim();
    var errors = {};

    if (!deckId || !getDeckById(deckId)) {
      errors.deckId = 'Please select a valid deck.';
    }
    if (!question) {
      errors.question = 'Question cannot be empty.';
    }
    if (!answer) {
      errors.answer = 'Answer cannot be empty.';
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors: errors };
    }

    card.deckId = deckId;
    card.question = question;
    card.answer = answer;
    syncSessionWithCards();
    persist();
    return { ok: true, card: card };
  }

  function deleteCard(cardId) {
    var existing = getCardById(cardId);
    if (!existing) return { ok: false };

    state.cards = state.cards.filter(function (c) { return c.id !== cardId; });
    syncSessionWithCards();
    persist();
    return { ok: true };
  }

  /* --------------------------------------------------------------------------
     Study Session Engine
     -------------------------------------------------------------------------- */
  function getMatchingCardsForScope(scope) {
    if (scope === 'all') {
      return state.cards.slice();
    }
    if (scope === 'revise') {
      return state.cards.filter(function (c) { return c.status === 'revise'; });
    }
    return state.cards.filter(function (c) { return c.deckId === scope; });
  }

  function startSession(scope, options) {
    var targetScope = scope || 'all';
    if (targetScope !== 'all' && targetScope !== 'revise' && !getDeckById(targetScope)) {
      targetScope = 'all';
    }

    var matching = getMatchingCardsForScope(targetScope);
    var ids = matching.map(function (c) { return c.id; });
    var isShuffled = Boolean(options && options.shuffle);

    if (isShuffled && ids.length > 1) {
      ids = shuffleArray(ids);
    }

    state.studySession = {
      deckId: targetScope,
      cardIds: ids,
      currentIndex: 0,
      isFlipped: false,
      shuffled: isShuffled,
      sessionResults: {},
      completed: false,
      sessionCounted: false,
      startedAt: Date.now()
    };

    persist();
    return state.studySession;
  }

  function syncSessionWithCards() {
    var session = state.studySession;
    if (!session) return null;

    if (session.deckId !== 'all' && session.deckId !== 'revise' && !getDeckById(session.deckId)) {
      session.deckId = 'all';
    }

    var validCardMap = {};
    state.cards.forEach(function (c) {
      validCardMap[c.id] = c;
    });

    session.cardIds = (session.cardIds || []).filter(function (id) {
      var card = validCardMap[id];
      if (!card) return false;
      if (session.deckId !== 'all' && session.deckId !== 'revise') {
        return card.deckId === session.deckId;
      }
      return true;
    });

    // If user had an empty session and later added cards, populate automatically
    if (session.cardIds.length === 0) {
      var fresh = getMatchingCardsForScope(session.deckId);
      if (fresh.length > 0) {
        session.cardIds = fresh.map(function (c) { return c.id; });
        session.currentIndex = 0;
        session.isFlipped = false;
        session.completed = false;
      } else {
        session.currentIndex = 0;
        session.isFlipped = false;
        session.completed = false;
      }
    } else if (session.currentIndex >= session.cardIds.length) {
      session.currentIndex = Math.max(0, session.cardIds.length - 1);
      session.isFlipped = false;
    }

    return session;
  }

  function getCurrentSession() {
    if (!state.studySession) {
      return startSession('all', { shuffle: false });
    }
    syncSessionWithCards();
    return state.studySession;
  }

  function getCurrentStudyCard() {
    var session = getCurrentSession();
    if (!session || session.cardIds.length === 0) return null;
    var cardId = session.cardIds[session.currentIndex];
    return getCardById(cardId);
  }

  function flipCard(forceValue) {
    var session = getCurrentSession();
    if (!session || session.cardIds.length === 0 || session.completed) return false;
    session.isFlipped = typeof forceValue === 'boolean' ? forceValue : !session.isFlipped;
    persist();
    return session.isFlipped;
  }

  function nextCard() {
    var session = getCurrentSession();
    if (!session || session.cardIds.length <= 1) return false;
    if (session.currentIndex < session.cardIds.length - 1) {
      session.currentIndex += 1;
      session.isFlipped = false;
      persist();
      return true;
    }
    return false;
  }

  function prevCard() {
    var session = getCurrentSession();
    if (!session || session.cardIds.length <= 1) return false;
    if (session.currentIndex > 0) {
      session.currentIndex -= 1;
      session.isFlipped = false;
      persist();
      return true;
    }
    return false;
  }

  function shuffleSession() {
    var session = getCurrentSession();
    var scope = session ? session.deckId : 'all';
    return startSession(scope, { shuffle: true });
  }

  function restartSession() {
    var session = getCurrentSession();
    var scope = session ? session.deckId : 'all';
    return startSession(scope, { shuffle: false });
  }

  function rateCard(outcome) {
    var session = getCurrentSession();
    if (!session || session.cardIds.length === 0) return null;

    var card = getCurrentStudyCard();
    if (!card) return null;

    var normalized = outcome === 'mastered' ? 'mastered' : 'revise';
    card.status = normalized;
    card.lastReviewedAt = Date.now();

    if (normalized === 'mastered') {
      card.correctCount = (card.correctCount || 0) + 1;
    } else {
      card.reviseCount = (card.reviseCount || 0) + 1;
    }

    var deck = getDeckById(card.deckId);
    if (deck) {
      deck.lastStudiedAt = Date.now();
    }

    // Track real review telemetry
    state.stats.totalReviews = (state.stats.totalReviews || 0) + 1;
    var todayKey = Storage.toDateKey(new Date());
    state.stats.activityLog[todayKey] = (state.stats.activityLog[todayKey] || 0) + 1;

    session.sessionResults[card.id] = normalized;

    var isLastCard = session.currentIndex >= session.cardIds.length - 1;
    if (isLastCard) {
      session.completed = true;
      session.isFlipped = false;
      if (!session.sessionCounted) {
        state.stats.sessionsCompleted = (state.stats.sessionsCompleted || 0) + 1;
        session.sessionCounted = true;
      }
    } else {
      session.currentIndex += 1;
      session.isFlipped = false;
    }

    persist();
    return {
      completed: session.completed,
      outcome: normalized,
      card: card
    };
  }

  function getSessionProgress() {
    var session = getCurrentSession();
    var total = session.cardIds.length;
    var results = session.sessionResults || {};
    var gotItCount = 0;
    var reviseCount = 0;

    session.cardIds.forEach(function (id) {
      if (results[id] === 'mastered') gotItCount += 1;
      else if (results[id] === 'revise') reviseCount += 1;
    });

    var answeredCount = gotItCount + reviseCount;
    var accuracyPct = answeredCount > 0 ? Math.round((gotItCount / answeredCount) * 100) : 0;
    var positionPct = total > 0
      ? Math.round(((session.completed ? total : session.currentIndex + 1) / total) * 100)
      : 0;

    return {
      total: total,
      currentNumber: total > 0 ? session.currentIndex + 1 : 0,
      gotItCount: gotItCount,
      reviseCount: reviseCount,
      answeredCount: answeredCount,
      accuracyPct: accuracyPct,
      positionPct: positionPct
    };
  }

  /* --------------------------------------------------------------------------
     Analytics & Progress Summary
     -------------------------------------------------------------------------- */
  function getSummaryStats() {
    var totalCards = state.cards.length;
    var totalDecks = state.decks.length;
    var masteredCount = 0;
    var reviseCount = 0;
    var unstudiedCount = 0;
    var uniqueStudiedCount = 0;

    state.cards.forEach(function (card) {
      if (card.status === 'mastered') {
        masteredCount += 1;
        uniqueStudiedCount += 1;
      } else if (card.status === 'revise') {
        reviseCount += 1;
        uniqueStudiedCount += 1;
      } else {
        unstudiedCount += 1;
      }
    });

    var progressPct = totalCards > 0 ? Math.round((masteredCount / totalCards) * 100) : 0;

    return {
      totalCards: totalCards,
      totalDecks: totalDecks,
      masteredCount: masteredCount,
      reviseCount: reviseCount,
      unstudiedCount: unstudiedCount,
      uniqueStudiedCount: uniqueStudiedCount,
      totalReviews: state.stats.totalReviews || 0,
      sessionsCompleted: state.stats.sessionsCompleted || 0,
      progressPct: progressPct
    };
  }

  function getActivitySeries(daysCount) {
    var days = Storage.getRecentDateKeys(daysCount || 14);
    var log = state.stats.activityLog || {};
    var maxCount = 0;
    var totalInWindow = 0;
    var activeDays = 0;

    var series = days.map(function (d) {
      var count = Number(log[d.key]) || 0;
      if (count > maxCount) maxCount = count;
      if (count > 0) activeDays += 1;
      totalInWindow += count;
      return {
        key: d.key,
        label: d.label,
        isToday: d.isToday,
        count: count
      };
    });

    return {
      days: series,
      maxCount: maxCount,
      totalInWindow: totalInWindow,
      todayCount: series.length ? series[series.length - 1].count : 0,
      activeDays: activeDays
    };
  }

  function resetProgress() {
    state.cards.forEach(function (card) {
      card.status = 'unstudied';
      card.correctCount = 0;
      card.reviseCount = 0;
      card.lastReviewedAt = null;
    });
    state.decks.forEach(function (deck) {
      deck.lastStudiedAt = null;
    });
    state.stats = {
      totalReviews: 0,
      sessionsCompleted: 0,
      activityLog: {}
    };
    state.studySession = null;
    persist();
  }

  global.FlipStore = {
    getActiveView: getActiveView,
    setActiveView: setActiveView,
    getDecks: getDecks,
    getDeckById: getDeckById,
    getDecksWithStats: getDecksWithStats,
    getRecentDecks: getRecentDecks,
    createDeck: createDeck,
    updateDeck: updateDeck,
    deleteDeck: deleteDeck,
    getCards: getCards,
    getCardById: getCardById,
    getFilteredCards: getFilteredCards,
    createCard: createCard,
    updateCard: updateCard,
    deleteCard: deleteCard,
    getCurrentSession: getCurrentSession,
    getCurrentStudyCard: getCurrentStudyCard,
    startSession: startSession,
    flipCard: flipCard,
    nextCard: nextCard,
    prevCard: prevCard,
    shuffleSession: shuffleSession,
    restartSession: restartSession,
    rateCard: rateCard,
    getSessionProgress: getSessionProgress,
    getSummaryStats: getSummaryStats,
    getActivitySeries: getActivitySeries,
    resetProgress: resetProgress
  };
})(window);

/**
 * FLIP — Application Controller & UI Renderer
 * Connects DOM interactions, keyboard shortcuts, modals, and live view updates to FlipStore.
 */
(function (global, document) {
  'use strict';

  var Store = global.FlipStore;

  // Fallback Lucide-compatible SVG paths if offline/CDN unavailable
  var ICON_PATHS = {
    'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'layers': '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    'square-stack': '<path d="M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"/><path d="M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"/><rect width="8" height="8" x="14" y="14" rx="2"/>',
    'folder-kanban': '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><path d="M8 10v4"/><path d="M12 10v2"/><path d="M16 10v6"/>',
    'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'rotate-cw': '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'shuffle': '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'award': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'folder-plus': '<path d="M12 10v6"/><path d="M9 13h6"/><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'pencil': '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
    'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    'play': '<polygon points="6 3 20 12 6 21 6 3"/>'
  };

  var uiState = {
    cardsQuery: '',
    cardsDeckFilter: 'all',
    cardsStatusFilter: 'all',
    selectedDeckColor: '#D6FF62',
    confirmAction: null,
    lastFocusedElement: null
  };

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Not studied yet';
    var diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return 'Studied just now';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return 'Studied ' + diffMin + 'm ago';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return 'Studied ' + diffHr + 'h ago';
    var diffDay = Math.floor(diffHr / 24);
    return 'Studied ' + diffDay + 'd ago';
  }

  function renderIcons(root) {
    var container = root || document;
    var nodes = container.querySelectorAll('[data-icon]');

    nodes.forEach(function (el) {
      var name = el.getAttribute('data-icon');
      if (global.lucide && typeof global.lucide.createIcons === 'function') {
        el.innerHTML = '<i data-lucide="' + escapeHtml(name) + '"></i>';
      } else if (ICON_PATHS[name]) {
        el.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          ICON_PATHS[name] +
          '</svg>';
      }
    });

    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ attrs: { 'stroke-width': 2 } });
    }
  }

  function showToast(message, variant) {
    var container = document.getElementById('toast-container');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast ' + (variant === 'danger' ? 'toast--danger' : 'toast--lime');
    toast.innerHTML = '<span class="toast-dot"></span><span>' + escapeHtml(message) + '</span>';
    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 2600);
  }

  function getStatusLabel(status) {
    if (status === 'mastered') return 'Mastered';
    if (status === 'revise') return 'Needs Revision';
    return 'Unstudied';
  }

  function getStatusClass(status) {
    if (status === 'mastered') return 'status-pill status-pill--mastered';
    if (status === 'revise') return 'status-pill status-pill--revise';
    return 'status-pill';
  }

  /* --------------------------------------------------------------------------
     Navigation & View Switching
     -------------------------------------------------------------------------- */
  function navigateTo(viewName) {
    var views = ['home', 'study', 'cards', 'decks', 'stats'];
    var target = views.indexOf(viewName) !== -1 ? viewName : 'home';

    Store.setActiveView(target);

    views.forEach(function (name) {
      var section = document.getElementById('view-' + name);
      if (!section) return;
      if (name === target) {
        section.hidden = false;
      } else {
        section.hidden = true;
      }
    });

    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      if (btn.getAttribute('data-nav') === target) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });

    renderCurrentView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCurrentView(viewName) {
    var active = viewName || Store.getActiveView();
    if (active === 'home') renderHomeView();
    else if (active === 'study') renderStudyView();
    else if (active === 'cards') renderCardsView();
    else if (active === 'decks') renderDecksView();
    else if (active === 'stats') renderStatsView();
  }

  /* --------------------------------------------------------------------------
     HOME VIEW
     -------------------------------------------------------------------------- */
  function renderHomeView() {
    var summary = Store.getSummaryStats();
    var decks = Store.getRecentDecks(4);
    var activity = Store.getActivitySeries(14);
    var cards = Store.getCards();

    document.getElementById('metric-total-cards').textContent = summary.totalCards;
    document.getElementById('metric-total-cards-sub').textContent =
      summary.totalCards === 1 ? '1 card in library' : summary.totalCards + ' cards in library';

    document.getElementById('metric-total-decks').textContent = summary.totalDecks;
    document.getElementById('metric-total-decks-sub').textContent =
      summary.totalDecks === 1 ? '1 active deck' : summary.totalDecks + ' active decks';

    document.getElementById('metric-mastered-cards').textContent = summary.masteredCount;
    document.getElementById('metric-mastered-cards-sub').textContent =
      summary.reviseCount + ' needing revision';

    document.getElementById('metric-study-progress').textContent = summary.progressPct + '%';
    document.getElementById('metric-progress-bar').style.width = summary.progressPct + '%';

    var heroBadge = document.getElementById('home-hero-badge');
    if (summary.totalCards === 0) {
      heroBadge.textContent = 'Ready to build your first deck';
    } else if (summary.reviseCount > 0) {
      heroBadge.textContent = summary.reviseCount + ' cards queued for revision';
    } else {
      heroBadge.textContent = summary.totalCards + ' flashcards ready for active recall';
    }

    // Populate interactive hero showcase card with a live card if available
    var previewDeckEl = document.getElementById('preview-deck-name');
    var previewQEl = document.getElementById('preview-question');
    var previewAEl = document.getElementById('preview-answer');
    if (cards.length > 0) {
      var sample = cards[0];
      var sampleDeck = Store.getDeckById(sample.deckId);
      previewDeckEl.textContent = sampleDeck ? sampleDeck.name : 'Sample Card';
      previewQEl.textContent = sample.question;
      previewAEl.textContent = sample.answer;
    } else {
      previewDeckEl.textContent = 'Sample Preview';
      previewQEl.textContent = 'Why does active recall outperform passive re-reading?';
      previewAEl.textContent = 'Retrieving information from memory strengthens neural pathways and exposes knowledge gaps immediately.';
    }

    // Recently studied decks
    var recentContainer = document.getElementById('home-recent-decks');
    if (decks.length === 0) {
      recentContainer.innerHTML =
        '<div class="empty-card">' +
        '<p class="empty-subtitle">No decks yet. Create a deck to organize your cards.</p>' +
        '<div class="empty-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btn-home-create-deck">Create Deck</button>' +
        '</div>' +
        '</div>';
      var emptyBtn = document.getElementById('btn-home-create-deck');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', function () { openDeckModal(); });
      }
    } else {
      recentContainer.innerHTML = decks
        .map(function (deck) {
          return (
            '<div class="recent-deck-row">' +
            '<div class="recent-deck-info">' +
            '<div class="recent-deck-title">' +
            '<span class="deck-dot" style="background:' + escapeHtml(deck.color) + '"></span>' +
            '<span>' + escapeHtml(deck.name) + '</span>' +
            '</div>' +
            '<p class="recent-deck-meta">' +
            deck.cardCount + (deck.cardCount === 1 ? ' card' : ' cards') +
            ' &middot; ' + deck.progressPct + '% mastered &middot; ' +
            escapeHtml(formatRelativeTime(deck.lastStudiedAt)) +
            '</p>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-study-deck="' + escapeHtml(deck.id) + '">' +
            'Study' +
            '</button>' +
            '</div>'
          );
        })
        .join('');
    }

    // Activity chart
    renderActivityPanel(document.getElementById('home-activity-panel'), activity, summary);
    renderIcons(recentContainer);
  }

  function renderActivityPanel(targetEl, activity, summary) {
    if (!targetEl) return;
    var maxVal = Math.max(activity.maxCount, 1);

    var barsHtml = activity.days
      .map(function (day) {
        var heightPct = day.count > 0 ? Math.max(14, Math.round((day.count / maxVal) * 100)) : 5;
        var classes = 'activity-bar-fill' + (day.count > 0 ? ' has-activity' : '') + (day.isToday ? ' is-today' : '');
        return (
          '<div class="activity-bar-col" title="' + escapeHtml(day.key + ': ' + day.count + ' reviews') + '">' +
          '<div class="activity-bar-track">' +
          '<div class="' + classes + '" style="height:' + heightPct + '%"></div>' +
          '</div>' +
          '<span class="activity-bar-day">' + escapeHtml(day.label) + '</span>' +
          '</div>'
        );
      })
      .join('');

    targetEl.innerHTML =
      '<div class="activity-summary-row">' +
      '<div class="activity-stat-item">' +
      '<span class="activity-stat-val">' + activity.todayCount + '</span>' +
      '<span class="activity-stat-lbl">Reviewed today</span>' +
      '</div>' +
      '<div class="activity-stat-item">' +
      '<span class="activity-stat-val">' + activity.totalInWindow + '</span>' +
      '<span class="activity-stat-lbl">Last 14 days</span>' +
      '</div>' +
      '<div class="activity-stat-item">' +
      '<span class="activity-stat-val">' + summary.sessionsCompleted + '</span>' +
      '<span class="activity-stat-lbl">Sessions finished</span>' +
      '</div>' +
      '</div>' +
      '<div class="activity-bars" aria-label="14 day study activity chart">' +
      barsHtml +
      '</div>';
  }

  /* --------------------------------------------------------------------------
     STUDY MODE VIEW
     -------------------------------------------------------------------------- */
  function populateStudyDeckSelect(selectedScope) {
    var select = document.getElementById('study-deck-select');
    var decks = Store.getDecksWithStats();
    var reviseCount = Store.getSummaryStats().reviseCount;

    var options = ['<option value="all">All Decks (' + Store.getCards().length + ')</option>'];
    if (reviseCount > 0 || selectedScope === 'revise') {
      options.push('<option value="revise">Needs Revision (' + reviseCount + ')</option>');
    }

    decks.forEach(function (deck) {
      options.push(
        '<option value="' + escapeHtml(deck.id) + '">' +
        escapeHtml(deck.name) + ' (' + deck.cardCount + ')' +
        '</option>'
      );
    });

    select.innerHTML = options.join('');
    select.value = selectedScope || 'all';
    if (select.value !== selectedScope) {
      select.value = 'all';
    }
  }

  function renderStudyView() {
    var session = Store.getCurrentSession();
    var progress = Store.getSessionProgress();
    var card = Store.getCurrentStudyCard();

    populateStudyDeckSelect(session.deckId);

    var stageEl = document.getElementById('study-stage');
    var progressWrap = document.getElementById('study-progress-wrapper');
    var emptyEl = document.getElementById('study-empty-state');
    var completeEl = document.getElementById('study-complete-state');

    var shuffleBtn = document.getElementById('btn-study-shuffle');
    var restartBtn = document.getElementById('btn-study-restart');

    // Empty state: no cards match current deck/scope
    if (!card || progress.total === 0) {
      stageEl.hidden = true;
      progressWrap.hidden = true;
      completeEl.hidden = true;
      emptyEl.hidden = false;
      shuffleBtn.disabled = true;
      restartBtn.disabled = true;

      var emptyTitle = document.getElementById('study-empty-title');
      var emptySub = document.getElementById('study-empty-subtitle');
      var switchAllBtn = document.getElementById('btn-study-empty-all');

      if (session.deckId === 'revise') {
        emptyTitle.textContent = 'No cards need revision';
        emptySub.textContent = 'Every card you have flagged for revision is now cleared. Study all decks to keep sharp.';
        switchAllBtn.hidden = false;
      } else if (session.deckId !== 'all') {
        var deck = Store.getDeckById(session.deckId);
        emptyTitle.textContent = (deck ? deck.name : 'This deck') + ' is empty';
        emptySub.textContent = 'Add flashcards to this deck or switch back to All Decks.';
        switchAllBtn.hidden = Store.getCards().length === 0;
      } else {
        emptyTitle.textContent = 'No flashcards available';
        emptySub.textContent = 'Create your first flashcard to start an active recall study session.';
        switchAllBtn.hidden = true;
      }
      return;
    }

    shuffleBtn.disabled = progress.total <= 1;
    restartBtn.disabled = false;
    progressWrap.hidden = false;

    // Progress bar & tallies
    document.getElementById('study-counter').textContent =
      'Card ' + progress.currentNumber + ' of ' + progress.total + (session.shuffled ? ' · Shuffled' : '');
    document.getElementById('study-got-count').textContent = progress.gotItCount + ' Got it';
    document.getElementById('study-revise-count').textContent = progress.reviseCount + ' Revise';
    document.getElementById('study-progress-fill').style.width = progress.positionPct + '%';
    document.getElementById('study-progress-track').setAttribute('aria-valuenow', String(progress.positionPct));

    // Session Complete Screen
    if (session.completed) {
      stageEl.hidden = true;
      emptyEl.hidden = true;
      completeEl.hidden = false;

      document.getElementById('complete-accuracy').textContent = progress.accuracyPct + '%';
      document.getElementById('complete-got-it').textContent = progress.gotItCount;
      document.getElementById('complete-revise').textContent = progress.reviseCount;
      document.getElementById('study-complete-summary').textContent =
        'You completed ' + progress.total + (progress.total === 1 ? ' card' : ' cards') + ' in this study round.';

      var reviseAgainBtn = document.getElementById('btn-complete-revise');
      reviseAgainBtn.hidden = Store.getSummaryStats().reviseCount === 0;
      return;
    }

    // Active Card Stage
    emptyEl.hidden = true;
    completeEl.hidden = true;
    stageEl.hidden = false;

    var deckObj = Store.getDeckById(card.deckId);
    var deckLabel = deckObj ? deckObj.name : 'Unassigned';

    document.getElementById('study-card-deck').textContent = deckLabel;
    document.getElementById('study-card-deck-back').textContent = deckLabel;

    var statusEl = document.getElementById('study-card-status');
    statusEl.className = getStatusClass(card.status);
    statusEl.textContent = getStatusLabel(card.status);

    document.getElementById('study-question').textContent = card.question;
    document.getElementById('study-answer').textContent = card.answer;

    var cardEl = document.getElementById('study-card');
    var ratingBar = document.getElementById('study-rating-actions');
    var flipLabel = document.getElementById('btn-study-flip-label');

    if (session.isFlipped) {
      cardEl.classList.add('is-flipped');
      ratingBar.classList.add('is-visible');
      ratingBar.setAttribute('aria-hidden', 'false');
      flipLabel.textContent = 'Show Question';
    } else {
      cardEl.classList.remove('is-flipped');
      ratingBar.classList.remove('is-visible');
      ratingBar.setAttribute('aria-hidden', 'true');
      flipLabel.textContent = 'Reveal Answer';
    }

    var prevBtn = document.getElementById('btn-study-prev');
    var nextBtn = document.getElementById('btn-study-next');
    prevBtn.disabled = progress.total <= 1 || session.currentIndex === 0;
    nextBtn.disabled = progress.total <= 1 || session.currentIndex >= progress.total - 1;
  }

  /* --------------------------------------------------------------------------
     FLASHCARD MANAGEMENT VIEW
     -------------------------------------------------------------------------- */
  function populateCardsDeckFilter() {
    var select = document.getElementById('cards-deck-filter');
    var decks = Store.getDecks();
    var opts = ['<option value="all">All Decks</option>'];
    decks.forEach(function (d) {
      opts.push('<option value="' + escapeHtml(d.id) + '">' + escapeHtml(d.name) + '</option>');
    });
    select.innerHTML = opts.join('');
    select.value = uiState.cardsDeckFilter;
    if (select.value !== uiState.cardsDeckFilter) {
      uiState.cardsDeckFilter = 'all';
      select.value = 'all';
    }
  }

  function renderCardsView() {
    populateCardsDeckFilter();

    var searchInput = document.getElementById('cards-search-input');
    var clearBtn = document.getElementById('btn-clear-search');
    searchInput.value = uiState.cardsQuery;
    clearBtn.hidden = !uiState.cardsQuery;

    document.getElementById('cards-status-filter').value = uiState.cardsStatusFilter;

    var allCards = Store.getCards();
    var filtered = Store.getFilteredCards({
      query: uiState.cardsQuery,
      deckId: uiState.cardsDeckFilter,
      status: uiState.cardsStatusFilter
    });

    var countLabel = document.getElementById('cards-results-count');
    countLabel.textContent =
      filtered.length + ' of ' + allCards.length + (allCards.length === 1 ? ' flashcard' : ' flashcards');

    var grid = document.getElementById('cards-grid');
    var emptyEl = document.getElementById('cards-empty-state');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      emptyEl.hidden = false;
      var hasActiveFilters =
        Boolean(uiState.cardsQuery.trim()) ||
        uiState.cardsDeckFilter !== 'all' ||
        uiState.cardsStatusFilter !== 'all';

      document.getElementById('cards-empty-title').textContent =
        allCards.length === 0 ? 'No flashcards yet' : 'No matching flashcards';
      document.getElementById('cards-empty-subtitle').textContent =
        allCards.length === 0
          ? 'Add your first question and answer pair to start studying.'
          : 'Try adjusting your search query or filter selections.';
      document.getElementById('btn-cards-reset-filters').hidden = !hasActiveFilters;
      return;
    }

    emptyEl.hidden = true;
    grid.innerHTML = filtered
      .map(function (card) {
        var deck = Store.getDeckById(card.deckId);
        var deckName = deck ? deck.name : 'Unassigned';
        var deckColor = deck ? deck.color : '#D6FF62';

        return (
          '<article class="flashcard-item">' +
          '<div>' +
          '<div class="flashcard-item-head">' +
          '<span class="badge badge-deck">' +
          '<span class="deck-dot" style="background:' + escapeHtml(deckColor) + '"></span>' +
          '<span>' + escapeHtml(deckName) + '</span>' +
          '</span>' +
          '<span class="' + getStatusClass(card.status) + '">' + escapeHtml(getStatusLabel(card.status)) + '</span>' +
          '</div>' +
          '<h3 class="flashcard-item-q" style="margin-top:14px">' + escapeHtml(card.question) + '</h3>' +
          '<p class="flashcard-item-a">' + escapeHtml(card.answer) + '</p>' +
          '</div>' +
          '<div class="flashcard-item-foot">' +
          '<span class="mono-tag">' + (card.correctCount || 0) + ' right &middot; ' + (card.reviseCount || 0) + ' revise</span>' +
          '<div class="flashcard-item-actions">' +
          '<button type="button" class="icon-btn" data-edit-card="' + escapeHtml(card.id) + '" aria-label="Edit flashcard" title="Edit">' +
          '<span data-icon="pencil"></span>' +
          '</button>' +
          '<button type="button" class="icon-btn icon-btn--danger" data-delete-card="' + escapeHtml(card.id) + '" aria-label="Delete flashcard" title="Delete">' +
          '<span data-icon="trash-2"></span>' +
          '</button>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    renderIcons(grid);
  }

  /* --------------------------------------------------------------------------
     DECK MANAGEMENT VIEW
     -------------------------------------------------------------------------- */
  function renderDecksView() {
    var decks = Store.getDecksWithStats();
    var grid = document.getElementById('decks-grid');
    var emptyEl = document.getElementById('decks-empty-state');

    if (decks.length === 0) {
      grid.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    grid.innerHTML = decks
      .map(function (deck) {
        return (
          '<article class="deck-card">' +
          '<div>' +
          '<div class="deck-card-top">' +
          '<div class="deck-card-title-wrap">' +
          '<span class="deck-dot" style="background:' + escapeHtml(deck.color) + '"></span>' +
          '<h3 class="deck-card-title">' + escapeHtml(deck.name) + '</h3>' +
          '</div>' +
          '<div class="flashcard-item-actions">' +
          '<button type="button" class="icon-btn" data-edit-deck="' + escapeHtml(deck.id) + '" aria-label="Rename deck" title="Rename">' +
          '<span data-icon="pencil"></span>' +
          '</button>' +
          '<button type="button" class="icon-btn icon-btn--danger" data-delete-deck="' + escapeHtml(deck.id) + '" aria-label="Delete deck" title="Delete">' +
          '<span data-icon="trash-2"></span>' +
          '</button>' +
          '</div>' +
          '</div>' +
          '<p class="deck-card-desc">' + escapeHtml(deck.description || 'No description added.') + '</p>' +
          '</div>' +
          '<div>' +
          '<div class="deck-stats-row">' +
          '<span>' + deck.cardCount + (deck.cardCount === 1 ? ' card' : ' cards') + '</span>' +
          '<span>' + deck.masteredCount + ' mastered (' + deck.progressPct + '%)</span>' +
          '</div>' +
          '<div class="mini-progress-track">' +
          '<div class="mini-progress-fill" style="width:' + deck.progressPct + '%; background:' + escapeHtml(deck.color) + '"></div>' +
          '</div>' +
          '<div class="deck-card-actions" style="margin-top:16px">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-view-deck-cards="' + escapeHtml(deck.id) + '">View Cards</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-study-deck="' + escapeHtml(deck.id) + '"' + (deck.cardCount === 0 ? ' disabled' : '') + '>' +
          '<span class="btn-icon" data-icon="play"></span>' +
          '<span>Study</span>' +
          '</button>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    renderIcons(grid);
  }

  /* --------------------------------------------------------------------------
     STATISTICS VIEW
     -------------------------------------------------------------------------- */
  function renderStatsView() {
    var summary = Store.getSummaryStats();
    var decks = Store.getDecksWithStats();
    var activity = Store.getActivitySeries(14);

    document.getElementById('stat-cards-studied').textContent = summary.totalReviews;
    document.getElementById('stat-cards-studied-sub').textContent =
      summary.uniqueStudiedCount + ' unique cards touched';

    document.getElementById('stat-mastered').textContent = summary.masteredCount;
    document.getElementById('stat-mastered-sub').textContent = summary.progressPct + '% of total library';

    document.getElementById('stat-revise').textContent = summary.reviseCount;
    document.getElementById('stat-sessions').textContent = summary.sessionsCompleted;
    document.getElementById('stat-overall-progress').textContent = summary.progressPct + '%';
    document.getElementById('stat-overall-bar').style.width = summary.progressPct + '%';

    var reviseWeakBtn = document.getElementById('btn-stats-revise-weak');
    reviseWeakBtn.hidden = summary.reviseCount === 0;

    // Distribution Breakdown
    var total = Math.max(summary.totalCards, 1);
    var masteredPct = summary.totalCards > 0 ? Math.round((summary.masteredCount / total) * 100) : 0;
    var revisePct = summary.totalCards > 0 ? Math.round((summary.reviseCount / total) * 100) : 0;
    var unstudiedPct = summary.totalCards > 0 ? Math.max(0, 100 - masteredPct - revisePct) : 0;

    document.getElementById('stats-distribution').innerHTML =
      '<div class="dist-bar" aria-label="Mastery breakdown">' +
      '<div class="dist-segment dist-segment--mastered" style="width:' + masteredPct + '%"></div>' +
      '<div class="dist-segment dist-segment--revise" style="width:' + revisePct + '%"></div>' +
      '<div class="dist-segment dist-segment--unstudied" style="width:' + unstudiedPct + '%"></div>' +
      '</div>' +
      '<div class="dist-legend">' +
      '<div class="dist-legend-item">' +
      '<div class="dist-legend-head"><span class="deck-dot" style="background:var(--accent)"></span><span>Mastered</span></div>' +
      '<div class="dist-legend-val">' + summary.masteredCount + '</div>' +
      '</div>' +
      '<div class="dist-legend-item">' +
      '<div class="dist-legend-head"><span class="deck-dot" style="background:var(--amber)"></span><span>Need Revision</span></div>' +
      '<div class="dist-legend-val">' + summary.reviseCount + '</div>' +
      '</div>' +
      '<div class="dist-legend-item">' +
      '<div class="dist-legend-head"><span class="deck-dot" style="background:rgba(255,255,255,0.28)"></span><span>Unstudied</span></div>' +
      '<div class="dist-legend-val">' + summary.unstudiedCount + '</div>' +
      '</div>' +
      '</div>';

    renderActivityPanel(document.getElementById('stats-activity-chart'), activity, summary);

    // Deck Breakdown
    var breakdownEl = document.getElementById('stats-deck-breakdown');
    if (decks.length === 0) {
      breakdownEl.innerHTML = '<p class="text-muted">No decks available yet.</p>';
    } else {
      breakdownEl.innerHTML =
        '<div class="deck-breakdown-list">' +
        decks
          .map(function (deck) {
            return (
              '<div class="deck-breakdown-row">' +
              '<div>' +
              '<div class="recent-deck-title">' +
              '<span class="deck-dot" style="background:' + escapeHtml(deck.color) + '"></span>' +
              '<span>' + escapeHtml(deck.name) + '</span>' +
              '</div>' +
              '<p class="deck-breakdown-meta">' +
              deck.masteredCount + ' mastered &middot; ' + deck.reviseCount + ' revise &middot; ' + deck.cardCount + ' total' +
              '</p>' +
              '</div>' +
              '<div class="mini-progress-track">' +
              '<div class="mini-progress-fill" style="width:' + deck.progressPct + '%; background:' + escapeHtml(deck.color) + '"></div>' +
              '</div>' +
              '<span class="deck-breakdown-pct">' + deck.progressPct + '%</span>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    }
  }

  /* --------------------------------------------------------------------------
     Modals: Card, Deck, Confirm
     -------------------------------------------------------------------------- */
  function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    uiState.lastFocusedElement = document.activeElement;
    modal.hidden = false;
  }

  function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = true;
    if (uiState.lastFocusedElement && typeof uiState.lastFocusedElement.focus === 'function') {
      uiState.lastFocusedElement.focus();
    }
  }

  function isAnyModalOpen() {
    return (
      !document.getElementById('modal-card').hidden ||
      !document.getElementById('modal-deck').hidden ||
      !document.getElementById('modal-confirm').hidden
    );
  }

  function populateCardModalDecks(selectedId) {
    var select = document.getElementById('card-deck-input');
    var decks = Store.getDecks();
    if (decks.length === 0) {
      select.innerHTML = '<option value="">No decks yet — create one above</option>';
      return;
    }
    select.innerHTML = decks
      .map(function (d) {
        return '<option value="' + escapeHtml(d.id) + '">' + escapeHtml(d.name) + '</option>';
      })
      .join('');

    if (selectedId && Store.getDeckById(selectedId)) {
      select.value = selectedId;
    }
  }

  function clearCardErrors() {
    document.getElementById('error-card-deck').textContent = '';
    document.getElementById('error-card-question').textContent = '';
    document.getElementById('error-card-answer').textContent = '';
    document.getElementById('card-deck-input').classList.remove('is-invalid');
    document.getElementById('card-question-input').classList.remove('is-invalid');
    document.getElementById('card-answer-input').classList.remove('is-invalid');
  }

  function updateCardCharCounts() {
    var qLen = document.getElementById('card-question-input').value.length;
    var aLen = document.getElementById('card-answer-input').value.length;
    document.getElementById('question-char-count').textContent = qLen + ' / 400';
    document.getElementById('answer-char-count').textContent = aLen + ' / 600';
  }

  function openCardModal(cardId) {
    clearCardErrors();
    document.getElementById('inline-deck-box').hidden = true;
    document.getElementById('inline-deck-name').value = '';

    var editingCard = cardId ? Store.getCardById(cardId) : null;
    document.getElementById('card-id-input').value = editingCard ? editingCard.id : '';
    document.getElementById('modal-card-title').textContent = editingCard ? 'Edit Flashcard' : 'Create Flashcard';
    document.getElementById('btn-save-card').textContent = editingCard ? 'Update Flashcard' : 'Save Flashcard';

    var defaultDeck = editingCard
      ? editingCard.deckId
      : uiState.cardsDeckFilter !== 'all'
      ? uiState.cardsDeckFilter
      : null;
    populateCardModalDecks(defaultDeck);

    document.getElementById('card-question-input').value = editingCard ? editingCard.question : '';
    document.getElementById('card-answer-input').value = editingCard ? editingCard.answer : '';
    updateCardCharCounts();

    openModal('modal-card');
    if (Store.getDecks().length === 0) {
      document.getElementById('inline-deck-box').hidden = false;
      document.getElementById('inline-deck-name').focus();
    } else {
      document.getElementById('card-question-input').focus();
    }
  }

  function openDeckModal(deckId) {
    var editingDeck = deckId ? Store.getDeckById(deckId) : null;
    document.getElementById('error-deck-name').textContent = '';
    document.getElementById('deck-name-input').classList.remove('is-invalid');

    document.getElementById('deck-id-input').value = editingDeck ? editingDeck.id : '';
    document.getElementById('modal-deck-title').textContent = editingDeck ? 'Rename Deck' : 'Create Deck';
    document.getElementById('btn-save-deck').textContent = editingDeck ? 'Save Changes' : 'Create Deck';
    document.getElementById('deck-name-input').value = editingDeck ? editingDeck.name : '';
    document.getElementById('deck-desc-input').value = editingDeck ? editingDeck.description : '';

    uiState.selectedDeckColor = editingDeck ? editingDeck.color : '#D6FF62';
    document.querySelectorAll('#deck-color-picker .color-swatch').forEach(function (btn) {
      btn.classList.toggle('is-selected', btn.getAttribute('data-color') === uiState.selectedDeckColor);
    });

    openModal('modal-deck');
    document.getElementById('deck-name-input').focus();
  }

  function openConfirmModal(options) {
    document.getElementById('confirm-title').textContent = options.title || 'Confirm Action';
    document.getElementById('confirm-message').textContent = options.message || 'Are you sure?';
    var proceedBtn = document.getElementById('btn-confirm-proceed');
    proceedBtn.textContent = options.confirmLabel || 'Delete';
    uiState.confirmAction = options.onConfirm || null;
    openModal('modal-confirm');
    proceedBtn.focus();
  }

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Navigation buttons
    document.addEventListener('click', function (e) {
      var navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        e.preventDefault();
        navigateTo(navTrigger.getAttribute('data-nav'));
        return;
      }

      var closeModalTrigger = e.target.closest('[data-close-modal]');
      if (closeModalTrigger) {
        closeModal(closeModalTrigger.getAttribute('data-close-modal'));
        return;
      }

      var studyDeckTrigger = e.target.closest('[data-study-deck]');
      if (studyDeckTrigger) {
        var deckId = studyDeckTrigger.getAttribute('data-study-deck');
        Store.startSession(deckId, { shuffle: false });
        navigateTo('study');
        return;
      }

      var viewDeckCardsTrigger = e.target.closest('[data-view-deck-cards]');
      if (viewDeckCardsTrigger) {
        uiState.cardsDeckFilter = viewDeckCardsTrigger.getAttribute('data-view-deck-cards');
        uiState.cardsStatusFilter = 'all';
        navigateTo('cards');
        return;
      }

      var editCardBtn = e.target.closest('[data-edit-card]');
      if (editCardBtn) {
        openCardModal(editCardBtn.getAttribute('data-edit-card'));
        return;
      }

      var deleteCardBtn = e.target.closest('[data-delete-card]');
      if (deleteCardBtn) {
        var cardId = deleteCardBtn.getAttribute('data-delete-card');
        var card = Store.getCardById(cardId);
        if (!card) return;
        openConfirmModal({
          title: 'Delete Flashcard',
          message: 'Delete "' + card.question.slice(0, 80) + (card.question.length > 80 ? '...' : '') + '"? This cannot be undone.',
          confirmLabel: 'Delete Card',
          onConfirm: function () {
            Store.deleteCard(cardId);
            showToast('Flashcard deleted', 'danger');
            renderCurrentView();
          }
        });
        return;
      }

      var editDeckBtn = e.target.closest('[data-edit-deck]');
      if (editDeckBtn) {
        openDeckModal(editDeckBtn.getAttribute('data-edit-deck'));
        return;
      }

      var deleteDeckBtn = e.target.closest('[data-delete-deck]');
      if (deleteDeckBtn) {
        var dId = deleteDeckBtn.getAttribute('data-delete-deck');
        var deck = Store.getDeckById(dId);
        if (!deck) return;
        var count = Store.getCards().filter(function (c) { return c.deckId === dId; }).length;
        openConfirmModal({
          title: 'Delete Deck',
          message:
            'Delete "' + deck.name + '"' +
            (count > 0 ? ' along with its ' + count + (count === 1 ? ' flashcard' : ' flashcards') : '') +
            '? This action cannot be undone.',
          confirmLabel: 'Delete Deck',
          onConfirm: function () {
            Store.deleteDeck(dId);
            showToast('Deck removed', 'danger');
            renderCurrentView();
          }
        });
      }
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    // Confirmation proceed
    document.getElementById('btn-confirm-proceed').addEventListener('click', function () {
      var action = uiState.confirmAction;
      uiState.confirmAction = null;
      closeModal('modal-confirm');
      if (typeof action === 'function') action();
    });

    // Hero buttons & preview card flip
    var heroPreview = document.getElementById('hero-preview-card');
    heroPreview.addEventListener('click', function () {
      heroPreview.classList.toggle('is-flipped');
    });
    heroPreview.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        heroPreview.classList.toggle('is-flipped');
      }
    });

    document.getElementById('btn-hero-start').addEventListener('click', function () {
      navigateTo('study');
    });

    document.getElementById('btn-hero-create-card').addEventListener('click', function () {
      openCardModal();
    });

    document.getElementById('btn-header-new-card').addEventListener('click', function () {
      openCardModal();
    });

    // Study Mode Controls
    document.getElementById('study-deck-select').addEventListener('change', function (e) {
      Store.startSession(e.target.value, { shuffle: false });
      renderStudyView();
    });

    document.getElementById('study-card').addEventListener('click', function () {
      Store.flipCard();
      renderStudyView();
    });

    document.getElementById('btn-study-flip').addEventListener('click', function () {
      Store.flipCard();
      renderStudyView();
    });

    document.getElementById('btn-study-prev').addEventListener('click', function (e) {
      if (e.detail > 0) this.blur();
      if (Store.prevCard()) renderStudyView();
    });

    document.getElementById('btn-study-next').addEventListener('click', function (e) {
      if (e.detail > 0) this.blur();
      if (Store.nextCard()) renderStudyView();
    });

    document.getElementById('btn-study-shuffle').addEventListener('click', function (e) {
      if (e.detail > 0) this.blur();
      Store.shuffleSession();
      renderStudyView();
      showToast('Study queue shuffled');
    });

    document.getElementById('btn-study-restart').addEventListener('click', function (e) {
      if (e.detail > 0) this.blur();
      Store.restartSession();
      renderStudyView();
      showToast('Study session restarted');
    });

    document.getElementById('btn-mark-got-it').addEventListener('click', function () {
      var res = Store.rateCard('mastered');
      renderStudyView();
      if (res && res.completed) showToast('Session complete!');
    });

    document.getElementById('btn-mark-revise').addEventListener('click', function () {
      var res = Store.rateCard('revise');
      renderStudyView();
      if (res && res.completed) showToast('Session complete!');
    });

    document.getElementById('btn-complete-restart').addEventListener('click', function () {
      Store.restartSession();
      renderStudyView();
    });

    document.getElementById('btn-complete-revise').addEventListener('click', function () {
      Store.startSession('revise', { shuffle: false });
      renderStudyView();
    });

    document.getElementById('btn-study-empty-add').addEventListener('click', function () {
      openCardModal();
    });

    document.getElementById('btn-study-empty-all').addEventListener('click', function () {
      Store.startSession('all', { shuffle: false });
      renderStudyView();
    });

    // Flashcards View Controls
    document.getElementById('btn-cards-new').addEventListener('click', function () {
      openCardModal();
    });

    document.getElementById('btn-cards-empty-action').addEventListener('click', function () {
      openCardModal();
    });

    document.getElementById('cards-search-input').addEventListener('input', function (e) {
      uiState.cardsQuery = e.target.value;
      renderCardsView();
    });

    document.getElementById('btn-clear-search').addEventListener('click', function () {
      uiState.cardsQuery = '';
      renderCardsView();
      document.getElementById('cards-search-input').focus();
    });

    document.getElementById('cards-deck-filter').addEventListener('change', function (e) {
      uiState.cardsDeckFilter = e.target.value;
      renderCardsView();
    });

    document.getElementById('cards-status-filter').addEventListener('change', function (e) {
      uiState.cardsStatusFilter = e.target.value;
      renderCardsView();
    });

    document.getElementById('btn-cards-reset-filters').addEventListener('click', function () {
      uiState.cardsQuery = '';
      uiState.cardsDeckFilter = 'all';
      uiState.cardsStatusFilter = 'all';
      renderCardsView();
    });

    // Decks View Controls
    document.getElementById('btn-decks-new').addEventListener('click', function () {
      openDeckModal();
    });

    document.getElementById('btn-decks-empty-create').addEventListener('click', function () {
      openDeckModal();
    });

    // Stats View Controls
    document.getElementById('btn-stats-revise-weak').addEventListener('click', function () {
      Store.startSession('revise', { shuffle: false });
      navigateTo('study');
    });

    document.getElementById('btn-reset-progress').addEventListener('click', function () {
      openConfirmModal({
        title: 'Reset Study Progress',
        message: 'This clears mastered/revision tags, review history, and completed session counts while keeping all your decks and flashcards intact.',
        confirmLabel: 'Reset Progress',
        onConfirm: function () {
          Store.resetProgress();
          showToast('Study progress reset');
          renderCurrentView();
        }
      });
    });

    // Card Form & Inline Quick Deck
    document.getElementById('card-question-input').addEventListener('input', updateCardCharCounts);
    document.getElementById('card-answer-input').addEventListener('input', updateCardCharCounts);

    document.getElementById('btn-inline-new-deck').addEventListener('click', function () {
      var box = document.getElementById('inline-deck-box');
      box.hidden = !box.hidden;
      if (!box.hidden) document.getElementById('inline-deck-name').focus();
    });

    document.getElementById('btn-inline-deck-cancel').addEventListener('click', function () {
      document.getElementById('inline-deck-box').hidden = true;
      document.getElementById('inline-deck-name').value = '';
    });

    document.getElementById('btn-inline-deck-save').addEventListener('click', function () {
      var nameInput = document.getElementById('inline-deck-name');
      var res = Store.createDeck({ name: nameInput.value, color: '#D6FF62' });
      if (!res.ok) {
        document.getElementById('error-card-deck').textContent = res.error;
        return;
      }
      document.getElementById('error-card-deck').textContent = '';
      document.getElementById('inline-deck-box').hidden = true;
      nameInput.value = '';
      populateCardModalDecks(res.deck.id);
      showToast('Deck "' + res.deck.name + '" created');
    });

    document.getElementById('form-card').addEventListener('submit', function (e) {
      e.preventDefault();
      clearCardErrors();

      var cardId = document.getElementById('card-id-input').value;
      var payload = {
        deckId: document.getElementById('card-deck-input').value,
        question: document.getElementById('card-question-input').value,
        answer: document.getElementById('card-answer-input').value
      };

      var result = cardId ? Store.updateCard(cardId, payload) : Store.createCard(payload);
      if (!result.ok) {
        var errs = result.errors || {};
        if (errs.deckId) {
          document.getElementById('error-card-deck').textContent = errs.deckId;
          document.getElementById('card-deck-input').classList.add('is-invalid');
        }
        if (errs.question) {
          document.getElementById('error-card-question').textContent = errs.question;
          document.getElementById('card-question-input').classList.add('is-invalid');
        }
        if (errs.answer) {
          document.getElementById('error-card-answer').textContent = errs.answer;
          document.getElementById('card-answer-input').classList.add('is-invalid');
        }
        return;
      }

      closeModal('modal-card');
      showToast(cardId ? 'Flashcard updated' : 'Flashcard created');
      renderCurrentView();
    });

    // Deck Form & Color Picker
    document.getElementById('deck-color-picker').addEventListener('click', function (e) {
      var swatch = e.target.closest('.color-swatch');
      if (!swatch) return;
      uiState.selectedDeckColor = swatch.getAttribute('data-color');
      document.querySelectorAll('#deck-color-picker .color-swatch').forEach(function (btn) {
        btn.classList.toggle('is-selected', btn === swatch);
      });
    });

    document.getElementById('form-deck').addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('deck-name-input');
      var errorEl = document.getElementById('error-deck-name');
      errorEl.textContent = '';
      nameInput.classList.remove('is-invalid');

      var deckId = document.getElementById('deck-id-input').value;
      var payload = {
        name: nameInput.value,
        description: document.getElementById('deck-desc-input').value,
        color: uiState.selectedDeckColor
      };

      var result = deckId ? Store.updateDeck(deckId, payload) : Store.createDeck(payload);
      if (!result.ok) {
        errorEl.textContent = result.error;
        nameInput.classList.add('is-invalid');
        nameInput.focus();
        return;
      }

      closeModal('modal-deck');
      showToast(deckId ? 'Deck updated' : 'Deck created');
      renderCurrentView();
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        ['modal-confirm', 'modal-card', 'modal-deck'].forEach(function (id) {
          if (!document.getElementById(id).hidden) closeModal(id);
        });
        return;
      }

      if (isAnyModalOpen()) return;

      var tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) {
        return;
      }

      if (Store.getActiveView() !== 'study') return;

      var session = Store.getCurrentSession();
      if (!session || session.cardIds.length === 0 || session.completed) return;

      if (e.code === 'Space') {
        // Avoid double-triggering if focus is already on a button
        if (tag === 'BUTTON' || document.activeElement === document.getElementById('study-card')) {
          if (document.activeElement !== document.getElementById('study-card')) return;
        }
        e.preventDefault();
        Store.flipCard();
        renderStudyView();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (Store.prevCard()) renderStudyView();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (Store.nextCard()) renderStudyView();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Bootstrap
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderIcons(document);
    bindEvents();
    navigateTo(Store.getActiveView());
  });
})(window, document);

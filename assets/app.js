/**
 * Brave Kinetic Start Deck
 * Features:
 * - Quick Launcher: Vertical layer running down the left side with scroll wheel cycling, 1-9 shortcuts, click-to-open & delete confirmation
 * - Memory Stash: Interactive A24 3D physical rolling discs carousel on the main page
 * - Search-centered Omnibar with multi-engine switching, !bang routing & direct URL navigation
 * - A24 procedural kinetic scribble animation, specular sheen & drag/flick momentum physics
 * - Clipboard ingestion (Ctrl+V) & drag-and-drop
 * - Atmospheric wallpaper presets, custom uploads & dimmer control
 * - Ultra-lean vanilla JS, zero framework overhead
 */

(function () {
  'use strict';

  // --- Search Engines Configuration
  const ENGINES = {
    brave: {
      name: 'Brave',
      url: 'https://search.brave.com/search',
      param: 'q',
      placeholder: 'Search Brave or use bang (!g, !gh, !yt)...'
    },
    google: {
      name: 'Google',
      url: 'https://www.google.com/search',
      param: 'q',
      placeholder: 'Search Google...'
    },
    github: {
      name: 'GitHub',
      url: 'https://github.com/search',
      param: 'q',
      placeholder: 'Search GitHub repositories...'
    },
    duckduckgo: {
      name: 'DuckDuckGo',
      url: 'https://duckduckgo.com/',
      param: 'q',
      placeholder: 'Search DuckDuckGo...'
    },
    youtube: {
      name: 'YouTube',
      url: 'https://www.youtube.com/results',
      param: 'search_query',
      placeholder: 'Search YouTube videos...'
    }
  };

  const BANGS = {
    '!g': 'google',
    '!b': 'brave',
    '!gh': 'github',
    '!ddg': 'duckduckgo',
    '!yt': 'youtube',
    '!w': 'wikipedia',
    '!r': 'reddit'
  };

  let activeEngineKey = 'brave';

  // --- Quick Launch Sites State (Left Sidebar)
  const DEFAULT_SITES = [
    { id: 'site-1', name: 'GitHub', url: 'https://github.com', icon: 'https://www.google.com/s2/favicons?domain=github.com&sz=128' },
    { id: 'site-2', name: 'Claude', url: 'https://claude.ai', icon: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=128' },
    { id: 'site-3', name: 'ChatGPT', url: 'https://chatgpt.com', icon: 'https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128' },
    { id: 'site-4', name: 'YouTube', url: 'https://youtube.com', icon: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=128' },
    { id: 'site-5', name: 'Localhost', url: 'http://localhost:3000', icon: 'https://www.google.com/s2/favicons?domain=localhost&sz=128' }
  ];

  function loadUserSites() {
    try {
      const data = localStorage.getItem('brave_user_sites_v2');
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_SITES;
  }

  function saveUserSites() {
    try {
      localStorage.setItem('brave_user_sites_v2', JSON.stringify(userSites));
    } catch (_) {}
    updateSitesBadges();
  }

  let userSites = loadUserSites();
  let activeSiteIndex = 0;
  let pendingDeleteIndex = null;

  // --- Palette Shades
  const PALETTE = {
    lemonLime: '#cbef43',
    lightGreen: '#8de969',
    mutedTeal: '#72a98f',
    blueSlate: '#3d5a6c',
    graphite: '#433a3f'
  };

  // --- Memory Stash Items (Main Page A24 3D Reel)
  const DEFAULT_STASH = [
    {
      id: 'disc-1',
      title: 'Active Color Palette',
      type: 'Image Clipping',
      content: 'assets/palette-reference.png',
      image: 'assets/palette-reference.png',
      time: 'Saved Swatch',
      year: '2026',
      source: 'User Palette Reference',
      quote: '"Graphite, Blue Slate, Muted Teal, Light Green, and Lemon Lime."',
      color: PALETTE.lemonLime
    },
    {
      id: 'disc-2',
      title: 'White Desert Antarctica',
      type: 'Web Resource',
      content: 'https://white-desert.com',
      image: 'assets/white-desert.jpg',
      time: 'Bookmarked',
      year: '2026',
      source: 'https://white-desert.com',
      quote: '"Pioneering luxury eco-adventures into the interior of Antarctica."',
      color: PALETTE.mutedTeal
    },
    {
      id: 'disc-3',
      title: 'A24 Kinetic Exhibition',
      type: 'Web Resource',
      content: 'https://a24.raviklaassens.com',
      image: '',
      time: 'Interactive Reference',
      year: '2026',
      source: 'https://a24.raviklaassens.com',
      quote: '"Tactile physical 3D rolling discs with real-time specular highlights."',
      color: PALETTE.lightGreen
    },
    {
      id: 'disc-4',
      title: 'Tactical Specs',
      type: 'Working Memo',
      content: 'Search-centered omnibar with bang shortcuts, left quick launcher, kinetic rolling stash reel, ultra-lean memory (<60MB).',
      image: '',
      time: 'System Note',
      year: '2026',
      source: 'Local Startpage Deck',
      quote: '"High tactile responsiveness with zero framework overhead."',
      color: PALETTE.blueSlate
    }
  ];

  function loadStash() {
    try {
      const data = localStorage.getItem('brave_kinetic_stash_v2');
      if (data) {
        const items = JSON.parse(data);
        if (Array.isArray(items) && items.length > 0) return items.map(enrichItemMedia);
      }
    } catch (_) {}
    return DEFAULT_STASH.map(enrichItemMedia);
  }

  function saveStash() {
    try {
      localStorage.setItem('brave_kinetic_stash_v2', JSON.stringify(stashItems));
    } catch (_) {}
  }

  let stashItems = loadStash();
  let currentDiscIndex = 0;
  let targetDiscIndex = 0;
  let isDragging = false;
  let hasDragged = false;
  let startPointerX = 0;
  let startPointerY = 0;
  let lastPointerX = 0;
  let dragVelocity = 0;
  let animFrameId = null;
  let flowLean = 0;
  let flowBank = 0;
  let flowDip = 0;
  let springVelocity = 0;
  let lastTimestamp = 0;

  let hoveredDiscIndex = null;
  let mouseTiltX = 0;
  let mouseTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;
  let setSketchHover = () => {};

  // --- Helper: URL & Media Resolution
  function getTargetUrl(item) {
    if (!item) return null;
    const candidates = [item.content, item.source, item.url];
    for (const c of candidates) {
      if (c && typeof c === 'string' && /^https?:\/\//i.test(c.trim())) {
        return c.trim();
      }
    }
    return null;
  }

  function resolveMediaForUrl(rawUrl) {
    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return null;

    try {
      const parsed = new URL(rawUrl.trim());
      const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');

      // YouTube detection
      let ytId = null;
      if (hostname.includes('youtube.com')) {
        if (parsed.searchParams.has('v')) {
          ytId = parsed.searchParams.get('v');
        } else if (parsed.pathname.startsWith('/shorts/')) {
          ytId = parsed.pathname.split('/')[2];
        } else if (parsed.pathname.startsWith('/embed/')) {
          ytId = parsed.pathname.split('/')[2];
        }
      } else if (hostname === 'youtu.be') {
        ytId = parsed.pathname.slice(1).split(/[?#]/)[0];
      }

      if (ytId) {
        return {
          thumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
          icon: `https://www.google.com/s2/favicons?domain=youtube.com&sz=128`,
          domain: 'youtube.com',
          isYouTube: true
        };
      }

      // Direct image file
      if (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(parsed.pathname)) {
        return {
          thumbnail: rawUrl.trim(),
          icon: `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`,
          domain: hostname,
          isYouTube: false
        };
      }

      // Favicon icon fallback
      return {
        thumbnail: '',
        icon: `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`,
        domain: hostname,
        isYouTube: false
      };
    } catch (_) {
      return null;
    }
  }

  function enrichItemMedia(item) {
    if (!item) return item;
    const url = getTargetUrl(item);
    if (!url) return item;

    const media = resolveMediaForUrl(url);
    if (!media) return item;

    if ((!item.image || item.image.trim() === '') && media.thumbnail) {
      item.image = media.thumbnail;
    } else if (media.isYouTube && (!item.image || !item.image.includes('youtube.com'))) {
      item.image = media.thumbnail;
    }

    if (!item.icon) {
      item.icon = media.icon;
    }

    if (media.isYouTube && (!item.type || item.type === 'Web Resource')) {
      item.type = 'YouTube Video';
    }

    return item;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --- DOM Elements
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const searchSubmitBtn = document.getElementById('search-submit-btn');
  const engineButtons = document.querySelectorAll('.engine-selector');
  const liveClock = document.getElementById('live-clock');
  const liveDate = document.getElementById('live-date');

  // Left Quick Launcher elements
  const launcherSidebar = document.getElementById('quick-launcher-sidebar');
  const launcherOverlay = document.getElementById('launcher-overlay');
  const launcherToggleBtn = document.getElementById('launcher-toggle-btn');
  const navSitesCount = document.getElementById('nav-sites-count');
  const sitesWheelContainer = document.getElementById('sites-wheel-container');
  const sitesTrack = document.getElementById('sites-track');
  const addSiteBtn = document.getElementById('add-site-btn');
  const addSiteDialog = document.getElementById('add-site-dialog');
  const closeAddSiteBtn = document.getElementById('close-add-site-btn');
  const addSiteForm = document.getElementById('add-site-form');
  const siteNameInput = document.getElementById('site-name-input');
  const siteUrlInput = document.getElementById('site-url-input');

  // Delete site confirmation dialog
  const deleteConfirmDialog = document.getElementById('delete-confirm-dialog');
  const confirmTargetName = document.getElementById('confirm-target-name');
  const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
  const confirmDeleteAction = document.getElementById('confirm-delete-action');

  // Memory Stash elements (Main Page)
  const reelStage = document.getElementById('reel-stage');
  const discsTrack = document.getElementById('discs-track');
  const sketchWrapper = document.getElementById('sketch-wrapper');
  const prevBtn = document.getElementById('reel-prev-btn');
  const nextBtn = document.getElementById('reel-next-btn');
  const openDetailBtn = document.getElementById('open-active-detail-btn');
  const clearStashBtn = document.getElementById('clear-stash-btn');
  const filePicker = document.getElementById('file-picker');

  // Stage HUD
  const hudTitle = document.getElementById('hud-title');
  const hudType = document.getElementById('hud-type');
  const hudYear = document.getElementById('hud-year');
  const hudTime = document.getElementById('hud-time');
  const hudQuoteText = document.getElementById('hud-quote-text');

  // Modals & Navigation
  const shortcutsDialog = document.getElementById('shortcuts-dialog');
  const helpToggle = document.getElementById('help-toggle');
  const closeDialogBtn = document.getElementById('close-dialog-btn');

  const addMemoBtn = document.getElementById('add-memo-btn');
  const noteModal = document.getElementById('note-modal');
  const closeNoteModal = document.getElementById('close-note-modal');
  const noteForm = document.getElementById('note-form');
  const noteTitleInput = document.getElementById('note-title-input');
  const noteContentInput = document.getElementById('note-content-input');
  const noteColorSelect = document.getElementById('note-color-select');

  const wallpaperToggle = document.getElementById('wallpaper-toggle');
  const wallpaperDialog = document.getElementById('wallpaper-dialog');
  const closeWallpaperBtn = document.getElementById('close-wallpaper-btn');
  const confirmWallpaperBtn = document.getElementById('confirm-wallpaper-btn');
  const resetWallpaperBtn = document.getElementById('reset-wallpaper-btn');
  const customWallpaperCard = document.getElementById('custom-wallpaper-card');
  const wallpaperFileInput = document.getElementById('wallpaper-file-input');
  const wallpaperBackdrop = document.getElementById('wallpaper-backdrop');
  const wallpaperDimmerSlider = document.getElementById('wallpaper-dimmer-slider');
  const dimmerPercentage = document.getElementById('dimmer-percentage');
  const wallpaperBlurSlider = document.getElementById('wallpaper-blur-slider');
  const blurPercentage = document.getElementById('blur-percentage');
  const wallpaperPresetCards = document.querySelectorAll('.wallpaper-preset-card');
  const customPresetPreview = document.getElementById('custom-preset-preview');
  const customUploadStatus = document.getElementById('custom-upload-status');

  // A24 Detail Sheet
  const detailSheet = document.getElementById('a24-detail-sheet');
  const closeDetailBtn = document.getElementById('close-detail-btn');
  const detailTitle = document.getElementById('detail-hero-title');
  const detailDirected = document.getElementById('detail-directed');
  const detailSource = document.getElementById('detail-source');
  const detailYear = document.getElementById('detail-year');
  const detailType = document.getElementById('detail-type');
  const detailColor = document.getElementById('detail-color');
  const detailUrlText = document.getElementById('detail-url-text');
  const detailPrimaryAction = document.getElementById('detail-primary-action');
  const detailDiscardAction = document.getElementById('detail-discard-action');
  const peekDiscAnchor = document.getElementById('peek-disc-anchor');

  // --- Live Clock
  function updateClock() {
    const now = new Date();
    if (liveClock) {
      liveClock.textContent = now.toLocaleTimeString('en-US', { hour12: false });
      liveClock.setAttribute('datetime', now.toISOString());
    }
    if (liveDate) {
      liveDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // --- Search Engine Handling
  function setEngine(key) {
    if (!ENGINES[key]) return;
    activeEngineKey = key;
    const config = ENGINES[key];

    if (searchForm) searchForm.action = config.url;
    if (searchInput) {
      searchInput.name = config.param;
      searchInput.placeholder = config.placeholder;
    }

    engineButtons.forEach((btn) => {
      const isMatch = btn.dataset.engine === key;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-checked', String(isMatch));
    });
  }

  engineButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setEngine(btn.dataset.engine);
      if (searchInput) searchInput.focus();
    });
  });

  // Direct URL Detection
  function isDirectUrl(input) {
    const trimmed = input.trim();
    if (!trimmed || /\s/.test(trimmed)) return false;
    if (/^(https?|ftp|file):\/\/[^\s]+$/i.test(trimmed)) return true;
    if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/[^\s]*)?$/i.test(trimmed)) return true;
    const domainPattern = /^([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/i;
    return domainPattern.test(trimmed);
  }

  function formatDirectUrl(input) {
    const trimmed = input.trim();
    if (/^[a-zA-Z]+:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const val = searchInput.value.trim();
      if (searchSubmitBtn) {
        searchSubmitBtn.textContent = isDirectUrl(val) ? 'Go ↗' : 'Search';
      }
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      const raw = (searchInput ? searchInput.value : '').trim();
      if (!raw) {
        e.preventDefault();
        return;
      }

      // 1. Direct URL Navigation
      if (isDirectUrl(raw)) {
        e.preventDefault();
        const targetUrl = formatDirectUrl(raw);

        const media = resolveMediaForUrl(targetUrl);
        const host = media && media.domain ? media.domain.toUpperCase() : 'WEB RESOURCE';
        const newDisc = {
          id: `disc-${Date.now()}`,
          title: host,
          type: media && media.isYouTube ? 'YouTube Video' : 'Web Resource',
          content: targetUrl,
          image: media ? media.thumbnail : '',
          icon: media ? media.icon : '',
          time: 'Visited just now',
          year: String(new Date().getFullYear()),
          source: targetUrl,
          quote: `"Visited: ${targetUrl.substring(0, 75)}"`,
          color: PALETTE.lemonLime
        };
        addDiscToStash(newDisc);

        window.location.href = targetUrl;
        return;
      }

      // 2. Bang syntax handling
      const parts = raw.split(/\s+/);
      const firstToken = parts[0].toLowerCase();

      if (BANGS[firstToken]) {
        e.preventDefault();
        const target = BANGS[firstToken];
        const query = parts.slice(1).join(' ').trim();

        if (target === 'wikipedia') {
          window.location.href = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`;
          return;
        }
        if (target === 'reddit') {
          window.location.href = `https://www.reddit.com/search/?q=${encodeURIComponent(query)}`;
          return;
        }

        setEngine(target);
        if (searchInput) searchInput.value = query;
        searchForm.submit();
      }
    });
  }

  // --- Quick Launch Sites (Left Sidebar Layer)
  function updateSitesBadges() {
    if (navSitesCount) navSitesCount.textContent = String(userSites.length);
  }

  function renderSitesTrack() {
    if (!sitesTrack) return;
    sitesTrack.innerHTML = '';
    updateSitesBadges();

    userSites.forEach((site, index) => {
      const card = document.createElement('div');
      card.className = 'site-card';
      card.setAttribute('data-ui', '');
      card.dataset.index = String(index);
      card.setAttribute('role', 'listitem');
      if (index === activeSiteIndex) {
        card.classList.add('is-active');
      }

      const hotkeyNum = index < 9 ? String(index + 1) : '';
      const badgeMarkup = hotkeyNum ? `<kbd class="site-key-badge">${hotkeyNum}</kbd>` : '';

      let iconSrc = site.icon;
      if (!iconSrc && site.url) {
        try {
          const parsed = new URL(site.url);
          iconSrc = `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`;
        } catch (_) {}
      }

      const firstLetter = (site.name || 'S').charAt(0).toUpperCase();

      card.innerHTML = `
        <a href="${escapeHtml(site.url)}" class="site-card-link" tabindex="-1" title="${escapeHtml(site.name)}">
          <span class="site-favicon-wrap">
            <img src="${escapeHtml(iconSrc || '')}" alt="" class="site-favicon" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';">
            <span class="site-fallback-letter" style="display:none;">${escapeHtml(firstLetter)}</span>
          </span>
          ${badgeMarkup}
        </a>
        <span class="site-active-pip" aria-hidden="true"></span>
        <span class="site-tooltip">${escapeHtml(site.name)}</span>
        <button type="button" class="site-delete-btn" aria-label="Remove ${escapeHtml(site.name)}" title="Remove site">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      // Click card to open
      card.addEventListener('click', (e) => {
        if (e.target.closest('.site-delete-btn')) return;
        window.location.href = site.url;
      });

      // Hover updates active index smoothly
      card.addEventListener('pointerenter', () => {
        activeSiteIndex = index;
        updateActiveSiteCard(false);
      });

      // Delete button prompts confirmation dialog
      const delBtn = card.querySelector('.site-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          promptDeleteConfirmation(site, index);
        });
      }

      sitesTrack.appendChild(card);
    });
  }

  function cycleActiveSite(dir) {
    if (userSites.length === 0) return;
    activeSiteIndex = (activeSiteIndex + dir + userSites.length) % userSites.length;
    updateActiveSiteCard(true);
  }

  function updateActiveSiteCard(smoothScroll = true) {
    if (!sitesTrack) return;
    const cards = sitesTrack.querySelectorAll('.site-card');
    cards.forEach((c, idx) => {
      const isActive = idx === activeSiteIndex;
      c.classList.toggle('is-active', isActive);
      if (isActive && smoothScroll) {
        c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // Scroll wheel cycling along the left launcher strip
  let siteWheelAccumulator = 0;
  if (sitesWheelContainer) {
    sitesWheelContainer.addEventListener('wheel', (e) => {
      e.preventDefault();
      siteWheelAccumulator += e.deltaY;
      if (Math.abs(siteWheelAccumulator) >= 24) {
        const dir = siteWheelAccumulator > 0 ? 1 : -1;
        siteWheelAccumulator = 0;
        cycleActiveSite(dir);
      }
    }, { passive: false });
  }

  // --- Mobile Launcher Drawer Toggle
  function toggleMobileLauncher(open) {
    if (!launcherSidebar) return;
    const isOpen = open !== undefined ? open : !launcherSidebar.classList.contains('is-open');
    launcherSidebar.classList.toggle('is-open', isOpen);
    if (launcherOverlay) {
      launcherOverlay.classList.toggle('is-open', isOpen);
    }
  }

  if (launcherToggleBtn) {
    launcherToggleBtn.addEventListener('click', () => toggleMobileLauncher());
  }
  if (launcherOverlay) {
    launcherOverlay.addEventListener('click', () => toggleMobileLauncher(false));
  }

  // --- Delete Confirmation Workflow (Unified for Sites and Stash Discs)
  let pendingDeleteType = 'site';

  function promptDeleteConfirmation(site, index) {
    if (!deleteConfirmDialog) return;
    pendingDeleteType = 'site';
    pendingDeleteIndex = index;
    const titleEl = document.getElementById('confirm-dialog-title');
    if (titleEl) titleEl.textContent = 'Remove Site';
    const msgEl = document.getElementById('confirm-dialog-msg');
    if (msgEl) {
      msgEl.innerHTML = `Are you sure you want to remove <strong id="confirm-target-name">${escapeHtml(site.name)}</strong> from your quick launch?`;
    } else if (confirmTargetName) {
      confirmTargetName.textContent = site.name;
    }
    deleteConfirmDialog.showModal();
  }

  function promptDiscDeleteConfirmation(item, index) {
    if (!deleteConfirmDialog) return;
    pendingDeleteType = 'disc';
    pendingDeleteIndex = index;
    const titleEl = document.getElementById('confirm-dialog-title');
    if (titleEl) titleEl.textContent = 'Remove Disc';
    const msgEl = document.getElementById('confirm-dialog-msg');
    if (msgEl) {
      msgEl.innerHTML = `Are you sure you want to remove <strong id="confirm-target-name">${escapeHtml(item.title)}</strong> from your Memory Stash?`;
    } else if (confirmTargetName) {
      confirmTargetName.textContent = item.title;
    }
    deleteConfirmDialog.showModal();
  }

  if (cancelDeleteBtn && deleteConfirmDialog) {
    cancelDeleteBtn.addEventListener('click', () => {
      deleteConfirmDialog.close();
      pendingDeleteIndex = null;
    });
  }

  if (confirmDeleteAction && deleteConfirmDialog) {
    confirmDeleteAction.addEventListener('click', () => {
      if (pendingDeleteType === 'site') {
        if (pendingDeleteIndex !== null && pendingDeleteIndex >= 0 && pendingDeleteIndex < userSites.length) {
          userSites.splice(pendingDeleteIndex, 1);
          saveUserSites();
          if (activeSiteIndex >= userSites.length) {
            activeSiteIndex = Math.max(0, userSites.length - 1);
          }
          renderSitesTrack();
          updateActiveSiteCard(false);
        }
      } else if (pendingDeleteType === 'disc') {
        if (pendingDeleteIndex !== null && pendingDeleteIndex >= 0 && pendingDeleteIndex < stashItems.length) {
          stashItems.splice(pendingDeleteIndex, 1);
          saveStash();
          targetDiscIndex = Math.max(0, Math.min(stashItems.length - 1, targetDiscIndex));
          currentDiscIndex = targetDiscIndex;
          renderTrack();
          updateStageHUD();
          startReelLoop();
        }
      }
      deleteConfirmDialog.close();
      pendingDeleteIndex = null;
    });
  }

  // --- Add Site Workflow
  if (addSiteBtn && addSiteDialog) {
    addSiteBtn.addEventListener('click', () => {
      addSiteDialog.showModal();
      if (siteNameInput) siteNameInput.focus();
    });
  }

  if (closeAddSiteBtn && addSiteDialog) {
    closeAddSiteBtn.addEventListener('click', () => addSiteDialog.close());
  }

  if (addSiteForm) {
    addSiteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (siteNameInput ? siteNameInput.value : '').trim();
      let url = (siteUrlInput ? siteUrlInput.value : '').trim();
      if (!name || !url) return;

      if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`;
      }

      let icon = '';
      try {
        const parsed = new URL(url);
        icon = `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128`;
      } catch (_) {}

      userSites.push({
        id: `site-${Date.now()}`,
        name,
        url,
        icon
      });

      saveUserSites();
      activeSiteIndex = userSites.length - 1;
      renderSitesTrack();
      updateActiveSiteCard(true);

      addSiteForm.reset();
      addSiteDialog.close();
    });
  }

  // --- A24 Physical 450px Disc Construction (Memory Stash on Main Page)
  function buildDiscElement(item, index) {
    const el = document.createElement('div');
    el.className = 'disc-card';
    el.dataset.index = String(index);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `Stash disc: ${item.title}`);

    let faceMarkup = '';
    if (item.image) {
      faceMarkup = `<img src="${item.image}" alt="" class="disc-full-artwork" loading="lazy" draggable="false">`;
    } else if (item.icon) {
      faceMarkup = `
        <div class="disc-icon-face" style="--disc-accent: ${item.color || PALETTE.lemonLime};">
          <div class="disc-brand-icon-wrap">
            <img src="${item.icon}" alt="" class="disc-brand-icon" loading="lazy" draggable="false">
          </div>
          <span class="disc-poster-title">${escapeHtml(item.title)}</span>
          <span class="disc-poster-sub">${escapeHtml(item.type || 'Web Resource')}</span>
        </div>
      `;
    } else {
      faceMarkup = `
        <div class="disc-poster-face" style="--disc-accent: ${item.color || PALETTE.lemonLime};">
          <span class="disc-poster-title">${escapeHtml(item.title)}</span>
          <span class="disc-poster-sub">${escapeHtml(item.type)}</span>
        </div>
      `;
    }

    el.setAttribute('data-ui', '');
    el.innerHTML = `
      <div class="disc-body" data-ui style="--disc-accent: ${item.color || PALETTE.lemonLime};">
        ${faceMarkup}
        <div class="disc-grooves"></div>
        <div class="disc-sheen"></div>
        <div class="disc-clamp-ring">
          <div class="disc-spindle-hole"></div>
        </div>
      </div>
    `;

    // Pointer response: Whichever disc you hover over tilts responsively to the cursor
    el.addEventListener('pointerenter', () => {
      if (isDragging) return;
      hoveredDiscIndex = index;
      el.classList.add('is-hovered');
      const activeIdx = Math.round(currentDiscIndex);
      if (index === activeIdx) {
        // Active disc is the exclusive owner of the hand-drawn sketch boil
        if (sketchWrapper && sketchWrapper.parentElement !== el) {
          el.appendChild(sketchWrapper);
        }
        setSketchHover(true);
      } else {
        // Other discs NEVER receive the hand-drawn sketch animation
        setSketchHover(false);
      }
      startReelLoop();
    });

    el.addEventListener('pointermove', (e) => {
      if (isDragging) return;
      hoveredDiscIndex = index;
      el.classList.add('is-hovered');
      // Tilt ANY disc relative to its own center for real-time specular highlights
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      mouseTiltX = -relY * 20;
      mouseTiltY = relX * 20;
      startReelLoop();
    });

    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-hovered');
      if (hoveredDiscIndex === index) {
        hoveredDiscIndex = null;
        mouseTiltX = 0;
        mouseTiltY = 0;
        setSketchHover(false);
        startReelLoop();
      }
    });

    // Clicking an inactive disc glides it to center (A24 behavior); clicking active disc opens resource
    function activateDisc(e) {
      if (hasDragged) return;

      const activeIdx = Math.round(currentDiscIndex);
      if (index !== activeIdx) {
        // Smoothly glide clicked disc to center
        targetDiscIndex = index;
        updateStageHUD();
        startGlidingTo(targetDiscIndex);
        return;
      }

      // Active hero disc clicked: open target resource
      const targetUrl = getTargetUrl(item);
      if (targetUrl) {
        const tempLink = document.createElement('a');
        tempLink.href = targetUrl;
        tempLink.rel = 'noopener';
        tempLink.target = '_self';
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
        window.location.href = targetUrl;
      } else if (item.image && (item.image.startsWith('http') || item.image.startsWith('assets/'))) {
        const tempLink = document.createElement('a');
        tempLink.href = item.image;
        tempLink.target = '_self';
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();
      } else {
        openDetailView(item);
      }
    }

    el.addEventListener('click', activateDisc);

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateDisc(e);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        promptDiscDeleteConfirmation(item, index);
      }
    });

    return el;
  }

  function renderTrack() {
    if (!discsTrack) return;
    discsTrack.innerHTML = '';
    stashItems.forEach((item, idx) => {
      const disc = buildDiscElement(item, idx);
      discsTrack.appendChild(disc);
    });

    const activeDisc = discsTrack.children[Math.round(currentDiscIndex)];
    if (sketchWrapper && activeDisc && sketchWrapper.parentElement !== activeDisc) {
      activeDisc.appendChild(sketchWrapper);
    }

    updateStageHUD();
    updateDiscsPositions();
  }

  function updateStageHUD() {
    const activeIdx = Math.round(currentDiscIndex);
    const item = stashItems[activeIdx];
    if (!item) return;

    if (hudTitle) hudTitle.textContent = item.title;
    if (hudType) hudType.textContent = item.type;
    if (hudYear) hudYear.textContent = item.year || '2026';
    if (hudTime) hudTime.textContent = item.time || 'Stashed';
    if (hudQuoteText) hudQuoteText.textContent = item.quote || `"${item.content.substring(0, 80)}"`;
  }

  // Authentic A24 Kinetic Diagonal Conveyor:
  // - Mathematical 3D camera projection matching A24's Three.js scene (galleryRotX: -30, galleryRotY: -30)
  // - Exact cylindrical curve trajectory and tangent rotations (constant pitch 30deg, yaw -30deg - theta)
  // - Realistic 3D depth layering: Disc 1 sits in front of Disc 0, which sits in front of Disc -1
  // - Authentic A24 discGlide ease (cubic-bezier(0.32, 0.72, 0, 1))
  // - Dynamic velocity flowLean, flowBank, and flowDip during movement

  function discGlideEase(x) {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const xt = 3 * (1 - t) * (1 - t) * t * 0.32 + t * t * t;
      const dxdt = 3 * (1 - t) * (1 - t) * 0.32 - 6 * (1 - t) * t * 0.32 + 3 * t * t;
      if (Math.abs(dxdt) < 1e-5) break;
      t -= (xt - x) / dxdt;
      t = Math.max(0, Math.min(1, t));
    }
    return 3 * (1 - t) * (1 - t) * t * 0.72 + 3 * (1 - t) * t * t + t * t * t;
  }

  let isGliding = false;
  let glideStartPos = 0;
  let glideTargetPos = 0;
  let glideStartTime = 0;
  const glideDuration = 480; // ms (A24 snap duration)

  function startGlidingTo(targetIdx) {
    glideStartPos = currentDiscIndex;
    glideTargetPos = targetIdx;
    glideStartTime = performance.now();
    isGliding = true;
    startReelLoop();
  }

  function updateDiscsPositions() {
    if (!discsTrack) return;
    const cards = discsTrack.children;
    const len = cards.length;
    if (!len) return;

    currentTiltX += (mouseTiltX - currentTiltX) * 0.16;
    currentTiltY += (mouseTiltY - currentTiltY) * 0.16;

    const stageW = reelStage ? reelStage.clientWidth : window.innerWidth;

    // Authentic A24 conveyor spacing with breathing room:
    // Discs sit naturally along conveyor without unnatural diagonal stair-stepping
    const spacing1 = Math.max(380, Math.min(480, stageW * 0.29));
    const spacing2 = spacing1 + Math.max(360, Math.min(440, stageW * 0.27));
    const stepDiff = spacing2 - spacing1;

    for (let i = 0; i < len; i++) {
      const card = cards[i];
      const m = i - currentDiscIndex;
      const absM = Math.abs(m);

      // Continuous, monotonic horizontal conveyor position
      let pxX = 0;
      if (m >= 0) {
        if (m <= 1) {
          pxX = m * spacing1;
        } else if (m <= 2) {
          pxX = spacing1 + (m - 1) * stepDiff;
        } else {
          pxX = spacing2 + (m - 2) * stepDiff * 1.05;
        }
      } else {
        const negM = -m;
        let posVal;
        if (negM <= 1) {
          posVal = negM * spacing1;
        } else if (negM <= 2) {
          posVal = spacing1 + (negM - 1) * stepDiff;
        } else {
          posVal = spacing2 + (negM - 2) * stepDiff * 1.05;
        }
        pxX = -posVal * 0.92;
      }

      // Grounded turntable horizontal baseline (subtle 10-12px perspective pitch, not steep stairs)
      const baseElev = (m >= 0) ? (-m * 12) : (m * 8);
      const pxY = baseElev + flowDip;

      // Scale: Active disc is ALWAYS the focal hero at 1.0.
      // Inactive discs scale down symmetrically (0.95 -> 0.87 -> 0.79).
      const scale = (absM < 0.05)
        ? 1.0
        : Math.max(0.74, Math.min(0.98, 1.0 - absM * 0.08 + (m > 0 ? 0.03 : -0.04)));

      // Authentic A24 Rotations:
      // Constant 26deg pitch (looking down onto vinyl face from above)
      const rotX = 26.0;

      // Tangent Yaw: All discs face consistently forward/left along the conveyor (NEVER facing each other)
      // Ranges smoothly from -12deg on the far left to -26deg at center, to -44deg on the far right
      const baseYaw = (m >= 0)
        ? (-26.0 - Math.min(18.0, m * 12.0))
        : (-26.0 - Math.max(-14.0, m * 6.0));
      const rotY = baseYaw + flowLean * 16;

      // Roll: dynamic velocity flow bank only (zero static roll)
      const rotZ = flowBank;

      const isCardHovered = (hoveredDiscIndex === i);
      const isCardActive = (absM < 0.5);

      let tiltAddition = '';
      if (isCardHovered || (hoveredDiscIndex === null && isCardActive)) {
        tiltAddition = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg)`;
        const sheenAngle = (Math.atan2(currentTiltX, currentTiltY) * (180 / Math.PI) + 90).toFixed(1);
        card.style.setProperty('--sheen-angle', `${sheenAngle}deg`);
      } else {
        card.style.setProperty('--sheen-angle', '0deg');
      }

      if (isCardActive) {
        card.classList.add('center-disc');
      } else {
        card.classList.remove('center-disc');
      }

      card.style.transform = `translate3d(${pxX.toFixed(1)}px, ${pxY.toFixed(1)}px, 0px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) ${tiltAddition} scale(${scale.toFixed(3)})`;

      // Smooth opacity falloff for discs far beyond visible viewport
      let opacity = 1.0;
      if (m < -2.2) {
        opacity = Math.max(0.0, 1.0 + (m + 2.0) * 0.8);
      } else if (m > 2.4) {
        opacity = Math.max(0.0, 1.0 - (m - 2.2) * 0.8);
      }
      card.style.opacity = opacity.toFixed(3);

      // Cascading depth stacking: Active hero disc is foremost (500), cascading backward to edges (440, 380)
      // Hovering any disc elevates it to 600 for inspection
      const baseZIndex = Math.round(500 - absM * 60);
      card.style.zIndex = String(isCardHovered ? 600 : baseZIndex);
    }
  }

  // Animation Loop with Authentic A24 discGlide Easing & Dynamic Flow Velocity
  function startReelLoop() {
    if (animFrameId) return;
    lastTimestamp = performance.now();

    function step(timestamp) {
      const dt = Math.min(0.04, (timestamp - lastTimestamp) / 1000 || 0.016);
      lastTimestamp = timestamp;

      let velocity = 0;

      if (isDragging) {
        currentDiscIndex += dragVelocity * 0.08;
        velocity = dragVelocity * 10;
        dragVelocity *= 0.82;
      } else if (isGliding) {
        const elapsed = timestamp - glideStartTime;
        const progress = Math.min(1.0, Math.max(0.0, elapsed / glideDuration));
        const eased = discGlideEase(progress);
        const prevIdx = currentDiscIndex;
        currentDiscIndex = glideStartPos + (glideTargetPos - glideStartPos) * eased;
        velocity = (currentDiscIndex - prevIdx) / Math.max(0.001, dt);

        if (progress >= 1.0) {
          currentDiscIndex = glideTargetPos;
          isGliding = false;
          velocity = 0;
          updateStageHUD();
          const activeDisc = discsTrack && discsTrack.children[glideTargetPos];
          if (sketchWrapper && activeDisc && hoveredDiscIndex === null && sketchWrapper.parentElement !== activeDisc) {
            activeDisc.appendChild(sketchWrapper);
          }
        }
      }

      // Flow dynamics from movement velocity
      const targetLean = Math.max(-0.25, Math.min(0.25, Math.sign(velocity) * Math.sqrt(Math.abs(velocity)) * 0.065));
      const targetBank = -targetLean * 24;
      const targetDip = Math.min(12, Math.abs(velocity) * 1.8);

      flowLean += (targetLean - flowLean) * Math.min(1, dt * 14);
      flowBank += (targetBank - flowBank) * Math.min(1, dt * 14);
      flowDip += (targetDip - flowDip) * Math.min(1, dt * 14);

      updateDiscsPositions();

      const isStationary = !isGliding && !isDragging &&
                           Math.abs(flowLean) < 0.002 &&
                           Math.abs(flowBank) < 0.05 &&
                           Math.abs(flowDip) < 0.05 &&
                           Math.abs(mouseTiltX - currentTiltX) < 0.04;

      if (!isStationary) {
        animFrameId = requestAnimationFrame(step);
      } else {
        flowLean = 0;
        flowBank = 0;
        flowDip = 0;
        updateDiscsPositions();
        animFrameId = null;
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    try {
      if (e && e.pointerId && reelStage && reelStage.hasPointerCapture && reelStage.hasPointerCapture(e.pointerId)) {
        reelStage.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}

    const projected = currentDiscIndex + dragVelocity * 1.5;
    targetDiscIndex = Math.max(0, Math.min(stashItems.length - 1, Math.round(projected)));
    dragVelocity = 0;
    startGlidingTo(targetDiscIndex);

    setTimeout(() => {
      hasDragged = false;
      const activeIdx = Math.round(currentDiscIndex);
      const activeDisc = discsTrack && discsTrack.children[activeIdx];
      if (sketchWrapper && activeDisc && hoveredDiscIndex === null && sketchWrapper.parentElement !== activeDisc) {
        activeDisc.appendChild(sketchWrapper);
      }
    }, 40);
  }

  if (reelStage) {
    reelStage.addEventListener('dragstart', (e) => e.preventDefault());

    reelStage.addEventListener('pointerdown', (e) => {
      isDragging = true;
      hasDragged = false;
      startPointerX = e.clientX;
      startPointerY = e.clientY;
      lastPointerX = e.clientX;
      dragVelocity = 0;
      startReelLoop();
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;

      const distX = Math.abs(e.clientX - startPointerX);
      const distY = Math.abs(e.clientY - startPointerY);
      if (distX > 8 || distY > 8) {
        hasDragged = true;
        setSketchHover(false);
      }

      const deltaX = e.clientX - lastPointerX;
      lastPointerX = e.clientX;

      dragVelocity = -deltaX * 0.12;
      targetDiscIndex -= deltaX / 280;

      targetDiscIndex = Math.max(-0.4, Math.min(stashItems.length - 0.6, targetDiscIndex));
      startReelLoop();
    });

    reelStage.addEventListener('pointerleave', () => {
      if (!isDragging && hoveredDiscIndex === null) {
        mouseTiltX = 0;
        mouseTiltY = 0;
        setSketchHover(false);
      }
    });

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    reelStage.addEventListener('pointercancel', endDrag);
    reelStage.addEventListener('lostpointercapture', endDrag);

    let stageWheelAccumulator = 0;
    let stageWheelTimeout = null;

    function handleReelWheel(e) {
      // Prioritize vertical wheel scrolling (e.deltaY) or horizontal (e.deltaX)
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 1) return;

      e.preventDefault();

      // Give tactile kinetic momentum impulse
      dragVelocity += (delta > 0 ? 0.08 : -0.08);
      stageWheelAccumulator += delta;

      // Threshold: 80 matches standard mouse wheel tick (~100) or trackpad flick for precise 1-disc advance
      const threshold = 80;
      if (Math.abs(stageWheelAccumulator) >= threshold) {
        const dir = stageWheelAccumulator > 0 ? 1 : -1;
        const next = Math.max(0, Math.min(stashItems.length - 1, targetDiscIndex + dir));
        stageWheelAccumulator = 0;
        if (next !== targetDiscIndex) {
          targetDiscIndex = next;
          updateStageHUD();
          startGlidingTo(targetDiscIndex);
        }
      }

      startReelLoop();

      clearTimeout(stageWheelTimeout);
      stageWheelTimeout = setTimeout(() => {
        stageWheelAccumulator = 0;
        dragVelocity = 0;
        const activeIdx = Math.round(currentDiscIndex);
        const activeDisc = discsTrack && discsTrack.children[activeIdx];
        if (sketchWrapper && activeDisc && hoveredDiscIndex === null && sketchWrapper.parentElement !== activeDisc) {
          activeDisc.appendChild(sketchWrapper);
        }
      }, 140);
    }

    reelStage.addEventListener('wheel', handleReelWheel, { passive: false });
  }

  function navigateReel(direction) {
    const next = targetDiscIndex + direction;
    if (next >= 0 && next < stashItems.length) {
      targetDiscIndex = next;
      updateStageHUD();
      startGlidingTo(targetDiscIndex);
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => navigateReel(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateReel(1));

  // --- Detail Sheet View
  function openDetailView(item) {
    if (!detailSheet || !item) return;

    if (detailTitle) detailTitle.textContent = item.title;
    if (detailDirected) detailDirected.textContent = item.source || 'Local Stash';
    if (detailSource) detailSource.textContent = item.time || 'Saved';
    if (detailYear) detailYear.textContent = item.year || '2026';
    if (detailType) detailType.textContent = item.type;
    if (detailColor) detailColor.textContent = item.color || PALETTE.lemonLime;
    if (detailUrlText) detailUrlText.textContent = item.content;

    const isUrl = /^https?:\/\//i.test(item.content);
    if (detailPrimaryAction) {
      if (isUrl) {
        detailPrimaryAction.href = item.content;
        detailPrimaryAction.querySelector('span').textContent = 'OPEN RESOURCE ↗';
        detailPrimaryAction.style.display = 'inline-block';
      } else if (item.image) {
        detailPrimaryAction.href = item.image;
        detailPrimaryAction.querySelector('span').textContent = 'VIEW FULL IMAGE ↗';
        detailPrimaryAction.style.display = 'inline-block';
      } else {
        detailPrimaryAction.href = '#';
        detailPrimaryAction.querySelector('span').textContent = 'COPY MEMO TEXT';
        detailPrimaryAction.onclick = (e) => {
          e.preventDefault();
          navigator.clipboard.writeText(item.content);
          detailPrimaryAction.querySelector('span').textContent = 'COPIED TO CLIPBOARD!';
          setTimeout(() => {
            detailPrimaryAction.querySelector('span').textContent = 'COPY MEMO TEXT';
          }, 1800);
        };
      }
    }

    if (peekDiscAnchor) {
      peekDiscAnchor.innerHTML = '';
      const peek = buildDiscElement(item, 0);
      peekDiscAnchor.appendChild(peek);
    }

    if (detailDiscardAction) {
      detailDiscardAction.onclick = () => {
        discardItem(item.id);
        closeDetailView();
      };
    }

    detailSheet.classList.add('active');
    detailSheet.setAttribute('aria-hidden', 'false');
  }

  function closeDetailView() {
    if (!detailSheet) return;
    detailSheet.classList.remove('active');
    detailSheet.setAttribute('aria-hidden', 'true');
  }

  if (closeDetailBtn) closeDetailBtn.addEventListener('click', closeDetailView);
  if (openDetailBtn) {
    openDetailBtn.addEventListener('click', () => {
      const activeIdx = Math.round(currentDiscIndex);
      const activeItem = stashItems[activeIdx];
      if (!activeItem) return;
      const targetUrl = getTargetUrl(activeItem);
      if (targetUrl) {
        window.location.href = targetUrl;
      } else if (activeItem.image && (activeItem.image.startsWith('http') || activeItem.image.startsWith('assets/'))) {
        window.location.href = activeItem.image;
      } else {
        openDetailView(activeItem);
      }
    });
  }

  function discardItem(id) {
    stashItems = stashItems.filter((i) => i.id !== id);
    if (targetDiscIndex >= stashItems.length) {
      targetDiscIndex = Math.max(0, stashItems.length - 1);
    }
    saveStash();
    renderTrack();
    startReelLoop();
  }

  if (clearStashBtn) {
    clearStashBtn.addEventListener('click', () => {
      if (confirm('Clear all items from your memory stash?')) {
        stashItems = [];
        targetDiscIndex = 0;
        currentDiscIndex = 0;
        saveStash();
        renderTrack();
      }
    });
  }

  // --- Clipboard & Ingestion (Ctrl+V)
  function addDiscToStash(newItem) {
    stashItems.unshift(newItem);
    targetDiscIndex = 0;
    saveStash();
    renderTrack();
    startReelLoop();
  }

  document.addEventListener('paste', (e) => {
    const clipboard = e.clipboardData;
    if (!clipboard) return;

    if (clipboard.files && clipboard.files.length > 0) {
      for (let i = 0; i < clipboard.files.length; i++) {
        const file = clipboard.files[i];
        if (file.type.startsWith('image/')) {
          e.preventDefault();
          readAndStashImage(file);
          return;
        }
      }
    }

    const text = (clipboard.getData('text/plain') || clipboard.getData('text') || '').trim();
    if (text) {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
      const isUrl = /^https?:\/\//i.test(text);
      const media = isUrl ? resolveMediaForUrl(text) : null;
      const host = media && media.domain ? media.domain.toUpperCase() : 'WEB RESOURCE';

      const newDisc = {
        id: `disc-${Date.now()}`,
        title: isUrl ? host : 'Clipboard Scratch',
        type: media && media.isYouTube ? 'YouTube Video' : (isUrl ? 'Web Resource' : 'Working Memo'),
        content: text,
        image: media ? media.thumbnail : '',
        icon: media ? media.icon : '',
        time: 'Pasted just now',
        year: String(new Date().getFullYear()),
        source: text,
        quote: isUrl ? `"Saved resource: ${text.substring(0, 75)}"` : `"${text.substring(0, 75)}"`,
        color: PALETTE.lemonLime
      };
      addDiscToStash(newDisc);
    }
  });

  function readAndStashImage(file) {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUri = evt.target.result;
      const newDisc = {
        id: `disc-${Date.now()}`,
        title: file.name ? file.name.replace(/\.[^/.]+$/, '') : 'Pasted Clipping',
        type: 'Image Clipping',
        content: dataUri,
        image: dataUri,
        time: 'Pasted Screenshot',
        year: String(new Date().getFullYear()),
        source: 'Screen Clipboard',
        quote: '"Visual image captured directly to memory stash."',
        color: PALETTE.lemonLime
      };
      addDiscToStash(newDisc);
    };
    reader.readAsDataURL(file);
  }

  if (filePicker) {
    filePicker.addEventListener('change', () => {
      if (filePicker.files && filePicker.files[0]) {
        readAndStashImage(filePicker.files[0]);
        filePicker.value = '';
      }
    });
  }

  // --- Add Memo Modal (+ Note)
  if (addMemoBtn && noteModal) {
    addMemoBtn.addEventListener('click', () => {
      noteModal.showModal();
    });
  }

  if (closeNoteModal && noteModal) {
    closeNoteModal.addEventListener('click', () => noteModal.close());
  }

  if (noteForm) {
    noteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = (noteTitleInput ? noteTitleInput.value : '').trim();
      const content = (noteContentInput ? noteContentInput.value : '').trim();
      const color = noteColorSelect ? noteColorSelect.value : PALETTE.lemonLime;
      if (!title || !content) return;

      const isUrl = /^https?:\/\//i.test(content);
      const media = isUrl ? resolveMediaForUrl(content) : null;
      const newDisc = {
        id: `disc-${Date.now()}`,
        title: title || (media && media.domain ? media.domain.toUpperCase() : 'Custom Note'),
        type: media && media.isYouTube ? 'YouTube Video' : (isUrl ? 'Web Resource' : 'Working Memo'),
        content,
        image: media ? media.thumbnail : '',
        icon: media ? media.icon : '',
        time: 'Just created',
        year: String(new Date().getFullYear()),
        source: isUrl ? content : 'Manual Entry',
        quote: `"${content.substring(0, 80)}"`,
        color
      };

      addDiscToStash(newDisc);
      noteForm.reset();
      noteModal.close();
    });
  }

  // --- Omnibar Chassis & Hotkey Pill Click Focus
  const hotkeyPill = document.querySelector('.hotkey-pill');
  if (hotkeyPill) {
    hotkeyPill.setAttribute('role', 'button');
    hotkeyPill.setAttribute('tabindex', '0');
    hotkeyPill.setAttribute('title', 'Focus Search Omnibar (/)');
    const focusSearchFromPill = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    };
    hotkeyPill.addEventListener('click', focusSearchFromPill);
    hotkeyPill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        focusSearchFromPill(e);
      }
    });
  }

  const omnibarChassis = document.querySelector('.omnibar-chassis');
  if (omnibarChassis) {
    omnibarChassis.addEventListener('click', (e) => {
      if (e.target !== searchSubmitBtn && searchInput && document.activeElement !== searchInput) {
        searchInput.focus();
      }
    });
  }

  // --- Shortcuts Dialog
  if (helpToggle && shortcutsDialog) {
    helpToggle.addEventListener('click', () => shortcutsDialog.showModal());
  }
  if (closeDialogBtn && shortcutsDialog) {
    closeDialogBtn.addEventListener('click', () => shortcutsDialog.close());
  }

  // Clicking the search shortcut row in shortcuts modal focuses search
  if (shortcutsDialog) {
    const focusSearchRow = Array.from(shortcutsDialog.querySelectorAll('.sheet-row')).find(row => {
      const text = row.textContent || '';
      return text.includes('Focus Search') || text.includes('/');
    });
    if (focusSearchRow) {
      focusSearchRow.style.cursor = 'pointer';
      focusSearchRow.addEventListener('click', () => {
        shortcutsDialog.close();
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      });
    }
  }

  // --- Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    const activeEl = document.activeElement;
    const isTextInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
    const isModalOpen = (addSiteDialog && addSiteDialog.open) ||
                        (deleteConfirmDialog && deleteConfirmDialog.open) ||
                        (shortcutsDialog && shortcutsDialog.open) ||
                        (wallpaperDialog && wallpaperDialog.open) ||
                        (noteModal && noteModal.open);

    if (e.key === 'Escape') {
      closeDetailView();
      toggleMobileLauncher(false);
      if (addSiteDialog && addSiteDialog.open) addSiteDialog.close();
      if (deleteConfirmDialog && deleteConfirmDialog.open) deleteConfirmDialog.close();
      if (shortcutsDialog && shortcutsDialog.open) shortcutsDialog.close();
      if (wallpaperDialog && wallpaperDialog.open) wallpaperDialog.close();
      if (noteModal && noteModal.open) noteModal.close();
      if (activeEl === searchInput) searchInput.blur();
      return;
    }

    if (isModalOpen) return;

    // Pressing '/' moves focus to the search omnibar (standard web omnibar shortcut)
    if (!isTextInput && e.key === '/') {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    // If hovering on a disc, or if no input is actively being edited, Delete/Backspace prompts deletion
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const targetIdx = (hoveredDiscIndex !== null && stashItems[hoveredDiscIndex])
        ? hoveredDiscIndex
        : (!isTextInput ? Math.round(currentDiscIndex) : null);
      if (targetIdx !== null && stashItems[targetIdx]) {
        e.preventDefault();
        promptDiscDeleteConfirmation(stashItems[targetIdx], targetIdx);
        return;
      }
    }

    if (isTextInput) return; else if (e.key === 'ArrowUp') {
      cycleActiveSite(-1);
    } else if (e.key === 'ArrowDown') {
      cycleActiveSite(1);
    } else if (e.key === 'Enter') {
      if (document.activeElement === sitesWheelContainer || sitesWheelContainer.contains(document.activeElement)) {
        if (userSites[activeSiteIndex]) {
          window.location.href = userSites[activeSiteIndex].url;
        }
      }
    } else if (e.key >= '1' && e.key <= '9') {
      const idx = parseInt(e.key, 10) - 1;
      if (userSites[idx]) {
        e.preventDefault();
        window.location.href = userSites[idx].url;
      }
    }
  });

  // --- Authentic A24 Procedural Kinetic Scribble Engine
  function initA24ScribbleEngine() {
    const canvas = document.getElementById('scribble-canvas');
    if (!canvas || !sketchWrapper) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 560;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const config = {
      fps: 10,
      points: 24,
      jitter: 0.028,
      loops: 2,
      loopGap: 0.045,
      padding: 0.06,
      width: 0.014,
      sweep: 0.68,
      sweepJitter: 0.38,
      inProgression: [0.35, 0.65, 0.88, 1.0],
      outProgression: [0.75, 0.45, 0.18],
      color: '#CBEF43'
    };

    let state = 'hidden';
    let animIndex = 0;
    let lastTickTime = 0;
    let isHovered = false;
    let animFrame = null;

    function renderRibbon(scaleFactor) {
      ctx.clearRect(0, 0, size, size);
      if (scaleFactor <= 0.01) return;

      const cx = size / 2;
      const cy = size / 2;
      const baseR = 225;

      ctx.fillStyle = config.color;

      for (let loopIdx = 0; loopIdx < config.loops; loopIdx++) {
        const loopR = baseR * (1 + config.padding + loopIdx * config.loopGap);
        const halfW = baseR * config.width * 0.5;
        const sweepFrac = Math.max(0.12, Math.min(1.0, config.sweep * (1 + (Math.random() - 0.5) * config.sweepJitter))) * scaleFactor;
        const sweepRad = Math.PI * 2 * sweepFrac;
        const startAngle = Math.random() * Math.PI * 2;

        const jitterFactors = [];
        for (let i = 0; i <= config.points; i++) {
          jitterFactors.push(1 + (Math.random() - 0.5) * 2 * config.jitter);
        }

        const N = config.points * 3;
        const innerPts = [];
        const outerPts = [];

        for (let step = 0; step <= N; step++) {
          const t = step / N;
          const angle = startAngle + t * sweepRad;
          const u = t * config.points * sweepFrac;
          const d = Math.floor(u);
          const f = Math.min(config.points, d + 1);
          const p = u - d;
          const m = p * p * (3 - 2 * p);
          const hVal = jitterFactors[d] * (1 - m) + jitterFactors[f] * m;
          const g = Math.min(1.0, Math.min(t, 1 - t) * 14 + 0.15);

          const rInner = loopR * hVal - halfW * g;
          const rOuter = loopR * hVal + halfW * g;

          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);

          innerPts.push({ x: cx + cosA * rInner, y: cy + sinA * rInner });
          outerPts.push({ x: cx + cosA * rOuter, y: cy + sinA * rOuter });
        }

        ctx.beginPath();
        ctx.moveTo(outerPts[0].x, outerPts[0].y);
        for (let i = 1; i < outerPts.length; i++) {
          ctx.lineTo(outerPts[i].x, outerPts[i].y);
        }
        for (let i = innerPts.length - 1; i >= 0; i--) {
          ctx.lineTo(innerPts[i].x, innerPts[i].y);
        }
        ctx.closePath();
        ctx.fill();
      }

      const microRot = (Math.random() * 1.6 - 0.8).toFixed(2);
      const microScale = (0.995 + Math.random() * 0.01).toFixed(3);
      const shiftX = (currentTiltY * 0.4).toFixed(1);
      const shiftY = (-currentTiltX * 0.4).toFixed(1);
      sketchWrapper.style.transform = `translate(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px)) rotate(${microRot}deg) scale(${microScale})`;
    }

    function tick(now) {
      const interval = 1000 / config.fps;
      if (now - lastTickTime >= interval) {
        lastTickTime = now;

        if (state === 'in') {
          if (animIndex < config.inProgression.length) {
            renderRibbon(config.inProgression[animIndex]);
            animIndex++;
          } else {
            state = 'on';
            renderRibbon(1.0);
          }
        } else if (state === 'on') {
          renderRibbon(1.0);
        } else if (state === 'out') {
          if (animIndex < config.outProgression.length) {
            renderRibbon(config.outProgression[animIndex]);
            animIndex++;
          } else {
            state = 'hidden';
            ctx.clearRect(0, 0, size, size);
            sketchWrapper.classList.remove('is-hovered');
            animFrame = null;
            return;
          }
        }
      }

      if (state !== 'hidden') {
        animFrame = requestAnimationFrame(tick);
      } else {
        animFrame = null;
      }
    }

    setSketchHover = (hovered) => {
      if (hovered) {
        if (!isHovered) {
          isHovered = true;
          state = 'in';
          animIndex = 0;
          lastTickTime = 0;
          sketchWrapper.classList.add('is-hovered');
          if (!animFrame) animFrame = requestAnimationFrame(tick);
        }
      } else {
        if (isHovered) {
          isHovered = false;
          state = 'out';
          animIndex = 0;
          lastTickTime = 0;
          if (!animFrame) animFrame = requestAnimationFrame(tick);
        }
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (animFrame) {
          cancelAnimationFrame(animFrame);
          animFrame = null;
        }
      } else if (isHovered && !animFrame) {
        animFrame = requestAnimationFrame(tick);
      }
    });
  }

  // --- Wallpaper Management
  const WALLPAPER_PRESETS = {
    basalt: {
      name: 'Dark Basalt',
      url: 'assets/dark-basalt.jpg'
    },
    iceland: {
      name: 'Iceland Black Sand',
      url: 'assets/iceland-sand.jpg'
    },
    glacier: {
      name: 'White Desert Glacier',
      url: 'assets/white-desert.jpg'
    }
  };

  function applyWallpaper(bgUrl, dimmerVal, blurVal) {
    if (!bgUrl) bgUrl = 'assets/dark-basalt.jpg';
    if (dimmerVal === undefined || dimmerVal === null) {
      dimmerVal = localStorage.getItem('brave_wallpaper_dimmer') || '72';
    }
    if (blurVal === undefined || blurVal === null) {
      blurVal = localStorage.getItem('brave_wallpaper_blur') || '0';
    }

    const dimmerFraction = (parseInt(dimmerVal, 10) / 100).toFixed(2);
    const scrim = `rgba(30, 25, 29, ${dimmerFraction})`;

    let resolved = bgUrl;
    if (!bgUrl.startsWith('data:') && !bgUrl.startsWith('http')) {
      if (!bgUrl.includes('/')) {
        resolved = `assets/${bgUrl}`;
      } else if (bgUrl.startsWith('./')) {
        resolved = bgUrl.replace(/^\.\//, '');
      }
    }

    const blurNum = parseInt(blurVal, 10) || 0;
    const blurPx = Math.round((blurNum / 100) * 28);

    if (wallpaperBackdrop) {
      wallpaperBackdrop.style.backgroundImage = `linear-gradient(${scrim}, ${scrim}), url('${resolved}')`; /* taste-skill-ignore */
      wallpaperBackdrop.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
    }

    document.body.style.backgroundImage = `linear-gradient(${scrim}, ${scrim}), url('${resolved}')`; /* taste-skill-ignore */
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';

    if (wallpaperDimmerSlider) wallpaperDimmerSlider.value = String(dimmerVal);
    if (dimmerPercentage) dimmerPercentage.textContent = `${dimmerVal}%`;

    if (wallpaperBlurSlider) wallpaperBlurSlider.value = String(blurVal);
    if (blurPercentage) blurPercentage.textContent = `${blurVal}%`;
  }

  function processWallpaperFile(file, callback) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1920;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        callback(optimizedDataUrl);
      };
      img.onerror = () => {
        callback(loadEvt.target.result);
      };
      img.src = loadEvt.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initWallpaper() {
    const savedPreset = localStorage.getItem('brave_wallpaper_preset') || 'basalt';
    const savedCustomUrl = localStorage.getItem('brave_wallpaper_custom_url') || '';
    const savedDimmer = localStorage.getItem('brave_wallpaper_dimmer') || '72';
    const savedBlur = localStorage.getItem('brave_wallpaper_blur') || '0';

    let currentBgUrl = 'assets/dark-basalt.jpg';
    if (savedPreset === 'custom' && savedCustomUrl) {
      currentBgUrl = savedCustomUrl;
      if (customPresetPreview) {
        customPresetPreview.style.backgroundImage = `url('${savedCustomUrl}')`;
        customPresetPreview.innerHTML = '';
      }
      if (customUploadStatus) customUploadStatus.textContent = 'Custom Loaded';
    } else if (WALLPAPER_PRESETS[savedPreset]) {
      currentBgUrl = WALLPAPER_PRESETS[savedPreset].url;
    }

    applyWallpaper(currentBgUrl, savedDimmer, savedBlur);

    wallpaperPresetCards.forEach((card) => {
      const isMatch = card.dataset.preset === savedPreset;
      card.classList.toggle('active', isMatch);
      card.setAttribute('aria-checked', String(isMatch));
    });

    wallpaperPresetCards.forEach((card) => {
      card.addEventListener('click', (e) => {
        const preset = card.dataset.preset;
        const currentDimmer = wallpaperDimmerSlider ? wallpaperDimmerSlider.value : 72;
        const currentBlur = wallpaperBlurSlider ? wallpaperBlurSlider.value : 0;
        if (preset === 'custom') {
          const hasSaved = Boolean(localStorage.getItem('brave_wallpaper_custom_url'));
          const isAlreadyActive = card.classList.contains('active');
          if (!hasSaved || isAlreadyActive || e.target.closest('#custom-preset-preview')) {
            if (wallpaperFileInput) wallpaperFileInput.click();
            return;
          }
          localStorage.setItem('brave_wallpaper_preset', 'custom');
          applyWallpaper(localStorage.getItem('brave_wallpaper_custom_url'), currentDimmer, currentBlur);
        } else if (WALLPAPER_PRESETS[preset]) {
          localStorage.setItem('brave_wallpaper_preset', preset);
          applyWallpaper(WALLPAPER_PRESETS[preset].url, currentDimmer, currentBlur);
        }

        wallpaperPresetCards.forEach((c) => {
          const active = c === card;
          c.classList.toggle('active', active);
          c.setAttribute('aria-checked', String(active));
        });
      });
    });

    if (customWallpaperCard && wallpaperFileInput) {
      customWallpaperCard.addEventListener('dblclick', () => wallpaperFileInput.click());

      wallpaperFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        processWallpaperFile(file, (dataUrl) => {
          try {
            localStorage.setItem('brave_wallpaper_custom_url', dataUrl);
            localStorage.setItem('brave_wallpaper_preset', 'custom');
          } catch (err) {
            console.warn('Storage quota reached for custom background; using in-memory only.', err);
          }

          if (customPresetPreview) {
            customPresetPreview.style.backgroundImage = `url('${dataUrl}')`;
            customPresetPreview.innerHTML = '';
          }
          if (customUploadStatus) customUploadStatus.textContent = file.name.substring(0, 16);

          wallpaperPresetCards.forEach((c) => {
            const isCustom = c.dataset.preset === 'custom';
            c.classList.toggle('active', isCustom);
            c.setAttribute('aria-checked', String(isCustom));
          });

          applyWallpaper(dataUrl, wallpaperDimmerSlider ? wallpaperDimmerSlider.value : 72, wallpaperBlurSlider ? wallpaperBlurSlider.value : 0);
        });
      });
    }

    if (wallpaperDimmerSlider) {
      wallpaperDimmerSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        const activeCard = document.querySelector('.wallpaper-preset-card.active');
        let bg = 'assets/dark-basalt.jpg';
        if (activeCard) {
          const p = activeCard.dataset.preset;
          if (p === 'custom') bg = localStorage.getItem('brave_wallpaper_custom_url') || bg;
          else if (WALLPAPER_PRESETS[p]) bg = WALLPAPER_PRESETS[p].url;
        }
        applyWallpaper(bg, val, wallpaperBlurSlider ? wallpaperBlurSlider.value : 0);
        localStorage.setItem('brave_wallpaper_dimmer', val);
      });
    }

    if (wallpaperBlurSlider) {
      wallpaperBlurSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        const activeCard = document.querySelector('.wallpaper-preset-card.active');
        let bg = 'assets/dark-basalt.jpg';
        if (activeCard) {
          const p = activeCard.dataset.preset;
          if (p === 'custom') bg = localStorage.getItem('brave_wallpaper_custom_url') || bg;
          else if (WALLPAPER_PRESETS[p]) bg = WALLPAPER_PRESETS[p].url;
        }
        applyWallpaper(bg, wallpaperDimmerSlider ? wallpaperDimmerSlider.value : 72, val);
        localStorage.setItem('brave_wallpaper_blur', val);
      });
    }

    if (resetWallpaperBtn) {
      resetWallpaperBtn.addEventListener('click', () => {
        localStorage.removeItem('brave_wallpaper_preset');
        localStorage.removeItem('brave_wallpaper_custom_url');
        localStorage.removeItem('brave_wallpaper_dimmer');
        localStorage.removeItem('brave_wallpaper_blur');

        if (customPresetPreview) {
          customPresetPreview.style.backgroundImage = 'none';
          customPresetPreview.innerHTML = '<span class="custom-upload-icon">+</span>';
        }
        if (customUploadStatus) customUploadStatus.textContent = 'Upload from device';

        wallpaperPresetCards.forEach((c) => {
          const isBasalt = c.dataset.preset === 'basalt';
          c.classList.toggle('active', isBasalt);
          c.setAttribute('aria-checked', String(isBasalt));
        });

        applyWallpaper('assets/dark-basalt.jpg', 72, 0);
      });
    }

    if (wallpaperToggle && wallpaperDialog) {
      wallpaperToggle.addEventListener('click', () => {
        wallpaperDialog.showModal();
      });
    }
    if (closeWallpaperBtn && wallpaperDialog) {
      closeWallpaperBtn.addEventListener('click', () => wallpaperDialog.close());
    }
    if (confirmWallpaperBtn && wallpaperDialog) {
      confirmWallpaperBtn.addEventListener('click', () => wallpaperDialog.close());
    }
  }

  // --- Initial Mount
  renderSitesTrack();
  renderTrack();
  startReelLoop();
  initA24ScribbleEngine();
  initWallpaper();

})();

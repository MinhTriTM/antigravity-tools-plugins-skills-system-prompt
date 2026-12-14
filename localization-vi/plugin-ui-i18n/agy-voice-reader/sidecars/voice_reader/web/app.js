(() => {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY_COLS = 'agy_voice_vocab_cols';

  // Header & Nav
  const speakingBadge = $('speaking-badge');
  const quickAccentBtn = $('quick-accent-btn');
  const shortcutPill = $('shortcut-pill');
  const hotkeyBanner = $('hotkey-banner');
  const hotkeyBannerText = $('hotkey-banner-text');
  const hotkeySetupBtn = $('hotkey-setup-btn');
  const vocabCountEl = $('vocab-count');
  const libraryCount = $('library-count');

  // Word Tab
  const convSelect = $('conv-select');
  const refreshConvBtn = $('refresh-conv-btn');
  const annotatedSection = $('annotated-section');
  const annotatedCountEl = $('annotated-count');
  const annotatedGridEl = $('annotated-grid');
  const generalSection = $('general-section');
  const generalHeadEl = $('general-head');
  const generalCountEl = $('general-count');
  const vocabGridEl = $('vocab-grid');

  // Library Tab
  const subVocabBtn = $('sub-vocab-btn');
  const subHistoryBtn = $('sub-history-btn');
  const exportVocabBtn = $('export-vocab-btn');
  const clearHistoryBtn = $('clear-history-btn');
  const libraryListEl = $('library-list');

  // Settings Tab
  const setBilingualPrompt = $('set-bilingual-prompt');
  const vocabLevelSelect = $('vocab-level-select');
  const vocabDensitySelect = $('vocab-density-select');
  const engineSelect = $('engine-select');
  const edgeOption = $('edge-option');
  const accentSelect = $('accent-select');
  const rateSelect = $('rate-select');
  const testVoiceBtn = $('test-voice-btn');
  const shortcutSelect = $('shortcut-select');
  const applyShortcutBtn = $('apply-shortcut-btn');
  const setForceTouch = $('set-force-touch');
  const setForceTouchAgyOnly = $('set-force-touch-agy-only');
  const edgeUsSelect = $('edge-us-select');
  const edgeUkSelect = $('edge-uk-select');
  const edgeZhSelect = $('edge-zh-select');
  const setFastWord = $('set-fast-word');
  const setClipWatch = $('set-clip-watch');
  const setClipAgyOnly = $('set-clip-agy-only');
  const voiceUsSelect = $('voice-us-select');
  const voiceUkSelect = $('voice-uk-select');
  const voiceZhSelect = $('voice-zh-select');

  // Word Spotlight Drawer
  const wordDrawer = $('word-drawer');
  const drawerWord = $('drawer-word');
  const drawerPhonetics = $('drawer-phonetics');
  const drawerBody = $('drawer-body');
  const drawerSlow = $('drawer-slow');
  const drawerStar = $('drawer-star');
  const drawerClose = $('drawer-close');

  // Bottom Mini-Player Dock
  const nowPlaying = $('now-playing');
  const npText = $('np-text');
  const npEngine = $('np-engine');
  const npExamples = $('np-examples');
  const npUs = $('np-us');
  const npUk = $('np-uk');
  const npSlow = $('np-slow');
  const npReplay = $('np-replay');
  const npStar = $('np-star');
  const stopBtn = $('stop-btn');
  const toastEl = $('toast');

  function loadSavedCols() {
    try {
      const saved = Number(window.localStorage?.getItem(STORAGE_KEY_COLS));
      if (saved === 1 || saved === 2 || saved === 3) return saved;
    } catch {
      // ignore sandboxed storage errors
    }
    return 2;
  }

  function saveCols(cols) {
    try {
      window.localStorage?.setItem(STORAGE_KEY_COLS, String(cols));
    } catch {
      // ignore
    }
  }

  const state = {
    settings: {},
    status: { speaking: false, currentText: '', edgeTtsAvailable: true },
    hotkeyStatus: { installed: false, running: false, trusted: false, shortcutKey: 'double_opt' },
    history: [],
    vocab: [],
    voices: [],
    edgeVoices: { US: [], UK: [], AU: [], ZH: [] },
    shortcutPresets: [],
    vocabLevelPresets: [
      { id: '3500-4500', label: '3500 ~ 4500 (CET-4 · Từ vựng cốt lõi tần suất cao)' },
      { id: '5000-6500', label: '5000 ~ 6500 (CET-6 / IELTS 6.5 · Diễn đạt tự nhiên thực dụng)' },
      { id: '7000-8000', label: '7000 ~ 8000 (Mặc định khuyên dùng · IELTS 7+ / Giao tiếp kỹ thuật nâng cao)' },
      { id: '9000-12000', label: '9000 ~ 12000 (GRE / Chuyên sâu bản ngữ · Học thuật & tu từ)' },
    ],
    vocabDensityPresets: [
      { id: '1-2', label: 'Mỗi lần 1–2 cụm từ (Nhẹ nhàng, tự nhiên)' },
      { id: '2-3', label: 'Mỗi lần 2–3 cụm từ (Cân bằng, khuyên dùng)' },
      { id: '4-5', label: 'Mỗi lần 4–5 cụm từ (Tăng cường chuyên sâu)' },
    ],
    transcript: null,
    selectedConversation: 'auto',
    vocabFilter: 'all', // 'all' | 'key'
    vocabCols: loadSavedCols(),
    activeTab: 'conversation',
    libraryView: 'vocab',
    lastSpokenText: '',
    lastTranscriptMtime: 0,
    drawerOpen: false,
    drawerWordText: '',
    drawerLocalMeta: null,
    drawerLookupSeq: 0,
    dictMemCache: new Map(),
    toastTimer: null,
    pollTimer: null,
    inFlight: false,
  };

  function getSidecarFetch() {
    return window.sidecar?.fetch ? window.sidecar.fetch.bind(window.sidecar) : window.fetch.bind(window);
  }

  function getPaneConversationId() {
    return (window.sidecar?.conversationId || urlParams.get('conversationId') || '').trim();
  }

  async function apiGet(path) {
    const f = getSidecarFetch();
    const res = await f(path, { method: 'GET' });
    if (!res.ok) {
      const err = new Error(`GET ${path}: ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  async function apiPost(path, body = {}) {
    const f = getSidecarFetch();
    const res = await f(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = new Error(`POST ${path}: ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightTerm(sentence, term) {
    const safeSentence = escapeHtml(sentence);
    const cleanTerm = String(term || '').trim();
    if (!cleanTerm || cleanTerm.length < 2) return safeSentence;
    const escapedTerm = escapeHtml(cleanTerm).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safeSentence.replace(new RegExp(`(${escapedTerm})`, 'gi'), '<mark>$1</mark>');
    } catch {
      return safeSentence;
    }
  }

  function showToast(msg, durationMs = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, durationMs);
  }

  function syncThemeFromBackground() {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--background, #111318)';
    document.documentElement.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    const nums = (c.match(/[\d.]+/g) || []).map(Number);
    if (nums.length < 3) return;
    const scale = c.startsWith('color(') ? 1 : 255;
    const [r, g, b] = nums.slice(0, 3).map((v) => v / scale);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const theme = lum < 0.5 ? 'dark' : 'light';
    if (document.documentElement.dataset.theme !== theme) {
      document.documentElement.dataset.theme = theme;
    }
  }

  function isStarred(text) {
    const key = String(text || '').trim().toLowerCase();
    return state.vocab.some((v) => String(v.text || '').toLowerCase() === key);
  }

  function findVocabMeta(word) {
    const key = String(word || '').trim().toLowerCase();
    const list = state.transcript?.vocabulary || [];
    return list.find((item) => item.text.toLowerCase() === key) || null;
  }

  function formatShortcutDisplay(keyEq) {
    if (keyEq === 'double_opt') return 'Nhấn đúp ⌥';
    if (keyEq === 'double_cmd') return 'Nhấn đúp ⌘';
    if (keyEq === '~ ') return '⌥Space';
    const preset = state.shortcutPresets.find((p) => p.keyEquivalent === keyEq);
    if (preset) return preset.display;
    return String(keyEq || 'double_opt')
      .replace('@', '⌘')
      .replace('^', '⌃')
      .replace('~', '⌥')
      .replace('$', '⇧')
      .toUpperCase();
  }

  function formatEngineLabel(engine, accent, voice) {
    if (engine === 'edge') return voice ? `Neural · ${voice}` : `Neural · ${accent || 'US'}`;
    if (engine === 'online') return voice || `${accent || 'US'} Siêu tốc`;
    return voice ? `Cục bộ · ${voice}` : `Cục bộ · ${accent || 'US'}`;
  }

  function formatSourceLabel(source) {
    if (source === 'clipboard') return 'Sao chép ⌘C';
    if (source === 'selection') return 'Bôi đen';
    if (source === 'chip') return 'Thẻ từ vựng';
    if (source === 'example') return 'Ví dụ ngữ cảnh';
    if (source === 'double_opt') return 'Nhấn đúp ⌥';
    if (source === 'double_cmd') return 'Nhấn đúp ⌘';
    if (source === 'force_touch') return 'Force Click bàn di chuột';
    if (source === 'hotkey') return 'Phím tắt toàn cục';
    if (source === 'service') return 'Dịch vụ phím tắt';
    return 'Phát âm';
  }

  function switchTab(target) {
    state.activeTab = target;
    document.querySelectorAll('.tab').forEach((b) => {
      const isAct = b.dataset.tab === target;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });
    document.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${target}`);
    });
    if (target === 'settings') {
      closeWordDrawer();
      void refreshState({ includeVoices: !state.voices.length });
    } else if (target === 'conversation') {
      void refreshState({ includeTranscript: true });
    }
  }

  function applyColsLayout(cols) {
    state.vocabCols = cols;
    for (const grid of [annotatedGridEl, vocabGridEl]) {
      grid.classList.remove('cols-1', 'cols-2', 'cols-3');
      grid.classList.add(`cols-${cols}`);
    }
    document.querySelectorAll('.col-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.cols) === cols);
    });
  }

  function applyFilter(filter) {
    state.vocabFilter = filter;
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    renderVocabulary(true);
  }

  function renderSettings() {
    const s = state.settings || {};
    edgeOption.hidden = !state.status.edgeTtsAvailable;
    engineSelect.value = s.engine || (state.status.edgeTtsAvailable ? 'edge' : 'online');
    const accent = s.accent || 'US';
    accentSelect.value = accent;
    rateSelect.value = String(s.rate || 1);

    const accentIcon = accent === 'UK' ? '🇬🇧 UK' : accent === 'AU' ? '🇦🇺 AU' : '🇺🇸 US';
    quickAccentBtn.textContent = accentIcon;

    const scDisp = formatShortcutDisplay(s.shortcutKey || 'double_opt');
    const ftOn = s.forceTouchEnabled !== false;
    const hk = state.hotkeyStatus || {};
    const triggerLabel = ftOn ? `${scDisp} · Force Click` : scDisp;
    shortcutPill.textContent = hk.trusted ? `${triggerLabel} ✓` : triggerLabel;
    shortcutPill.classList.toggle('ready', Boolean(hk.trusted));
    if (hk.installed && !hk.trusted) {
      hotkeyBannerText.textContent = `${triggerLabel} chưa kích hoạt: Vui lòng bật quyền Trợ năng cho "VoiceReaderHotkey"`;
      hotkeyBanner.classList.remove('hidden');
    } else {
      hotkeyBanner.classList.add('hidden');
    }

    setForceTouch.checked = ftOn;
    setForceTouchAgyOnly.checked = s.forceTouchOnlyInAgy !== false;
    setForceTouchAgyOnly.disabled = !ftOn;

    const clipOn = Boolean(s.clipboardWatch);
    setClipWatch.checked = clipOn;
    setClipAgyOnly.checked = s.clipboardOnlyInAgy !== false;
    setClipAgyOnly.disabled = !clipOn;
    setFastWord.checked = s.smartFastWord !== false;

    const bilingualOn = s.bilingualPromptEnabled !== false;
    setBilingualPrompt.checked = bilingualOn;
    vocabLevelSelect.disabled = !bilingualOn;
    vocabDensitySelect.disabled = !bilingualOn;
    if (vocabLevelSelect.options.length && s.vocabLevel) vocabLevelSelect.value = s.vocabLevel;
    if (vocabDensitySelect.options.length && s.vocabPerReply) vocabDensitySelect.value = s.vocabPerReply;

    if (shortcutSelect.options.length && s.shortcutKey) shortcutSelect.value = s.shortcutKey;
    if (edgeUsSelect.options.length && s.edgeVoiceUS) edgeUsSelect.value = s.edgeVoiceUS;
    if (edgeUkSelect.options.length && s.edgeVoiceUK) edgeUkSelect.value = s.edgeVoiceUK;
    if (edgeZhSelect.options.length && s.edgeVoiceZH) edgeZhSelect.value = s.edgeVoiceZH;
  }

  function renderPresetsAndVoices() {
    const fillEdge = (el, list, current) => {
      if (!list || !list.length) return;
      el.innerHTML = list
        .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.label)}</option>`)
        .join('');
      if (current && list.some((v) => v.id === current)) el.value = current;
    };
    fillEdge(edgeUsSelect, state.edgeVoices.US, state.settings.edgeVoiceUS);
    fillEdge(edgeUkSelect, state.edgeVoices.UK, state.settings.edgeVoiceUK);
    fillEdge(edgeZhSelect, state.edgeVoices.ZH, state.settings.edgeVoiceZH);

    if (state.shortcutPresets.length) {
      shortcutSelect.innerHTML = state.shortcutPresets
        .map((p) => `<option value="${escapeHtml(p.keyEquivalent)}">${escapeHtml(p.label)}</option>`)
        .join('');
      if (state.settings.shortcutKey) shortcutSelect.value = state.settings.shortcutKey;
    }

    if (state.vocabLevelPresets.length) {
      vocabLevelSelect.innerHTML = state.vocabLevelPresets
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.label)}</option>`)
        .join('');
      vocabLevelSelect.value = state.settings.vocabLevel || '7000-8000';
    }

    if (state.vocabDensityPresets.length) {
      vocabDensitySelect.innerHTML = state.vocabDensityPresets
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.label)}</option>`)
        .join('');
      vocabDensitySelect.value = state.settings.vocabPerReply || '2-3';
    }

    if (!state.voices.length) return;
    const enUS = state.voices.filter((v) => v.locale === 'en_US' || v.locale.startsWith('en_'));
    const enUK = state.voices.filter((v) => v.locale === 'en_GB' || v.locale.startsWith('en_'));
    const zh = state.voices.filter((v) => v.locale.startsWith('zh_'));

    const fillSelect = (el, list, current) => {
      el.innerHTML = list
        .map((v) => {
          const star = v.recommended ? '★ ' : '';
          return `<option value="${escapeHtml(v.name)}">${star}${escapeHtml(v.name)} (${escapeHtml(v.locale)})</option>`;
        })
        .join('');
      if (current && list.some((v) => v.name === current)) el.value = current;
    };

    fillSelect(voiceUsSelect, enUS, state.settings.localVoiceUS || 'Samantha');
    fillSelect(voiceUkSelect, enUK, state.settings.localVoiceUK || 'Daniel');
    fillSelect(voiceZhSelect, zh, state.settings.localVoiceZH || 'Tingting');
  }

  function highlightActiveWordCard() {
    const active = (state.drawerWordText || state.status.currentText || state.lastSpokenText || '').toLowerCase();
    document.querySelectorAll('.vocab-card').forEach((el) => {
      const isSelected = Boolean(active && el.dataset.word?.toLowerCase() === active);
      el.classList.toggle('playing', isSelected);
    });
  }

  function syncDrawerStar() {
    if (!state.drawerWordText) return;
    const starred = isStarred(state.drawerWordText);
    drawerStar.textContent = starred ? '★' : '☆';
    drawerStar.classList.toggle('starred', starred);
    drawerStar.title = starred ? 'Xóa khỏi sổ từ vựng' : 'Lưu vào sổ từ vựng';
  }

  function renderStatus() {
    const speaking = Boolean(state.status.speaking);
    speakingBadge.classList.toggle('hidden', !speaking);
    stopBtn.classList.toggle('hidden', !speaking);

    const text = state.status.currentText || state.lastSpokenText;
    if (text) {
      nowPlaying.classList.remove('hidden');
      npText.textContent = text;
      npText.title = text;
      const starred = isStarred(text);
      npStar.textContent = starred ? '★' : '☆';
      npStar.classList.toggle('starred', starred);
      npStar.title = starred ? 'Xóa khỏi sổ từ vựng' : 'Lưu vào sổ từ vựng';
      npExamples.classList.toggle('active', state.drawerOpen);
    }
    syncDrawerStar();
    highlightActiveWordCard();
  }

  // -------------------------------------------------------------------------
  // Word Spotlight Drawer (Phonetics, Definitions & Scene Examples)
  // -------------------------------------------------------------------------
  function closeWordDrawer() {
    state.drawerOpen = false;
    wordDrawer.classList.add('hidden');
    npExamples.classList.remove('active');
  }

  function renderDrawerContent(word, localMeta, dictData, loading = false, routeMissing = false) {
    drawerWord.textContent = word;
    syncDrawerStar();

    // Phonetics pills (clickable US / UK)
    const usIpa = dictData?.usPhonetic || localMeta?.phonetic || '';
    const ukIpa = dictData?.ukPhonetic || '';
    const pills = [];
    if (usIpa) {
      pills.push(`<button class="ipa-pill" type="button" data-drawer-accent="US" title="Đọc giọng Mỹ">🇺🇸 ${escapeHtml(usIpa)}</button>`);
    } else {
      pills.push('<button class="ipa-pill" type="button" data-drawer-accent="US" title="Đọc giọng Mỹ">🇺🇸 Giọng Mỹ</button>');
    }
    if (ukIpa && ukIpa !== usIpa) {
      pills.push(`<button class="ipa-pill" type="button" data-drawer-accent="UK" title="Đọc giọng Anh">🇬🇧 ${escapeHtml(ukIpa)}</button>`);
    } else {
      pills.push('<button class="ipa-pill" type="button" data-drawer-accent="UK" title="Đọc giọng Anh">🇬🇧 Giọng Anh</button>');
    }
    drawerPhonetics.innerHTML = pills.join('');

    const sections = [];

    // Definitions
    const defs = [];
    if (dictData?.definitions?.length) {
      defs.push(...dictData.definitions);
    } else if (localMeta?.meaning) {
      defs.push(localMeta.meaning);
    }
    if (defs.length) {
      sections.push(
        `<div class="drawer-defs">${defs.map((d) => `<div class="drawer-def-line">${escapeHtml(d)}</div>`).join('')}</div>`,
      );
    }

    // Current conversation context sentence (if available)
    if (localMeta?.context) {
      sections.push(`
        <div class="drawer-subhead">Ngữ cảnh hội thoại hiện tại</div>
        <div class="example-list">
          <div class="example-item context-item" data-speak-example="${escapeHtml(localMeta.context)}" title="Nhấn để đọc câu này">
            <div class="example-content">
              <div class="example-en">${highlightTerm(localMeta.context, word)}</div>
            </div>
            <button class="example-speak" type="button" aria-label="Phát âm">🔊</button>
          </div>
        </div>
      `);
    }

    // Scene Examples
    if (loading) {
      sections.push('<div class="drawer-loading">Đang tải ví dụ song ngữ theo ngữ cảnh...</div>');
    } else if (dictData?.examples?.length) {
      const exHtml = dictData.examples
        .map(
          (ex) => `
          <div class="example-item" data-speak-example="${escapeHtml(ex.en)}" title="Nhấn để đọc câu ví dụ bằng giọng HD">
            <div class="example-content">
              <div class="example-en">${highlightTerm(ex.en, word)}</div>
              <div class="example-zh">${escapeHtml(ex.zh)}</div>
            </div>
            <button class="example-speak" type="button" aria-label="Đọc câu ví dụ">🔊</button>
          </div>`,
        )
        .join('');
      sections.push(`<div class="drawer-subhead">Ví dụ theo ngữ cảnh · Nhấn để đọc</div><div class="example-list">${exHtml}</div>`);
    } else if (routeMissing) {
      sections.push('<div class="drawer-loading">Vui lòng tắt/bật lại plugin agy-voice-reader trong phần cài đặt để kích hoạt API ví dụ trực tuyến</div>');
    } else {
      sections.push('<div class="drawer-loading">Chưa có thêm ví dụ trực tuyến theo ngữ cảnh</div>');
    }

    drawerBody.innerHTML = sections.join('');
  }

  async function openWordSpotlight(word, explicitMeta = null) {
    const clean = String(word || '').trim();
    if (!clean) return;

    const localMeta = explicitMeta || findVocabMeta(clean) || {};
    state.drawerOpen = true;
    state.drawerWordText = clean;
    state.drawerLocalMeta = localMeta;
    wordDrawer.classList.remove('hidden');
    npExamples.classList.add('active');
    highlightActiveWordCard();

    const cacheKey = clean.toLowerCase();
    if (state.dictMemCache.has(cacheKey)) {
      renderDrawerContent(clean, localMeta, state.dictMemCache.get(cacheKey), false, false);
      return;
    }

    const seq = ++state.drawerLookupSeq;
    renderDrawerContent(clean, localMeta, null, true, false);

    try {
      const data = await apiGet(`/api/lookup?word=${encodeURIComponent(clean)}`);
      if (seq !== state.drawerLookupSeq) return;
      state.dictMemCache.set(cacheKey, data);
      renderDrawerContent(clean, localMeta, data, false, false);
    } catch (err) {
      if (seq !== state.drawerLookupSeq) return;
      const routeMissing = err?.status === 404;
      renderDrawerContent(clean, localMeta, null, false, routeMissing);
    }
  }

  // -------------------------------------------------------------------------
  // Render Vocabulary Grid & Library
  // -------------------------------------------------------------------------
  function renderCardHtml(item) {
    const starred = isStarred(item.text);
    const annotated = item.kind === 'annotated' ? ' annotated' : '';
    const starCls = starred ? ' starred' : '';
    const active = (state.drawerWordText || state.status.currentText || '').toLowerCase();
    const playingCls = active && active === item.text.toLowerCase() ? ' playing' : '';
    const note = [item.phonetic, item.meaning].filter(Boolean).join(' ');
    const ipaHtml = item.phonetic ? `<span class="vocab-ipa">${escapeHtml(item.phonetic)}</span>` : '';
    const meaningHtml = item.meaning
      ? `<div class="vocab-meaning" title="${escapeHtml(item.meaning)}">${escapeHtml(item.meaning)}</div>`
      : '';
    const titleTip = note ? `${item.text} — ${note}` : `Nhấn để phát âm và xem ví dụ ngữ cảnh cho "${item.text}"`;

    return `
      <div class="vocab-card${annotated}${playingCls}" data-word="${escapeHtml(item.text)}" data-note="${escapeHtml(note)}" title="${escapeHtml(titleTip)}">
        <div class="vocab-card-main">
          <div class="vocab-word-row">
            <span class="vocab-word">${escapeHtml(item.text)}</span>
            ${ipaHtml}
          </div>
          ${meaningHtml}
        </div>
        <div class="vocab-card-actions">
          <button class="vocab-action-btn vocab-accent-btn" type="button" data-accent="US" title="Đọc giọng Mỹ">🇺🇸</button>
          <button class="vocab-action-btn vocab-accent-btn" type="button" data-accent="UK" title="Đọc giọng Anh">🇬🇧</button>
          <button class="vocab-action-btn${starCls}" type="button" data-star="1" title="${starred ? 'Xóa khỏi sổ từ vựng' : 'Lưu vào sổ từ vựng'}">${starred ? '★' : '☆'}</button>
        </div>
      </div>`;
  }

  function renderVocabulary(force = false) {
    const t = state.transcript;
    if (!t || !t.found) {
      vocabCountEl.textContent = '0';
      annotatedSection.classList.add('hidden');
      generalHeadEl.classList.add('hidden');
      vocabGridEl.innerHTML = '<div class="empty-state">Chưa đọc được từ vựng tiếng Anh trong phiên hiện tại. Hãy bôi đen văn bản rồi nhấn đúp ⌥ hoặc Force Click bàn di chuột để phát âm.</div>';
      return;
    }

    const recent = t.recentConversations || [];
    const paneConv = getPaneConversationId();
    const opts = ['<option value="auto">Phiên hiện tại</option>'];
    for (const item of recent) {
      const tag = item.conversationId === paneConv ? ' (Hiện tại)' : '';
      opts.push(`<option value="${escapeHtml(item.conversationId)}">Phiên ${escapeHtml(item.shortId)}${tag}</option>`);
    }
    const prevVal = state.selectedConversation;
    convSelect.innerHTML = opts.join('');
    if ([...convSelect.options].some((o) => o.value === prevVal)) {
      convSelect.value = prevVal;
    }

    if (!force && t.mtimeMs && t.mtimeMs === state.lastTranscriptMtime && vocabGridEl.children.length > 0) {
      return;
    }
    state.lastTranscriptMtime = t.mtimeMs || Date.now();

    const rawList = t.vocabulary || [];
    vocabCountEl.textContent = String(rawList.length);

    const annotatedItems = rawList.filter((item) => item.kind === 'annotated');
    const generalItems = state.vocabFilter === 'key' ? [] : rawList.filter((item) => item.kind !== 'annotated');

    if (!annotatedItems.length && !generalItems.length) {
      annotatedSection.classList.add('hidden');
      generalSection.classList.remove('hidden');
      generalHeadEl.classList.add('hidden');
      vocabGridEl.innerHTML =
        state.vocabFilter === 'key'
          ? '<div class="empty-state">Phiên hiện tại chưa có cụm từ trọng tâm được chú thích nghĩa; nhấn "Tất cả" để xem toàn bộ từ vựng hội thoại.</div>'
          : '<div class="empty-state">Phiên hiện tại chưa trích xuất được từ hoặc cụm từ tiếng Anh nào.</div>';
      return;
    }

    if (annotatedItems.length) {
      annotatedSection.classList.remove('hidden');
      annotatedCountEl.textContent = String(annotatedItems.length);
      annotatedGridEl.innerHTML = annotatedItems.map(renderCardHtml).join('');
    } else {
      annotatedSection.classList.add('hidden');
    }

    if (generalItems.length) {
      generalSection.classList.remove('hidden');
      generalHeadEl.classList.toggle('hidden', !annotatedItems.length);
      generalCountEl.textContent = String(generalItems.length);
      vocabGridEl.innerHTML = generalItems.map(renderCardHtml).join('');
    } else {
      generalSection.classList.add('hidden');
    }
  }

  function renderLibrary() {
    libraryCount.textContent = String(state.vocab.length || state.history.length);
    const isVocab = state.libraryView === 'vocab';
    subVocabBtn.classList.toggle('active', isVocab);
    subHistoryBtn.classList.toggle('active', !isVocab);
    exportVocabBtn.classList.toggle('hidden', !isVocab);
    clearHistoryBtn.classList.toggle('hidden', isVocab);

    const items = isVocab ? state.vocab : state.history;
    if (!items.length) {
      libraryListEl.innerHTML = isVocab
        ? '<div class="empty-state">Sổ từ vựng đang trống. Hãy nhấn ☆ ở bên phải mục từ trong tab "Từ vựng" để lưu.</div>'
        : '<div class="empty-state">Chưa có lịch sử đọc. Hãy nhấn vào mục từ bất kỳ, hoặc bôi đen văn bản rồi nhấn đúp ⌥ / Force Click bàn di chuột!</div>';
      return;
    }

    libraryListEl.innerHTML = items
      .map((item) => {
        const starred = isStarred(item.text);
        const noteHtml = isVocab && item.note ? `<div class="vocab-meaning">${escapeHtml(item.note)}</div>` : '';
        const meta = isVocab
          ? `<span>Đã lưu lúc ${new Date(item.addedAt).toLocaleDateString()}</span>`
          : `<span>${escapeHtml(formatEngineLabel(item.engine, item.accent, item.voice))}</span><span>·</span><span>${escapeHtml(formatSourceLabel(item.source))}</span>`;
        return `
          <div class="lib-item">
            <div class="lib-main" data-speak="${escapeHtml(item.text)}" title="Nhấn để phát âm và xem ví dụ theo ngữ cảnh">
              <div class="lib-text">${escapeHtml(item.text)}</div>
              ${noteHtml}
              <div class="lib-meta">${meta}</div>
            </div>
            <div class="lib-actions">
              <button class="lib-btn" type="button" data-speak-accent="US" data-text="${escapeHtml(item.text)}" title="Đọc giọng Mỹ">🇺🇸</button>
              <button class="lib-btn" type="button" data-speak-accent="UK" data-text="${escapeHtml(item.text)}" title="Đọc giọng Anh">🇬🇧</button>
              <button class="lib-btn" type="button" data-toggle-star="${escapeHtml(item.text)}" title="${starred ? 'Xóa khỏi sổ từ vựng' : 'Lưu vào sổ từ vựng'}">${starred ? '★' : '☆'}</button>
            </div>
          </div>`;
      })
      .join('');
  }

  async function speakText(text, opts = {}) {
    const clean = String(text || '').trim();
    if (!clean) return;
    state.lastSpokenText = clean;
    state.status.speaking = true;
    state.status.currentText = clean;
    renderStatus();

    try {
      const res = await apiPost('/api/speak', { text: clean, ...opts });
      if (!res.ok) {
        showToast(res.error || 'Phát âm thất bại');
        state.status.speaking = false;
        renderStatus();
        return;
      }
      if (res.status) state.status = res.status;
      if (Array.isArray(res.history)) state.history = res.history;
      const latencyStr = typeof res.latencyMs === 'number' ? ` · ${res.latencyMs}ms` : '';
      npEngine.textContent =
        formatEngineLabel(res.engine, res.accent, res.voice) + (res.cached ? ' · Bộ nhớ đệm' : latencyStr);
      renderStatus();
      renderLibrary();
      if (res.fallbackReason) {
        showToast(res.fallbackReason, 2600);
      }
    } catch (err) {
      state.status.speaking = false;
      renderStatus();
      showToast(`Yêu cầu phát âm thất bại: ${err.message}`);
    }
  }

  async function stopSpeaking() {
    try {
      const res = await apiPost('/api/stop');
      if (res.status) state.status = res.status;
    } catch {
      state.status.speaking = false;
    }
    renderStatus();
  }

  async function updateSettings(patch, toastMsg = '') {
    try {
      const res = await apiPost('/api/settings', patch);
      if (res.settings) state.settings = res.settings;
      renderSettings();
      if (toastMsg) {
        showToast(toastMsg);
      } else if ('clipboardWatch' in patch) {
        showToast(patch.clipboardWatch ? 'Đã bật đọc ngay khi sao chép ⌘C' : 'Đã tắt đọc ngay khi sao chép ⌘C');
      }
    } catch (err) {
      showToast(`Lưu cài đặt thất bại: ${err.message}`);
    }
  }

  async function applyShortcut() {
    const keyEquivalent = shortcutSelect.value;
    applyShortcutBtn.disabled = true;
    try {
      const res = await apiPost('/api/shortcut', { keyEquivalent });
      if (!res.ok) {
        showToast(res.error || 'Thiết lập phím tắt thất bại');
        return;
      }
      if (res.settings) state.settings = res.settings;
      renderSettings();
      showToast(`Đã cập nhật phím tắt đọc toàn cục thành ${formatShortcutDisplay(keyEquivalent)}`, 2600);
    } catch (err) {
      showToast(`Thiết lập phím tắt thất bại: ${err.message}`);
    } finally {
      applyShortcutBtn.disabled = false;
    }
  }

  async function toggleStar(text, note = '') {
    const clean = String(text || '').trim();
    if (!clean) return;
    let finalNote = note;
    if (!finalNote) {
      const cached = state.dictMemCache.get(clean.toLowerCase());
      if (cached?.definitions?.length) {
        finalNote = [cached.usPhonetic, cached.definitions[0]].filter(Boolean).join(' ');
      }
    }
    try {
      const res = await apiPost('/api/vocab', { action: 'toggle', text: clean, note: finalNote });
      if (Array.isArray(res.vocab)) state.vocab = res.vocab;
      renderStatus();
      renderLibrary();
      renderVocabulary(true);
      showToast(res.saved ? `Đã lưu: ${clean.slice(0, 28)}` : `Đã xóa khỏi sổ từ vựng: ${clean.slice(0, 28)}`);
    } catch (err) {
      showToast(`Thao tác thất bại: ${err.message}`);
    }
  }

  async function refreshState(options = {}) {
    if (state.inFlight && !options.force) return;
    state.inFlight = true;
    try {
      const convId =
        state.selectedConversation && state.selectedConversation !== 'auto'
          ? state.selectedConversation
          : getPaneConversationId() || 'auto';
      const qs = new URLSearchParams({
        conversationId: convId,
        includeTranscript: state.activeTab === 'conversation' || options.includeTranscript ? '1' : '0',
        includeVoices: options.includeVoices ? '1' : '0',
      });
      const data = await apiGet(`/api/state?${qs.toString()}`);
      if (data.settings) state.settings = data.settings;
      if (data.status) state.status = data.status;
      if (data.hotkeyStatus) state.hotkeyStatus = data.hotkeyStatus;
      if (Array.isArray(data.history)) state.history = data.history;
      if (Array.isArray(data.vocab)) state.vocab = data.vocab;
      if (Array.isArray(data.voices)) state.voices = data.voices;
      if (data.edgeVoices) state.edgeVoices = data.edgeVoices;
      if (Array.isArray(data.shortcutPresets)) state.shortcutPresets = data.shortcutPresets;
      if (Array.isArray(data.vocabLevelPresets) && data.vocabLevelPresets.length) {
        state.vocabLevelPresets = data.vocabLevelPresets;
      }
      if (Array.isArray(data.vocabDensityPresets) && data.vocabDensityPresets.length) {
        state.vocabDensityPresets = data.vocabDensityPresets;
      }
      if (data.transcript) state.transcript = data.transcript;

      if (options.includeVoices || !shortcutSelect.options.length) {
        renderPresetsAndVoices();
      }
      renderSettings();
      renderStatus();
      renderLibrary();
      if (data.transcript) renderVocabulary(Boolean(options.force));
    } catch {
      // ignore transient abort
    } finally {
      state.inFlight = false;
    }
  }

  // -------------------------------------------------------------------------
  // Event Bindings
  // -------------------------------------------------------------------------
  quickAccentBtn.addEventListener('click', () => {
    const next = state.settings.accent === 'UK' ? 'US' : 'UK';
    void updateSettings({ accent: next }, next === 'UK' ? 'Đã chuyển sang giọng Anh 🇬🇧 UK' : 'Đã chuyển sang giọng Mỹ 🇺🇸 US');
  });

  shortcutPill.addEventListener('click', () => switchTab('settings'));

  document.querySelectorAll('.tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => switchTab(tabBtn.dataset.tab));
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  document.querySelectorAll('.col-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cols = Number(btn.dataset.cols);
      if (cols === 1 || cols === 2 || cols === 3) {
        applyColsLayout(cols);
        saveCols(cols);
      }
    });
  });

  convSelect.addEventListener('change', () => {
    state.selectedConversation = convSelect.value;
    state.lastTranscriptMtime = 0;
    void refreshState({ includeTranscript: true, force: true });
  });

  refreshConvBtn.addEventListener('click', () => {
    state.lastTranscriptMtime = 0;
    void refreshState({ includeTranscript: true, force: true });
    showToast('Đã làm mới từ vựng phiên hiện tại');
  });

  // Delegate hover prefetch & clicks for BOTH annotated and general grids
  const prefetchedSet = new Set();
  function bindVocabGrid(gridEl) {
    gridEl.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.vocab-card');
      if (!card) return;
      const word = card.dataset.word;
      if (!word || prefetchedSet.has(word.toLowerCase())) return;
      prefetchedSet.add(word.toLowerCase());
      void apiPost('/api/prefetch', { text: word, accent: state.settings.accent || 'US' }).catch(() => {});
    });

    gridEl.addEventListener('click', (e) => {
      const card = e.target.closest('.vocab-card');
      if (!card) return;
      const word = card.dataset.word;
      const note = card.dataset.note || '';
      if (!word) return;

      const starBtn = e.target.closest('[data-star]');
      if (starBtn || e.shiftKey) {
        e.stopPropagation();
        void toggleStar(word, note);
        return;
      }
      const accentBtn = e.target.closest('[data-accent]');
      if (accentBtn) {
        e.stopPropagation();
        void speakText(word, { accent: accentBtn.dataset.accent, source: 'chip' });
        void openWordSpotlight(word);
        return;
      }
      void speakText(word, { source: 'chip' });
      void openWordSpotlight(word);
    });
  }
  bindVocabGrid(annotatedGridEl);
  bindVocabGrid(vocabGridEl);

  // Word Spotlight Drawer events
  drawerClose.addEventListener('click', () => closeWordDrawer());
  drawerSlow.addEventListener('click', () => {
    if (state.drawerWordText) void speakText(state.drawerWordText, { rate: 0.75, source: 'chip' });
  });
  drawerStar.addEventListener('click', () => {
    if (state.drawerWordText) void toggleStar(state.drawerWordText);
  });
  drawerPhonetics.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-drawer-accent]');
    if (!btn || !state.drawerWordText) return;
    void speakText(state.drawerWordText, { accent: btn.dataset.drawerAccent, source: 'chip' });
  });
  drawerBody.addEventListener('click', (e) => {
    const row = e.target.closest('[data-speak-example]');
    if (!row) return;
    const sentence = row.dataset.speakExample;
    if (sentence) {
      void speakText(sentence, { source: 'example' });
    }
  });

  // Bottom Mini-Player Dock actions
  npExamples.addEventListener('click', () => {
    if (state.drawerOpen) {
      closeWordDrawer();
    } else if (state.drawerWordText || state.lastSpokenText) {
      void openWordSpotlight(state.drawerWordText || state.lastSpokenText);
    }
  });
  npUs.addEventListener('click', () => {
    if (state.lastSpokenText) void speakText(state.lastSpokenText, { accent: 'US', source: 'manual' });
  });
  npUk.addEventListener('click', () => {
    if (state.lastSpokenText) void speakText(state.lastSpokenText, { accent: 'UK', source: 'manual' });
  });
  npSlow.addEventListener('click', () => {
    if (state.lastSpokenText) void speakText(state.lastSpokenText, { rate: 0.75, source: 'manual' });
  });
  npReplay.addEventListener('click', () => {
    if (state.lastSpokenText) void speakText(state.lastSpokenText, { source: 'manual' });
  });
  npStar.addEventListener('click', () => {
    if (state.lastSpokenText) void toggleStar(state.lastSpokenText);
  });
  stopBtn.addEventListener('click', () => void stopSpeaking());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.status.speaking) {
        void stopSpeaking();
      } else if (state.drawerOpen) {
        closeWordDrawer();
      }
    }
  });

  // Library Tab
  subVocabBtn.addEventListener('click', () => {
    state.libraryView = 'vocab';
    renderLibrary();
  });
  subHistoryBtn.addEventListener('click', () => {
    state.libraryView = 'history';
    renderLibrary();
  });
  clearHistoryBtn.addEventListener('click', async () => {
    try {
      const res = await apiPost('/api/history/clear');
      state.history = res.history || [];
      renderLibrary();
      showToast('Đã xóa sạch lịch sử đọc');
    } catch (err) {
      showToast(`Xóa thất bại: ${err.message}`);
    }
  });
  exportVocabBtn.addEventListener('click', async () => {
    if (!state.vocab.length) {
      showToast('Sổ từ vựng đang trống');
      return;
    }
    const md = state.vocab.map((v) => (v.note ? `- **${v.text}** — ${v.note}` : `- **${v.text}**`)).join('\n');
    try {
      await navigator.clipboard.writeText(md);
      showToast(`Đã sao chép ${state.vocab.length} mục từ vào bảng nhớ tạm`);
    } catch {
      showToast('Sao chép thất bại, vui lòng bôi đen và chép thủ công');
    }
  });

  libraryListEl.addEventListener('click', (e) => {
    const starBtn = e.target.closest('[data-toggle-star]');
    if (starBtn) {
      void toggleStar(starBtn.dataset.toggleStar);
      return;
    }
    const accBtn = e.target.closest('[data-speak-accent]');
    if (accBtn) {
      void speakText(accBtn.dataset.text, { accent: accBtn.dataset.speakAccent, source: 'manual' });
      return;
    }
    const main = e.target.closest('[data-speak]');
    if (main) {
      const txt = main.dataset.speak;
      void speakText(txt, { source: 'manual' });
      if (txt && txt.length <= 48) {
        void openWordSpotlight(txt);
      }
    }
  });

  // Settings Tab
  setBilingualPrompt.addEventListener('change', () =>
    void updateSettings(
      { bilingualPromptEnabled: setBilingualPrompt.checked },
      setBilingualPrompt.checked
        ? 'Đã bật prompt AI xen kẽ song ngữ & mở rộng từ vựng (áp dụng từ lượt hội thoại kế tiếp)'
        : 'Đã tắt chèn prompt AI xen kẽ song ngữ',
    ),
  );
  vocabLevelSelect.addEventListener('change', () =>
    void updateSettings(
      { vocabLevel: vocabLevelSelect.value, bilingualPromptEnabled: true },
      `Đã cập nhật mức từ vựng mục tiêu: ${vocabLevelSelect.value} (áp dụng từ lượt hội thoại kế tiếp)`,
    ),
  );
  vocabDensitySelect.addEventListener('change', () =>
    void updateSettings(
      { vocabPerReply: vocabDensitySelect.value, bilingualPromptEnabled: true },
      `Đã cập nhật số cụm từ mới mỗi phản hồi: ${vocabDensitySelect.value} cụm/lượt`,
    ),
  );

  engineSelect.addEventListener('change', () => void updateSettings({ engine: engineSelect.value }));
  accentSelect.addEventListener('change', () => void updateSettings({ accent: accentSelect.value }));
  rateSelect.addEventListener('change', () => void updateSettings({ rate: Number(rateSelect.value) }));

  edgeUsSelect.addEventListener('change', () =>
    void updateSettings({ edgeVoiceUS: edgeUsSelect.value, engine: 'edge' }, 'Đã chuyển giọng Neural Anh-Mỹ'),
  );
  edgeUkSelect.addEventListener('change', () =>
    void updateSettings({ edgeVoiceUK: edgeUkSelect.value, engine: 'edge' }, 'Đã chuyển giọng Neural Anh-Anh'),
  );
  edgeZhSelect.addEventListener('change', () =>
    void updateSettings({ edgeVoiceZH: edgeZhSelect.value, engine: 'edge' }, 'Đã chuyển giọng Neural tiếng Trung'),
  );
  testVoiceBtn.addEventListener('click', () => {
    const sample =
      state.settings.accent === 'UK'
        ? 'Hello! This neural voice makes learning vocabulary effortless and crystal clear.'
        : 'Hi there! Giọng neural này giúp luyện phát âm và học từ vựng tự nhiên, crystal clear.';
    void speakText(sample, { engine: 'edge', source: 'manual' });
  });

  applyShortcutBtn.addEventListener('click', () => void applyShortcut());
  hotkeySetupBtn.addEventListener('click', async () => {
    try {
      await apiPost('/api/hotkey/setup');
      showToast('Đã mở cài đặt Trợ năng hệ thống và Finder; hãy xóa mục cũ trước khi thêm VoiceReaderHotkey', 4000);
    } catch (err) {
      showToast(`Mở cấp quyền thất bại: ${err.message}`);
    }
  });

  setForceTouch.addEventListener('change', () =>
    void updateSettings(
      { forceTouchEnabled: setForceTouch.checked },
      setForceTouch.checked ? 'Đã bật đọc bằng Force Click bàn di chuột' : 'Đã tắt đọc bằng Force Click bàn di chuột',
    ),
  );
  setForceTouchAgyOnly.addEventListener('change', () =>
    void updateSettings(
      { forceTouchOnlyInAgy: setForceTouchAgyOnly.checked },
      setForceTouchAgyOnly.checked ? 'Force Click chỉ áp dụng trong Antigravity' : 'Force Click đã chuyển sang áp dụng toàn hệ thống',
    ),
  );
  setFastWord.addEventListener('change', () =>
    void updateSettings(
      { smartFastWord: setFastWord.checked },
      setFastWord.checked ? 'Đã bật chế độ từ đơn siêu tốc (~0.15s phát ngay)' : 'Đã tắt chế độ từ đơn siêu tốc (dùng toàn bộ giọng Neural)',
    ),
  );
  setClipWatch.addEventListener('change', () => void updateSettings({ clipboardWatch: setClipWatch.checked }));
  setClipAgyOnly.addEventListener('change', () => void updateSettings({ clipboardOnlyInAgy: setClipAgyOnly.checked }));
  voiceUsSelect.addEventListener('change', () => void updateSettings({ localVoiceUS: voiceUsSelect.value }));
  voiceUkSelect.addEventListener('change', () => void updateSettings({ localVoiceUK: voiceUkSelect.value }));
  voiceZhSelect.addEventListener('change', () => void updateSettings({ localVoiceZH: voiceZhSelect.value }));

  // Boot
  async function boot() {
    applyColsLayout(state.vocabCols);
    syncThemeFromBackground();
    new MutationObserver(() => syncThemeFromBackground()).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    });
    await refreshState({ includeTranscript: true, includeVoices: true, force: true });
    state.pollTimer = setInterval(() => {
      void refreshState({ includeTranscript: state.activeTab === 'conversation' });
    }, 2500);
  }

  void boot();
})();

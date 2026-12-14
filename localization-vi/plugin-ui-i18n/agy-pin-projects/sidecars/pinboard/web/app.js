(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const urlParams = new URLSearchParams(window.location.search);

  // ---- 32 Crisp Developer & Product Vector Icons ----
  const SVG_ICONS = {
    rocket:
      '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    sparkles:
      '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
    plug:
      '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    braces:
      '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    'git-branch':
      '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    layers:
      '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    package:
      '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    cpu:
      '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    bot:
      '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    wand:
      '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/>',
    workflow:
      '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
    database:
      '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    server:
      '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    globe:
      '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    shield:
      '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    compass:
      '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    book:
      '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    feather:
      '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" x2="2" y1="8" y2="22"/><line x1="17.5" x2="9" y1="15" y2="15"/>',
    palette:
      '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    layout:
      '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    star:
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    flame:
      '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    crown:
      '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
    gem:
      '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
    cube:
      '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><path d="m3.27 6.96 8.73 4.85 8.73-4.85"/><path d="M12 21.08V11.8"/>',
    apple:
      '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>',
    folder:
      '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  };

  // UI Utility Icons
  const UI_SVGS = {
    pinFilled:
      '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/></svg>',
    pinOutline:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/></svg>',
    editPalette:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
    folderMove:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M12 10v6"/><path d="m15 13-3 3-3-3"/></svg>',
    folderOpen:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>',
    groupStack:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><path d="M14 4h7"/><path d="M14 9h7"/><path d="M14 15h7"/><path d="M14 20h7"/></svg>',
    chevronDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    arrowUp:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
    arrowDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    viewList:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    viewGrid:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    chatCount:
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    gripVertical:
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
  };

  const QUICK_EMOJIS = [
    '🚀', '⚡', '🧠', '🛠️', '📦', '🌐', '🔥', '🎯', '💎',
    '🦊', '🐳', '🍎', '🧪', '📊', '🎨', '🛡️', '🤖', '🧩',
    '📡', '🌈', '🏔️', '🍀', '🪐', '⚙️', '📚', '🧭', '✨',
  ];

  const GROUP_EMOJIS = ['🧩', '🚀', '💼', '🛠️', '🧠', '🌐', '📦', '⚡', '🔥', '🎯', '🍎', '🧪'];

  const PALETTES = {
    indigo: { hex: '#6366f1', hex2: '#4f46e5', label: 'Tím chàm Indigo' },
    ocean: { hex: '#0ea5e9', hex2: '#2563eb', label: 'Xanh biển Ocean' },
    emerald: { hex: '#10b981', hex2: '#059669', label: 'Xanh ngọc Emerald' },
    amber: { hex: '#f59e0b', hex2: '#d97706', label: 'Vàng hổ phách Amber' },
    orange: { hex: '#f97316', hex2: '#ea580c', label: 'Cam hoàng hôn Orange' },
    rose: { hex: '#f43f5e', hex2: '#e11d48', label: 'Đỏ hồng Rose' },
    violet: { hex: '#a855f7', hex2: '#7c3aed', label: 'Tím tinh vân Violet' },
    cyan: { hex: '#06b6d4', hex2: '#0891b2', label: 'Xanh ngọc lam Cyan' },
    slate: { hex: '#64748b', hex2: '#475569', label: 'Xám đá Slate' },
    mono: { hex: '#94a3b8', hex2: '#334155', label: 'Đơn sắc Mono' },
  };

  // ---- Runtime State ----
  const state = {
    settings: {
      viewMode: 'list',
      groupView: true,
      discoveredGroupMode: 'folder',
      showUnpinned: true,
      autoUseRepoLogo: true,
    },
    groups: [],
    discoveredGroups: [],
    pinnedProjects: [],
    unpinnedProjects: [],
    tags: [],
    stats: { pinnedCount: 0, groupCount: 0, totalProjects: 0, activeProjectsCount: 0 },
    searchQuery: '',
    activeFilter: 'all', // 'all' | 'active' | 'group:<id>' | 'ungrouped'
    ungroupedCollapsed: false,
    discoveredUngroupedCollapsed: false,
    expandedKeys: new Set(),
    draggingKey: null,
    draggingGroupId: null,
    draggingDiscoveredGroupId: null,
    draggingMgrGroupId: null,
    draggingChipGroupId: null,
    lastGroupDragEndedAt: 0,
    blobUrlCache: new Map(),
    // Popover State
    popoverProjectKey: '',
    // Group Manager Draft
    editingGroupId: '',
    draftGroupColor: 'violet',
    // Studio Modal Draft
    editingProject: null,
    studioTab: 'svg',
    draftAlias: '',
    draftGroupName: '',
    draftIcon: {
      kind: 'svg',
      value: 'rocket',
      color: 'indigo',
      style: 'soft',
    },
    pendingUpload: null,
  };

  // ---- Sidecar Bridge Helpers ----
  function getSidecarFetch() {
    return window.sidecar?.fetch
      ? window.sidecar.fetch.bind(window.sidecar)
      : window.fetch.bind(window);
  }

  function getPaneConversationId() {
    return (window.sidecar?.conversationId || urlParams.get('conversationId') || '').trim();
  }

  async function apiGet(path) {
    const res = await getSidecarFetch()(path, { method: 'GET' });
    if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
    return res.json();
  }

  async function apiPost(path, body = {}) {
    const payload = { ...body, conversationId: getPaneConversationId() };
    const res = await getSidecarFetch()(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`POST ${path}: ${res.status}`);
    return res.json();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shortenPath(p) {
    if (!p) return 'Đám mây / Dự án từ xa';
    return p.replace(/^\/Users\/[^/]+/, '~');
  }

  function formatRelativeTime(ms) {
    if (!ms) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 60) return 'Vừa xong';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
    const days = Math.floor(diffSec / 86400);
    if (days < 30) return `${days} ngày trước`;
    return `${Math.floor(days / 30)} tháng trước`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2100);
  }

  function jumpToConversation(convId) {
    if (!convId) return false;
    if (window.sidecar?.ui?.toggleConversation) {
      window.sidecar.ui.toggleConversation(convId, { openSidePanel: false });
      return true;
    }
    showToast(`ID phiên: ${convId.slice(0, 8)} (vui lòng nhấp chuyển trong bảng Antigravity Desktop)`);
    return false;
  }

  // ---- Color & Badge Renderer ----
  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    return m
      ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) }
      : { r: 99, g: 102, b: 241 };
  }

  function resolveColorTokens(colorKey) {
    if (PALETTES[colorKey]) {
      const { hex, hex2 } = PALETTES[colorKey];
      const { r, g, b } = hexToRgb(hex);
      return { hex, hex2, r, g, b };
    }
    if (/^#[0-9a-f]{6}$/i.test(colorKey || '')) {
      const { r, g, b } = hexToRgb(colorKey);
      const darker = `rgb(${Math.max(0, r - 28)}, ${Math.max(0, g - 28)}, ${Math.max(0, b - 28)})`;
      return { hex: colorKey, hex2: darker, r, g, b };
    }
    return resolveColorTokens('indigo');
  }

  function computeGroupPillCss(colorKey) {
    const { hex, r, g, b } = resolveColorTokens(colorKey || 'indigo');
    return `background: rgba(${r}, ${g}, ${b}, 0.14); color: ${hex}; border: 1px solid rgba(${r}, ${g}, ${b}, 0.25);`;
  }

  function computeBadgeInlineStyle(iconSpec) {
    const styleMode = iconSpec?.style || 'soft';
    if (styleMode === 'raw') return '';
    const { hex, hex2, r, g, b } = resolveColorTokens(iconSpec?.color || 'indigo');
    if (styleMode === 'solid') {
      return `background: linear-gradient(135deg, ${hex}, ${hex2}); color: #ffffff; border: 1px solid rgba(255,255,255,0.18);`;
    }
    return `background: rgba(${r}, ${g}, ${b}, 0.15); color: ${hex}; border: 1px solid rgba(${r}, ${g}, ${b}, 0.28);`;
  }

  function isAsciiMonogram(val) {
    return /^[a-zA-Z0-9+#.-]{1,4}$/.test(String(val || '').trim());
  }

  function renderBadgeInnerHtml(iconSpec) {
    const kind = iconSpec?.kind || 'svg';
    if (kind === 'emoji' && iconSpec.value) {
      const cls = isAsciiMonogram(iconSpec.value) ? 'monogram-glyph' : 'emoji-glyph';
      return `<span class="${cls}">${escapeHtml(iconSpec.value)}</span>`;
    }
    if (kind === 'image' && (iconSpec.previewUrl || iconSpec.url)) {
      const src = iconSpec.previewUrl || iconSpec.url;
      return `<img src="${escapeHtml(src)}" data-sidecar-src="${escapeHtml(src)}" alt="" draggable="false" />`;
    }
    const svgId = SVG_ICONS[iconSpec?.value] ? iconSpec.value : 'folder';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${SVG_ICONS[svgId]}</svg>`;
  }

  function renderBadgeHtml(iconSpec, sizeClass = '') {
    const styleMode = iconSpec?.style || 'soft';
    const inlineCss = computeBadgeInlineStyle(iconSpec);
    return `<div class="proj-badge ${sizeClass} style-${escapeHtml(styleMode)}" style="${inlineCss}">${renderBadgeInnerHtml(iconSpec)}</div>`;
  }

  function hydrateSidecarImages(root = document) {
    root.querySelectorAll('img[data-sidecar-src]').forEach((img) => {
      if (img.dataset.boundError) return;
      img.dataset.boundError = '1';
      const rawSrc = img.dataset.sidecarSrc;
      if (state.blobUrlCache.has(rawSrc)) {
        img.src = state.blobUrlCache.get(rawSrc);
        return;
      }
      img.addEventListener(
        'error',
        async () => {
          if (!rawSrc || rawSrc.startsWith('data:') || rawSrc.startsWith('blob:')) return;
          try {
            const res = await getSidecarFetch()(rawSrc, { method: 'GET' });
            if (!res.ok) return;
            const blob = await res.blob();
            const objUrl = URL.createObjectURL(blob);
            state.blobUrlCache.set(rawSrc, objUrl);
            img.src = objUrl;
          } catch {
            // ignore
          }
        },
        { once: true },
      );
    });
  }

  // ---- Filtering ----
  function matchesQueryAndFilter(p, ignoreGroupFilter = false) {
    if (state.activeFilter === 'active' && p.activeCount === 0) return false;
    if (!ignoreGroupFilter) {
      if (state.activeFilter === 'ungrouped' && p.groupId) return false;
      if (state.activeFilter.startsWith('group:')) {
        const wantedId = state.activeFilter.slice(6);
        if (p.groupId !== wantedId) return false;
      }
    }
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return true;
    const hay = [
      p.displayName,
      p.defaultName,
      p.primaryPath,
      p.groupName,
      p.tag,
      p.stackLabel,
      ...(p.conversations || []).map((c) => c.title),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  }

  // ---- Filter Chips ----
  function renderFilterChips() {
    const wrap = $('filterChips');
    const chips = [{ id: 'all', label: 'Tất cả', dotHex: '' }];

    if (state.stats.activeProjectsCount > 0) {
      chips.push({
        id: 'active',
        label: `✦ Đang chạy (${state.stats.activeProjectsCount})`,
        dotHex: '',
      });
    }

    for (const grp of state.groups) {
      const { hex } = resolveColorTokens(grp.color);
      const prefix = grp.icon ? `${grp.icon} ` : '';
      chips.push({
        id: `group:${grp.id}`,
        label: `${prefix}${grp.name} (${grp.pinnedCount})`,
        dotHex: grp.icon ? '' : hex,
      });
    }

    const ungroupedPinnedCount = state.pinnedProjects.filter((p) => !p.groupId).length;
    if (state.groups.length > 0 && ungroupedPinnedCount > 0) {
      chips.push({
        id: 'ungrouped',
        label: `Chưa phân nhóm (${ungroupedPinnedCount})`,
        dotHex: '#64748b',
      });
    }

    // Reset filter if group was deleted
    if (!chips.some((c) => c.id === state.activeFilter)) {
      state.activeFilter = 'all';
    }

    if (chips.length <= 1) {
      wrap.classList.add('hidden');
      return;
    }

    wrap.classList.remove('hidden');
    wrap.innerHTML = chips
      .map((c) => {
        const dragGid = c.id.startsWith('group:') ? c.id.slice(6) : '';
        return `<button
            type="button"
            class="filter-chip ${state.activeFilter === c.id ? 'active' : ''}"
            data-filter="${escapeHtml(c.id)}"
            ${dragGid ? `draggable="true" data-chip-drag-gid="${escapeHtml(dragGid)}" title="Nhấp để lọc · Kéo để sắp xếp thứ tự nhóm"` : ''}
          >
            ${c.dotHex ? `<span class="chip-dot" style="background:${c.dotHex}"></span>` : ''}
            <span>${escapeHtml(c.label)}</span>
          </button>`;
      })
      .join('');
  }

  // ---- Card & Tile Renderers ----
  function renderProjectListCard(p, isPinned, indexInList, totalInList, hideGroupPill = false) {
    const isExpanded = state.expandedKeys.has(p.key);
    const hasConvs = p.conversations && p.conversations.length > 0;
    const convSummary = p.totalConversations > 0 ? `${p.totalConversations} phiên` : 'Chưa có phiên';
    const timeLabel = formatRelativeTime(p.lastUpdatedMs);

    const groupBadgeHtml =
      !hideGroupPill && p.groupName
        ? `<span class="tag-pill" style="${computeGroupPillCss(p.groupColor)}">${p.groupIcon ? `${escapeHtml(p.groupIcon)} ` : ''}${escapeHtml(p.groupName)}</span>`
        : '';

    const sessionsDrawerHtml = isExpanded
      ? `<div class="proj-sessions">
          ${
            hasConvs
              ? p.conversations
                  .map(
                    (c) => `
                <div class="session-row ${c.isCurrent ? 'is-current' : ''}" data-jump-cid="${escapeHtml(c.conversationId)}" title="Nhấp để chuyển tới phiên này (${escapeHtml(c.shortId)})">
                  <div class="session-left">
                    <span class="session-dot ${c.isActive ? 'live' : ''}"></span>
                    <span class="session-title">${escapeHtml(c.title)}</span>
                  </div>
                  <span class="session-time">${c.isActive ? '✦ Đang chạy' : escapeHtml(formatRelativeTime(c.updatedMs))}</span>
                </div>`,
                  )
                  .join('')
              : `<div class="session-empty">
                  <span>Dự án này chưa có lịch sử phiên</span>
                  ${p.primaryPath ? `<button type="button" class="btn-ghost" data-copy-cli="${escapeHtml(p.primaryPath)}">Sao chép lệnh khởi chạy CLI</button>` : ''}
                </div>`
          }
        </div>`
      : '';

    return `
      <div
        class="proj-card ${p.containsCurrentConv ? 'current-workspace' : ''}"
        data-proj-key="${escapeHtml(p.key)}"
        data-proj-group="${escapeHtml(p.groupId || '')}"
        data-proj-pinned="${isPinned ? '1' : '0'}"
        draggable="true"
      >
        <div class="proj-card-main" data-card-jump="${escapeHtml(p.key)}">
          ${renderBadgeHtml(p.icon)}
          <div class="proj-info">
            <div class="proj-title-row">
              <span class="proj-name" title="${escapeHtml(p.displayName)}">${escapeHtml(p.displayName)}</span>
              ${groupBadgeHtml}
              ${p.activeCount > 0 ? `<span class="live-badge">✦ ${p.activeCount}</span>` : ''}
            </div>
            <div class="proj-sub-row">
              <span class="proj-path" title="${escapeHtml(p.primaryPath || p.projectId)}">${escapeHtml(shortenPath(p.primaryPath))}</span>
              <span class="dot-sep">·</span>
              <span>${escapeHtml(convSummary)}</span>
              ${timeLabel ? `<span class="dot-sep">·</span><span>${escapeHtml(timeLabel)}</span>` : ''}
            </div>
          </div>

          <div class="proj-actions">
            ${
              isPinned && totalInList > 1
                ? `
              <button type="button" class="act-btn hover-only" data-move-dir="up" data-key="${escapeHtml(p.key)}" title="Di chuyển lên" ${indexInList === 0 ? 'disabled' : ''}>${UI_SVGS.arrowUp}</button>
              <button type="button" class="act-btn hover-only" data-move-dir="down" data-key="${escapeHtml(p.key)}" title="Di chuyển xuống" ${indexInList === totalInList - 1 ? 'disabled' : ''}>${UI_SVGS.arrowDown}</button>
            `
                : ''
            }
            ${
              p.primaryPath && p.folderExists
                ? `<button type="button" class="act-btn hover-only" data-open-finder="${escapeHtml(p.primaryPath)}" title="Mở thư mục">${UI_SVGS.folderOpen}</button>`
                : ''
            }
            <button type="button" class="act-btn hover-only" data-open-group-menu="${escapeHtml(p.key)}" title="Chuyển vào nhóm / Tạo nhóm mới">${UI_SVGS.folderMove}</button>
            <button type="button" class="act-btn hover-only" data-edit-icon="${escapeHtml(p.key)}" title="Tùy chỉnh biểu tượng, tên và nhóm dự án">${UI_SVGS.editPalette}</button>
            <button type="button" class="act-btn ${isExpanded ? 'expanded' : ''}" data-toggle-expand="${escapeHtml(p.key)}" title="Mở rộng để xem các phiên gần đây của dự án">${UI_SVGS.chevronDown}</button>
            <button type="button" class="act-btn ${isPinned ? 'pinned-active' : ''}" data-toggle-pin="${escapeHtml(p.key)}" data-pinned="${isPinned ? '1' : '0'}" title="${isPinned ? 'Bỏ ghim' : 'Ghim dự án này'}">
              ${isPinned ? UI_SVGS.pinFilled : UI_SVGS.pinOutline}
            </button>
          </div>
        </div>
        ${sessionsDrawerHtml}
      </div>
    `;
  }

  function renderProjectGridTile(p, isPinned, hideGroupPill = false) {
    const liveBadgeHtml =
      p.activeCount > 0 ? `<span class="live-badge">✦ ${p.activeCount}</span>` : '';
    const groupPillHtml =
      !hideGroupPill && p.groupName
        ? `<span class="tag-pill" style="${computeGroupPillCss(p.groupColor)}">${p.groupIcon ? `${escapeHtml(p.groupIcon)} ` : ''}${escapeHtml(p.groupName)}</span>`
        : !liveBadgeHtml
          ? `<span>${UI_SVGS.chatCount} ${p.totalConversations}</span>`
          : '';

    return `
      <div
        class="proj-tile ${p.containsCurrentConv ? 'current-workspace' : ''}"
        data-proj-key="${escapeHtml(p.key)}"
        data-proj-group="${escapeHtml(p.groupId || '')}"
        data-proj-pinned="${isPinned ? '1' : '0'}"
        data-card-jump="${escapeHtml(p.key)}"
        draggable="true"
        title="${escapeHtml(p.displayName)} — ${escapeHtml(shortenPath(p.primaryPath))}"
      >
        <div class="tile-top-tools">
          <button type="button" class="tile-tool-btn" data-open-group-menu="${escapeHtml(p.key)}" title="Chuyển vào nhóm">${UI_SVGS.folderMove}</button>
          <button type="button" class="tile-tool-btn" data-edit-icon="${escapeHtml(p.key)}" title="Tùy chỉnh biểu tượng">${UI_SVGS.editPalette}</button>
          <button type="button" class="tile-tool-btn" data-toggle-pin="${escapeHtml(p.key)}" data-pinned="${isPinned ? '1' : '0'}" title="${isPinned ? 'Bỏ ghim' : 'Ghim'}">
            ${isPinned ? UI_SVGS.pinFilled : UI_SVGS.pinOutline}
          </button>
        </div>
        ${renderBadgeHtml(p.icon, 'size-md')}
        <div class="tile-name">${escapeHtml(p.displayName)}</div>
        <div class="tile-meta">
          ${liveBadgeHtml}${groupPillHtml}
        </div>
      </div>
    `;
  }

  function renderItemsCollection(items, isPinned, isGrid, hideGroupPill = false) {
    const cls = isGrid ? 'projects-grid' : 'projects-list';
    const inner = items
      .map((p, idx) =>
        isGrid
          ? renderProjectGridTile(p, isPinned, hideGroupPill)
          : renderProjectListCard(p, isPinned, idx, items.length, hideGroupPill),
      )
      .join('');
    return `<div class="${cls}">${inner}</div>`;
  }

  function renderGroupSectionBlock({
    id,
    name,
    icon,
    color,
    collapsed,
    items,
    isGrid,
    groupIdx,
    totalGroups,
    isUngrouped = false,
  }) {
    const { hex } = resolveColorTokens(color || 'slate');
    const activeCount = items.reduce((acc, p) => acc + (p.activeCount > 0 ? 1 : 0), 0);

    return `
      <div
        class="group-block ${collapsed ? 'is-collapsed' : ''}"
        data-group-drop="${escapeHtml(id)}"
        ${!isUngrouped ? `data-group-id="${escapeHtml(id)}"` : ''}
      >
        <div
          class="group-header"
          data-toggle-group="${escapeHtml(id || '__ungrouped__')}"
          ${!isUngrouped ? `draggable="true" data-group-drag-id="${escapeHtml(id)}" title="Kéo để sắp xếp thứ tự nhóm · Nhấp để thu gọn hoặc mở rộng"` : ''}
        >
          <div class="group-header-left">
            ${!isUngrouped ? `<span class="drag-grip" title="Giữ và kéo lên xuống để sắp xếp thứ tự nhóm">${UI_SVGS.gripVertical}</span>` : ''}
            <span class="chevron-slot ${collapsed ? 'collapsed' : ''}">${UI_SVGS.chevronDown}</span>
            ${
              icon
                ? `<span class="group-emoji">${escapeHtml(icon)}</span>`
                : `<span class="group-color-bar" style="background:${hex}"></span>`
            }
            <span class="group-title">${escapeHtml(name)}</span>
            <span class="muted-count">${items.length}</span>
            ${activeCount > 0 ? `<span class="live-badge">✦ ${activeCount}</span>` : ''}
          </div>
          ${
            !isUngrouped
              ? `<div class="group-header-actions">
                  ${
                    totalGroups > 1
                      ? `<button type="button" class="act-btn" data-group-move="up" data-gid="${escapeHtml(id)}" title="Chuyển nhóm lên" ${groupIdx === 0 ? 'disabled' : ''}>${UI_SVGS.arrowUp}</button>
                         <button type="button" class="act-btn" data-group-move="down" data-gid="${escapeHtml(id)}" title="Chuyển nhóm xuống" ${groupIdx === totalGroups - 1 ? 'disabled' : ''}>${UI_SVGS.arrowDown}</button>`
                      : ''
                  }
                  <button type="button" class="act-btn" data-group-edit="${escapeHtml(id)}" title="Chỉnh sửa tên, biểu tượng và màu nhóm">${UI_SVGS.editPalette}</button>
                  <button type="button" class="act-btn danger" data-group-delete="${escapeHtml(id)}" title="Xóa nhóm (các dự án bên trong sẽ giữ ở mục Chưa phân nhóm)">${UI_SVGS.trash}</button>
                </div>`
              : ''
          }
        </div>
        ${
          collapsed
            ? ''
            : `<div class="group-body">
                ${
                  items.length > 0
                    ? renderItemsCollection(items, true, isGrid, true)
                    : `<div class="group-empty-drop">Kéo dự án vào đây hoặc nhấp biểu tượng thư mục trên dự án để đưa vào "${escapeHtml(name)}"</div>`
                }
              </div>`
        }
      </div>
    `;
  }

  function renderDiscoveredFolderGroupBlock(dg, items, isGrid) {
    const { hex } = resolveColorTokens(dg.color || 'indigo');
    const activeCount = items.reduce((acc, p) => acc + (p.activeCount > 0 ? 1 : 0), 0);

    return `
      <div
        class="group-block ${dg.collapsed ? 'is-collapsed' : ''}"
        data-dgrp-id="${escapeHtml(dg.id)}"
      >
        <div
          class="group-header"
          data-toggle-dgrp="${escapeHtml(dg.id)}"
          draggable="true"
          data-dgrp-drag-id="${escapeHtml(dg.id)}"
          title="Kéo để sắp xếp thứ tự nhóm thư mục · Nhấp để thu gọn hoặc mở rộng"
        >
          <div class="group-header-left">
            <span class="drag-grip" title="Kéo để sắp xếp thứ tự nhóm thư mục">${UI_SVGS.gripVertical}</span>
            <span class="chevron-slot ${dg.collapsed ? 'collapsed' : ''}">${UI_SVGS.chevronDown}</span>
            ${
              dg.icon
                ? `<span class="group-emoji">${escapeHtml(dg.icon)}</span>`
                : `<span class="group-color-bar" style="background:${hex}"></span>`
            }
            <span class="group-title">${escapeHtml(dg.name)}</span>
            <span class="muted-count">${items.length}</span>
            ${activeCount > 0 ? `<span class="live-badge">✦ ${activeCount}</span>` : ''}
          </div>
          ${
            !dg.isTemp && items.length > 0
              ? `<div class="group-header-actions">
                  <button type="button" class="pin-batch-btn" data-pin-dgrp="${escapeHtml(dg.id)}" title="Tạo nhóm và ghim nhanh ${items.length} dự án trong thư mục này">
                    <span>📌 Ghim cả nhóm</span>
                  </button>
                </div>`
              : ''
          }
        </div>
        ${
          dg.collapsed
            ? ''
            : `<div class="group-body">${renderItemsCollection(items, false, isGrid, false)}</div>`
        }
      </div>
    `;
  }

  function renderDiscoveredCustomGroupBlock({
    id,
    name,
    icon,
    color,
    collapsed,
    items,
    isGrid,
    isUngrouped = false,
  }) {
    const { hex } = resolveColorTokens(color || 'slate');
    const activeCount = items.reduce((acc, p) => acc + (p.activeCount > 0 ? 1 : 0), 0);

    return `
      <div
        class="group-block ${collapsed ? 'is-collapsed' : ''}"
        data-disc-custom-drop="${escapeHtml(id)}"
        ${!isUngrouped ? `data-group-id="${escapeHtml(id)}"` : ''}
      >
        <div
          class="group-header"
          data-toggle-group="${escapeHtml(id || '__disc_ungrouped__')}"
          ${!isUngrouped ? `draggable="true" data-group-drag-id="${escapeHtml(id)}" title="Kéo để sắp xếp thứ tự nhóm · Nhấp để thu gọn hoặc mở rộng"` : ''}
        >
          <div class="group-header-left">
            ${!isUngrouped ? `<span class="drag-grip">${UI_SVGS.gripVertical}</span>` : ''}
            <span class="chevron-slot ${collapsed ? 'collapsed' : ''}">${UI_SVGS.chevronDown}</span>
            ${
              icon
                ? `<span class="group-emoji">${escapeHtml(icon)}</span>`
                : `<span class="group-color-bar" style="background:${hex}"></span>`
            }
            <span class="group-title">${escapeHtml(name)}</span>
            <span class="muted-count">${items.length}</span>
            ${activeCount > 0 ? `<span class="live-badge">✦ ${activeCount}</span>` : ''}
          </div>
        </div>
        ${
          collapsed
            ? ''
            : `<div class="group-body">
                ${
                  items.length > 0
                    ? renderItemsCollection(items, false, isGrid, true)
                    : `<div class="group-empty-drop">Có thể kéo các dự án chưa phân nhóm bên dưới vào nhóm này</div>`
                }
              </div>`
        }
      </div>
    `;
  }

  function renderAll() {
    const isGrid = state.settings.viewMode === 'grid';
    const useGroups = Boolean(state.settings.groupView) && state.groups.length > 0;
    const discMode = state.settings.discoveredGroupMode || 'folder';

    $('btnViewList').classList.toggle('active', !isGrid);
    $('btnViewGrid').classList.toggle('active', isGrid);

    $('pinnedModeSeg')
      .querySelectorAll('.mini-seg-btn')
      .forEach((b) =>
        b.classList.toggle(
          'active',
          b.dataset.pinMode === (state.settings.groupView ? 'grouped' : 'flat'),
        ),
      );

    $('discoveredModeSeg')
      .querySelectorAll('.mini-seg-btn')
      .forEach((b) => b.classList.toggle('active', b.dataset.discMode === discMode));

    $('pinnedCountPill').textContent = `${state.stats.pinnedCount} đã ghim`;
    const activePill = $('activeCountPill');
    if (state.stats.activeProjectsCount > 0) {
      activePill.textContent = `✦ ${state.stats.activeProjectsCount} hoạt động`;
      activePill.classList.remove('hidden');
    } else {
      activePill.classList.add('hidden');
    }

    // Expand / Collapse All Groups button
    const collapseBtn = $('btnExpandCollapseGroups');
    if (useGroups && state.activeFilter === 'all' && state.groups.length > 0) {
      collapseBtn.classList.remove('hidden');
      const allCollapsed = state.groups.every((g) => g.collapsed);
      collapseBtn.textContent = allCollapsed ? 'Mở rộng tất cả' : 'Thu gọn tất cả';
    } else {
      collapseBtn.classList.add('hidden');
    }

    renderFilterChips();

    // Update shared datalist for group autocomplete
    $('existingGroupsDatalist').innerHTML = state.groups
      .map((g) => `<option value="${escapeHtml(g.name)}"></option>`)
      .join('');

    const pinnedContainer = $('pinnedContainer');
    const isSearchingOrActiveFilter =
      Boolean(state.searchQuery.trim()) || state.activeFilter !== 'all';

    if (useGroups && (state.activeFilter === 'all' || state.activeFilter === 'active')) {
      pinnedContainer.className = 'pinned-root';
      const blocksHtml = [];

      state.groups.forEach((grp, idx) => {
        const groupItems = state.pinnedProjects.filter(
          (p) => p.groupId === grp.id && matchesQueryAndFilter(p, true),
        );
        if (groupItems.length === 0 && isSearchingOrActiveFilter) {
          return;
        }
        blocksHtml.push(
          renderGroupSectionBlock({
            id: grp.id,
            name: grp.name,
            icon: grp.icon,
            color: grp.color,
            collapsed: isSearchingOrActiveFilter ? false : Boolean(grp.collapsed),
            items: groupItems,
            isGrid,
            groupIdx: idx,
            totalGroups: state.groups.length,
          }),
        );
      });

      const ungroupedItems = state.pinnedProjects.filter(
        (p) => !p.groupId && matchesQueryAndFilter(p, true),
      );
      if (ungroupedItems.length > 0) {
        blocksHtml.push(
          renderGroupSectionBlock({
            id: '',
            name: 'Chưa phân nhóm',
            icon: '',
            color: 'slate',
            collapsed: isSearchingOrActiveFilter ? false : state.ungroupedCollapsed,
            items: ungroupedItems,
            isGrid,
            groupIdx: 0,
            totalGroups: 1,
            isUngrouped: true,
          }),
        );
      }

      if (blocksHtml.length === 0) {
        pinnedContainer.innerHTML = `<div class="empty-box"><div class="empty-desc">Không có dự án đã ghim nào khớp với bộ lọc hiện tại</div></div>`;
      } else {
        pinnedContainer.innerHTML = blocksHtml.join('');
      }
    } else {
      // Flat view OR single-group filtered view
      const filteredPinned = state.pinnedProjects.filter((p) => matchesQueryAndFilter(p, false));
      if (filteredPinned.length === 0) {
        pinnedContainer.className = 'projects-list';
        pinnedContainer.innerHTML =
          state.pinnedProjects.length === 0 && state.groups.length === 0
            ? `<div class="empty-box">
                <div class="empty-title">Chưa có dự án nào được ghim</div>
                <div class="empty-desc">Nhấp "Nhóm" ở góc trên bên phải để tạo phân loại, hoặc nhấp biểu tượng ghim ở bên phải mục "Dự án đã phát hiện" bên dưới để ghim và biểu tượng bút để đổi biểu tượng</div>
              </div>`
            : `<div class="empty-box"><div class="empty-desc">Chưa có dự án đã ghim nào trong nhóm hoặc bộ lọc hiện tại</div></div>`;
      } else {
        pinnedContainer.className = 'pinned-root';
        const hidePill = state.activeFilter.startsWith('group:');
        pinnedContainer.innerHTML = renderItemsCollection(filteredPinned, true, isGrid, hidePill);
      }
    }

    // Unpinned / Discovered Section (with Folder / Custom / Flat Grouping!)
    const ignoreGroupFilterInDiscovered = discMode !== 'custom';
    const filteredUnpinned = state.unpinnedProjects.filter((p) =>
      matchesQueryAndFilter(p, ignoreGroupFilterInDiscovered),
    );
    const unpinnedContainer = $('unpinnedContainer');
    const discTools = $('discoveredHeaderTools');
    const discCollapseBtn = $('btnExpandCollapseDiscovered');

    $('unpinnedCountLabel').textContent = String(filteredUnpinned.length);
    $('unpinnedChevron').classList.toggle('collapsed', !state.settings.showUnpinned);
    discTools.classList.toggle('hidden', !state.settings.showUnpinned);

    if (!state.settings.showUnpinned) {
      unpinnedContainer.classList.add('hidden');
    } else {
      unpinnedContainer.classList.remove('hidden');
      if (filteredUnpinned.length === 0) {
        discCollapseBtn.classList.add('hidden');
        unpinnedContainer.className = 'projects-list';
        unpinnedContainer.innerHTML = `<div class="empty-box"><div class="empty-desc">Không có dự án nào khác chưa ghim</div></div>`;
      } else if (discMode === 'folder') {
        unpinnedContainer.className = 'pinned-root';
        const hasSearch = Boolean(state.searchQuery.trim()) || state.activeFilter === 'active';
        const visibleDgrps = state.discoveredGroups.filter((dg) =>
          filteredUnpinned.some((p) => p.dirGroupId === dg.id),
        );
        if (visibleDgrps.length > 1) {
          discCollapseBtn.classList.remove('hidden');
          const allDiscCollapsed = visibleDgrps.every((dg) => dg.collapsed);
          discCollapseBtn.textContent = allDiscCollapsed ? 'Mở rộng tất cả' : 'Thu gọn tất cả';
        } else {
          discCollapseBtn.classList.add('hidden');
        }

        unpinnedContainer.innerHTML = visibleDgrps
          .map((dg) => {
            const members = filteredUnpinned.filter((p) => p.dirGroupId === dg.id);
            return renderDiscoveredFolderGroupBlock(
              { ...dg, collapsed: hasSearch ? false : Boolean(dg.collapsed) },
              members,
              isGrid,
            );
          })
          .join('');
      } else if (discMode === 'custom' && state.groups.length > 0 && state.activeFilter === 'all') {
        discCollapseBtn.classList.add('hidden');
        unpinnedContainer.className = 'pinned-root';
        const hasSearch = Boolean(state.searchQuery.trim());
        const discBlocks = [];

        state.groups.forEach((grp) => {
          const members = filteredUnpinned.filter((p) => p.groupId === grp.id);
          if (members.length === 0 && hasSearch) return;
          discBlocks.push(
            renderDiscoveredCustomGroupBlock({
              id: grp.id,
              name: grp.name,
              icon: grp.icon,
              color: grp.color,
              collapsed: hasSearch ? false : Boolean(grp.collapsed),
              items: members,
              isGrid,
            }),
          );
        });

        const ungroupedDisc = filteredUnpinned.filter((p) => !p.groupId);
        if (ungroupedDisc.length > 0) {
          discBlocks.push(
            renderDiscoveredCustomGroupBlock({
              id: '',
              name: 'Chưa phân nhóm',
              icon: '',
              color: 'slate',
              collapsed: hasSearch ? false : state.discoveredUngroupedCollapsed,
              items: ungroupedDisc,
              isGrid,
              isUngrouped: true,
            }),
          );
        }
        unpinnedContainer.innerHTML = discBlocks.join('');
      } else {
        discCollapseBtn.classList.add('hidden');
        unpinnedContainer.className = 'pinned-root';
        unpinnedContainer.innerHTML = renderItemsCollection(filteredUnpinned, false, isGrid, false);
      }
    }

    hydrateSidecarImages(document);
  }

  function applyServerState(res) {
    if (!res || !res.ok) return;
    state.settings = { ...state.settings, ...(res.settings || {}) };
    state.groups = Array.isArray(res.groups) ? res.groups : [];
    state.discoveredGroups = Array.isArray(res.discoveredGroups) ? res.discoveredGroups : [];
    state.pinnedProjects = Array.isArray(res.pinnedProjects) ? res.pinnedProjects : [];
    state.unpinnedProjects = Array.isArray(res.unpinnedProjects) ? res.unpinnedProjects : [];
    state.tags = Array.isArray(res.tags) ? res.tags : [];
    state.stats = res.stats || state.stats;
    renderAll();
    if (!$('groupModalBackdrop').classList.contains('hidden')) {
      renderManagerGroupList();
    }
  }

  function findProjectByKey(key) {
    return (
      state.pinnedProjects.find((p) => p.key === key) ||
      state.unpinnedProjects.find((p) => p.key === key) ||
      null
    );
  }

  // ---- Quick Group Assignment Popover ----
  function openGroupPopover(projectKey, anchorEl) {
    const proj = findProjectByKey(projectKey);
    if (!proj) return;
    state.popoverProjectKey = projectKey;

    const pop = $('groupPopover');
    const listEl = $('groupPopoverList');
    const pinWrap = $('popoverPinCheckWrap');
    const pinChk = $('chkPopoverAlsoPin');
    $('inputQuickNewGroup').value = '';

    if (proj.pinned) {
      pinWrap.classList.add('hidden');
      pinChk.checked = true;
    } else {
      pinWrap.classList.remove('hidden');
      pinChk.checked = state.settings.discoveredGroupMode !== 'custom';
    }

    const rows = [
      `<button type="button" class="popover-item ${!proj.groupId ? 'selected' : ''}" data-pick-gid="">
        <span class="popover-item-left">
          <span class="chip-dot" style="background:#64748b"></span>
          <span>Chưa phân nhóm</span>
        </span>
        <span>${!proj.groupId ? '✓' : ''}</span>
      </button>`,
      ...state.groups.map((g) => {
        const { hex } = resolveColorTokens(g.color);
        const sel = proj.groupId === g.id;
        return `<button type="button" class="popover-item ${sel ? 'selected' : ''}" data-pick-gid="${escapeHtml(g.id)}">
          <span class="popover-item-left">
            ${g.icon ? `<span>${escapeHtml(g.icon)}</span>` : `<span class="chip-dot" style="background:${hex}"></span>`}
            <span>${escapeHtml(g.name)}</span>
          </span>
          <span>${sel ? '✓' : ''}</span>
        </button>`;
      }),
    ];
    listEl.innerHTML = rows.join('');

    pop.classList.remove('hidden');
    const rect = anchorEl.getBoundingClientRect();
    const popW = 214;
    const popH = Math.min(260, pop.offsetHeight || 200);
    const left = Math.max(8, Math.min(window.innerWidth - popW - 8, rect.right - popW));
    const top =
      rect.bottom + popH + 10 > window.innerHeight
        ? Math.max(8, rect.top - popH - 6)
        : rect.bottom + 5;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function closeGroupPopover() {
    $('groupPopover').classList.add('hidden');
    state.popoverProjectKey = '';
  }

  // ---- Group Manager Modal ----
  function resetGroupManagerForm() {
    state.editingGroupId = '';
    state.draftGroupColor = PALETTES.violet ? 'violet' : 'indigo';
    $('groupFormModeTitle').textContent = 'Tạo nhóm dự án mới';
    $('btnSubmitGroupForm').textContent = 'Tạo nhóm';
    $('btnCancelEditGroup').classList.add('hidden');
    $('inputGroupIcon').value = '';
    $('inputGroupName').value = '';
    syncGroupColorSwatches();
  }

  function startEditGroupInModal(groupId) {
    const grp = state.groups.find((g) => g.id === groupId);
    if (!grp) return;
    state.editingGroupId = grp.id;
    state.draftGroupColor = grp.color || 'violet';
    $('groupFormModeTitle').textContent = `Đang chỉnh sửa nhóm: ${grp.name}`;
    $('btnSubmitGroupForm').textContent = 'Lưu thay đổi';
    $('btnCancelEditGroup').classList.remove('hidden');
    $('inputGroupIcon').value = grp.icon || '';
    $('inputGroupName').value = grp.name || '';
    syncGroupColorSwatches();
    $('inputGroupName').focus();
  }

  function syncGroupColorSwatches() {
    $('groupColorRow')
      .querySelectorAll('.swatch-btn')
      .forEach((btn) => btn.classList.toggle('selected', btn.dataset.gcolor === state.draftGroupColor));
  }

  function renderManagerGroupList() {
    const wrap = $('managerGroupList');
    if (state.groups.length === 0) {
      wrap.innerHTML = `<div class="empty-box"><div class="empty-desc">Chưa có nhóm tùy chỉnh nào, hãy nhập tên ở trên để tạo nhóm đầu tiên</div></div>`;
      return;
    }

    wrap.innerHTML = state.groups
      .map((g, idx) => {
        const { hex } = resolveColorTokens(g.color);
        return `
          <div class="manager-group-row" draggable="true" data-mgr-drag-gid="${escapeHtml(g.id)}">
            <div class="manager-group-info">
              <span class="drag-grip" title="Kéo để sắp xếp thứ tự nhóm">${UI_SVGS.gripVertical}</span>
              ${
                g.icon
                  ? `<span class="group-emoji">${escapeHtml(g.icon)}</span>`
                  : `<span class="group-color-bar" style="background:${hex}"></span>`
              }
              <span class="group-title">${escapeHtml(g.name)}</span>
              <span class="muted-count">${g.pinnedCount} dự án</span>
            </div>
            <div class="manager-group-actions">
              <button type="button" class="act-btn" data-mgr-move="up" data-gid="${escapeHtml(g.id)}" title="Di chuyển lên" ${idx === 0 ? 'disabled' : ''}>${UI_SVGS.arrowUp}</button>
              <button type="button" class="act-btn" data-mgr-move="down" data-gid="${escapeHtml(g.id)}" title="Di chuyển xuống" ${idx === state.groups.length - 1 ? 'disabled' : ''}>${UI_SVGS.arrowDown}</button>
              <button type="button" class="act-btn" data-mgr-edit="${escapeHtml(g.id)}" title="Chỉnh sửa">${UI_SVGS.editPalette}</button>
              <button type="button" class="act-btn danger" data-mgr-del="${escapeHtml(g.id)}" title="Xóa nhóm">${UI_SVGS.trash}</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openGroupManagerModal(editGroupId = '') {
    resetGroupManagerForm();
    renderManagerGroupList();
    if (editGroupId) {
      startEditGroupInModal(editGroupId);
    }
    $('groupModalBackdrop').classList.remove('hidden');
    if (!editGroupId) {
      setTimeout(() => $('inputGroupName').focus(), 40);
    }
  }

  function closeGroupManagerModal() {
    $('groupModalBackdrop').classList.add('hidden');
    state.editingGroupId = '';
  }

  // ---- Custom Icon Studio Logic ----
  function initStaticControls() {
    $('svgPickerGrid').innerHTML = Object.entries(SVG_ICONS)
      .map(
        ([id, paths]) =>
          `<button type="button" class="svg-cell" data-svg-id="${id}" title="${id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>
          </button>`,
      )
      .join('');

    $('emojiQuickGrid').innerHTML = QUICK_EMOJIS.map(
      (em) => `<button type="button" class="emoji-cell" data-emoji="${em}">${em}</button>`,
    ).join('');

    $('groupEmojiStrip').innerHTML = GROUP_EMOJIS.map(
      (em) => `<button type="button" class="mini-emoji-btn" data-gemoji="${em}">${em}</button>`,
    ).join('');

    const paletteHtml = Object.entries(PALETTES)
      .map(
        ([key, info]) =>
          `<button type="button" class="swatch-btn" data-color="${key}" style="background:${info.hex}" title="${info.label}"></button>`,
      )
      .join('');
    $('paletteRow').innerHTML =
      paletteHtml +
      `<label class="color-input-wrap" title="Tùy chỉnh màu RGB bất kỳ">
        <input type="color" id="inputCustomHex" value="#6366f1" />
      </label>`;

    $('groupColorRow').innerHTML = Object.entries(PALETTES)
      .map(
        ([key, info]) =>
          `<button type="button" class="swatch-btn" data-gcolor="${key}" style="background:${info.hex}" title="${info.label}"></button>`,
      )
      .join('');
  }

  function setStudioTab(tab) {
    state.studioTab = tab;
    $('studioTabs')
      .querySelectorAll('.studio-tab')
      .forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
    $('tabPaneSvg').classList.toggle('hidden', tab !== 'svg');
    $('tabPaneEmoji').classList.toggle('hidden', tab !== 'emoji');
    $('tabPaneUpload').classList.toggle('hidden', tab !== 'upload');
    $('tabPaneAuto').classList.toggle('hidden', tab !== 'auto');
  }

  function renderStudioGroupPills() {
    const wrap = $('studioGroupPills');
    if (state.groups.length === 0) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    const curr = state.draftGroupName.trim().toLowerCase();
    wrap.innerHTML = [
      `<button type="button" class="filter-chip ${!curr ? 'active' : ''}" data-studio-gname="">Chưa phân nhóm</button>`,
      ...state.groups.map((g) => {
        const isAct = g.name.toLowerCase() === curr;
        return `<button type="button" class="filter-chip ${isAct ? 'active' : ''}" data-studio-gname="${escapeHtml(g.name)}">${g.icon ? `${escapeHtml(g.icon)} ` : ''}${escapeHtml(g.name)}</button>`;
      }),
    ].join('');
  }

  function renderStudioPreview() {
    const p = state.editingProject;
    if (!p) return;

    const previewSpec = { ...state.draftIcon };
    if (previewSpec.kind === 'image') {
      if (state.pendingUpload?.previewUrl) {
        previewSpec.previewUrl = state.pendingUpload.previewUrl;
      } else if (previewSpec.value === 'repo:auto' && p.hasRepoLogo) {
        previewSpec.url = `/api/repo-logo?key=${encodeURIComponent(p.key)}`;
      } else if (previewSpec.value && !previewSpec.value.startsWith('repo:')) {
        previewSpec.url = `/api/icon?file=${encodeURIComponent(previewSpec.value)}`;
      }
    } else if (previewSpec.kind === 'auto') {
      if (p.hasRepoLogo && state.settings.autoUseRepoLogo) {
        previewSpec.kind = 'image';
        previewSpec.url = `/api/repo-logo?key=${encodeURIComponent(p.key)}`;
      } else {
        previewSpec.kind = 'svg';
        previewSpec.value = p.icon?.value && SVG_ICONS[p.icon.value] ? p.icon.value : 'folder';
      }
    }

    const previewBox = $('iconLivePreview');
    previewBox.className = `proj-badge size-lg style-${previewSpec.style || 'soft'}`;
    previewBox.setAttribute('style', computeBadgeInlineStyle(previewSpec));
    previewBox.innerHTML = renderBadgeInnerHtml(previewSpec);
    hydrateSidecarImages(previewBox);

    $('previewTitleText').textContent = state.draftAlias.trim() || p.defaultName;
    const gPill = $('previewGroupPill');
    if (state.draftGroupName.trim()) {
      gPill.textContent = state.draftGroupName.trim();
      gPill.classList.remove('hidden');
    } else {
      gPill.classList.add('hidden');
    }

    renderStudioGroupPills();

    $('svgPickerGrid')
      .querySelectorAll('.svg-cell')
      .forEach((el) => {
        el.classList.toggle(
          'selected',
          state.draftIcon.kind === 'svg' && el.dataset.svgId === state.draftIcon.value,
        );
      });

    $('btnUseRepoLogo').classList.toggle(
      'selected',
      state.draftIcon.kind === 'image' && state.draftIcon.value === 'repo:auto',
    );
    $('btnUseSmartStack').classList.toggle('selected', state.draftIcon.kind === 'auto');

    $('styleSegmented')
      .querySelectorAll('.seg-btn')
      .forEach((btn) =>
        btn.classList.toggle('active', btn.dataset.style === (state.draftIcon.style || 'soft')),
      );

    $('paletteRow')
      .querySelectorAll('.swatch-btn')
      .forEach((btn) =>
        btn.classList.toggle('selected', btn.dataset.color === (state.draftIcon.color || 'indigo')),
      );
  }

  function openIconStudio(projectKey) {
    const p = findProjectByKey(projectKey);
    if (!p) return;

    state.editingProject = p;
    state.pendingUpload = null;
    state.draftAlias = p.alias || '';
    state.draftGroupName = p.groupName || '';

    const rawCfg = p.rawIconConfig || {};
    state.draftIcon = {
      kind: rawCfg.kind || 'auto',
      value: rawCfg.value || (p.icon?.kind === 'svg' ? p.icon.value : 'rocket'),
      color: rawCfg.color || p.icon?.color || 'indigo',
      style: rawCfg.style || p.icon?.style || 'soft',
    };

    $('inputAlias').value = state.draftAlias;
    $('inputProjectGroupName').value = state.draftGroupName;
    $('inputCustomEmoji').value = state.draftIcon.kind === 'emoji' ? state.draftIcon.value : '';
    $('textareaSvgCode').value = '';
    $('iconModalPath').textContent = shortenPath(p.primaryPath || p.projectId);

    const repoStatus = $('repoLogoStatusText');
    if (p.hasRepoLogo) {
      repoStatus.textContent = `Đã phát hiện biểu tượng trong dự án: ${p.repoLogoRelPath}`;
      $('btnUseRepoLogo').disabled = false;
    } else {
      repoStatus.textContent = 'Không phát hiện logo.svg / icon.png trong thư mục dự án hiện tại';
      $('btnUseRepoLogo').disabled = true;
    }

    if (state.draftIcon.kind === 'emoji') setStudioTab('emoji');
    else if (state.draftIcon.kind === 'image' && state.draftIcon.value !== 'repo:auto')
      setStudioTab('upload');
    else if (state.draftIcon.kind === 'auto' || state.draftIcon.value === 'repo:auto')
      setStudioTab('auto');
    else setStudioTab('svg');

    renderStudioPreview();
    $('iconModalBackdrop').classList.remove('hidden');
  }

  function closeIconStudio() {
    $('iconModalBackdrop').classList.add('hidden');
    state.editingProject = null;
    state.pendingUpload = null;
  }

  function stageUploadedFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Vui lòng chọn tệp biểu tượng có dung lượng dưới 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      state.pendingUpload = {
        dataUrl,
        svgText: '',
        extHint: file.name ? `.${file.name.split('.').pop()}` : '',
        previewUrl: dataUrl,
      };
      state.draftIcon.kind = 'image';
      state.draftIcon.style = 'raw';
      renderStudioPreview();
      showToast('Đã tải bản xem trước biểu tượng, nhấn "Lưu thay đổi" để áp dụng');
    };
    reader.readAsDataURL(file);
  }

  async function saveIconStudio() {
    const p = state.editingProject;
    if (!p) return;

    try {
      const groupNameVal = $('inputProjectGroupName').value.trim();
      if (state.draftIcon.kind === 'image' && state.pendingUpload) {
        const upRes = await apiPost('/api/upload-icon', {
          key: p.key,
          dataUrl: state.pendingUpload.dataUrl || '',
          svgText: state.pendingUpload.svgText || '',
          extHint: state.pendingUpload.extHint || '',
          color: state.draftIcon.color,
          style: state.draftIcon.style,
        });
        if (!upRes.ok) {
          showToast(upRes.error || 'Lưu biểu tượng tùy chỉnh thất bại');
          return;
        }
        const metaRes = await apiPost('/api/project-meta', {
          key: p.key,
          alias: $('inputAlias').value,
          groupName: groupNameVal,
        });
        applyServerState(metaRes);
      } else {
        const res = await apiPost('/api/project-meta', {
          key: p.key,
          alias: $('inputAlias').value,
          groupName: groupNameVal,
          icon: state.draftIcon,
        });
        applyServerState(res);
      }
      closeIconStudio();
      showToast('Đã lưu cài đặt biểu tượng và nhóm dự án');
    } catch (err) {
      showToast(err?.message || 'Lưu thất bại');
    }
  }

  // ---- Host Theme Detection ----
  function syncHostTheme() {
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--background, #0e1015)';
    document.documentElement.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    const nums = (computed.match(/[\d.]+/g) || []).map(Number);
    if (nums.length >= 3) {
      const scale = computed.startsWith('color(') ? 1 : 255;
      const [r, g, b] = nums.slice(0, 3).map((v) => v / scale);
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const theme = lum < 0.5 ? 'dark' : 'light';
      if (document.documentElement.dataset.theme !== theme) {
        document.documentElement.dataset.theme = theme;
      }
    }
  }

  // ---- Event Wiring ----
  function bindEvents() {
    $('brandGlyph').innerHTML = UI_SVGS.pinFilled;
    $('btnViewList').innerHTML = UI_SVGS.viewList;
    $('btnViewGrid').innerHTML = UI_SVGS.viewGrid;
    $('groupBtnIcon').innerHTML = UI_SVGS.groupStack;
    $('searchIconSlot').innerHTML = UI_SVGS.search;
    $('unpinnedChevron').innerHTML = UI_SVGS.chevronDown;

    // Close popover when clicking outside
    document.addEventListener('click', (e) => {
      const pop = $('groupPopover');
      if (!pop.classList.contains('hidden') && !pop.contains(e.target) && !e.target.closest('[data-open-group-menu]')) {
        closeGroupPopover();
      }
    });

    // View toggles
    $('btnViewList').addEventListener('click', async () => {
      const res = await apiPost('/api/settings', { viewMode: 'list' });
      applyServerState(res);
    });
    $('btnViewGrid').addEventListener('click', async () => {
      const res = await apiPost('/api/settings', { viewMode: 'grid' });
      applyServerState(res);
    });

    $('pinnedModeSeg').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-pin-mode]');
      if (!btn) return;
      const groupView = btn.dataset.pinMode === 'grouped';
      const res = await apiPost('/api/settings', { groupView });
      applyServerState(res);
    });

    $('discoveredModeSeg').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-disc-mode]');
      if (!btn) return;
      const res = await apiPost('/api/settings', { discoveredGroupMode: btn.dataset.discMode });
      applyServerState(res);
    });

    $('btnExpandCollapseGroups').addEventListener('click', async () => {
      const allCollapsed = state.groups.every((g) => g.collapsed);
      state.ungroupedCollapsed = !allCollapsed;
      const res = await apiPost('/api/group/collapse-all', { collapsed: !allCollapsed });
      applyServerState(res);
    });

    $('btnExpandCollapseDiscovered').addEventListener('click', async () => {
      const ids = state.discoveredGroups.map((dg) => dg.id);
      const allCollapsed = state.discoveredGroups.every((dg) => dg.collapsed);
      const res = await apiPost('/api/discovered-group/collapse-all', {
        ids,
        collapsed: !allCollapsed,
      });
      applyServerState(res);
    });

    $('btnManageGroups').addEventListener('click', () => openGroupManagerModal());

    $('btnToggleUnpinned').addEventListener('click', async () => {
      const res = await apiPost('/api/settings', { showUnpinned: !state.settings.showUnpinned });
      applyServerState(res);
    });

    // Search
    const searchInput = $('searchInput');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      $('btnClearSearch').classList.toggle('hidden', !state.searchQuery);
      renderAll();
    });
    $('btnClearSearch').addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      $('btnClearSearch').classList.add('hidden');
      renderAll();
    });

    window.addEventListener('keydown', (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape') {
        closeGroupPopover();
        if (!$('iconModalBackdrop').classList.contains('hidden')) closeIconStudio();
        if (!$('groupModalBackdrop').classList.contains('hidden')) closeGroupManagerModal();
        if (!$('addModalBackdrop').classList.contains('hidden'))
          $('addModalBackdrop').classList.add('hidden');
      }
    });

    const reorderGroupsOptimistic = async (fromGroupId, toGroupId, placeAfter = false) => {
      if (!fromGroupId || !toGroupId || fromGroupId === toGroupId) return;
      const currentIds = state.groups.map((g) => g.id);
      if (!currentIds.includes(fromGroupId) || !currentIds.includes(toGroupId)) return;

      const restIds = currentIds.filter((id) => id !== fromGroupId);
      let insertIdx = restIds.indexOf(toGroupId);
      if (insertIdx === -1) return;
      if (placeAfter) insertIdx += 1;
      restIds.splice(insertIdx, 0, fromGroupId);

      if (restIds.every((id, i) => id === currentIds[i])) return;

      const byId = new Map(state.groups.map((g) => [g.id, g]));
      state.groups = restIds.map((id) => byId.get(id)).filter(Boolean);
      renderAll();
      if (!$('groupModalBackdrop').classList.contains('hidden')) {
        renderManagerGroupList();
      }

      const res = await apiPost('/api/group/reorder', { orderedIds: restIds });
      applyServerState(res);
    };

    const filterChipsEl = $('filterChips');
    filterChipsEl.addEventListener('click', (e) => {
      if (Date.now() - state.lastGroupDragEndedAt < 140) return;
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.activeFilter = btn.dataset.filter;
      renderAll();
    });

    const clearChipHighlights = () => {
      filterChipsEl
        .querySelectorAll('.chip-insert-before, .chip-insert-after, .chip-dragging')
        .forEach((el) =>
          el.classList.remove('chip-insert-before', 'chip-insert-after', 'chip-dragging'),
        );
    };

    filterChipsEl.addEventListener('dragstart', (e) => {
      const chip = e.target.closest('[data-chip-drag-gid]');
      if (!chip) return;
      state.draggingChipGroupId = chip.dataset.chipDragGid;
      chip.classList.add('chip-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `group:${state.draggingChipGroupId}`);
      }
    });

    filterChipsEl.addEventListener('dragend', () => {
      clearChipHighlights();
      state.draggingChipGroupId = null;
      state.lastGroupDragEndedAt = Date.now();
    });

    filterChipsEl.addEventListener('dragover', (e) => {
      if (!state.draggingChipGroupId) return;
      const overChip = e.target.closest('[data-chip-drag-gid]');
      if (!overChip || overChip.dataset.chipDragGid === state.draggingChipGroupId) return;
      e.preventDefault();
      filterChipsEl
        .querySelectorAll('.chip-insert-before, .chip-insert-after')
        .forEach((el) => el.classList.remove('chip-insert-before', 'chip-insert-after'));
      const rect = overChip.getBoundingClientRect();
      const after = e.clientX > rect.left + rect.width / 2;
      overChip.classList.add(after ? 'chip-insert-after' : 'chip-insert-before');
    });

    filterChipsEl.addEventListener('drop', async (e) => {
      if (!state.draggingChipGroupId) return;
      e.preventDefault();
      const fromGid = state.draggingChipGroupId;
      const overChip = e.target.closest('[data-chip-drag-gid]');
      clearChipHighlights();
      state.draggingChipGroupId = null;
      state.lastGroupDragEndedAt = Date.now();
      if (!overChip || overChip.dataset.chipDragGid === fromGid) return;
      const rect = overChip.getBoundingClientRect();
      const after = e.clientX > rect.left + rect.width / 2;
      await reorderGroupsOptimistic(fromGid, overChip.dataset.chipDragGid, after);
    });

    const reorderDiscoveredGroupsOptimistic = async (fromDgrpId, toDgrpId, placeAfter = false) => {
      if (!fromDgrpId || !toDgrpId || fromDgrpId === toDgrpId) return;
      const currentIds = state.discoveredGroups.map((dg) => dg.id);
      if (!currentIds.includes(fromDgrpId) || !currentIds.includes(toDgrpId)) return;

      const restIds = currentIds.filter((id) => id !== fromDgrpId);
      let insertIdx = restIds.indexOf(toDgrpId);
      if (insertIdx === -1) return;
      if (placeAfter) insertIdx += 1;
      restIds.splice(insertIdx, 0, fromDgrpId);

      if (restIds.every((id, i) => id === currentIds[i])) return;

      const byId = new Map(state.discoveredGroups.map((dg) => [dg.id, dg]));
      state.discoveredGroups = restIds.map((id) => byId.get(id)).filter(Boolean);
      renderAll();

      const res = await apiPost('/api/discovered-group/reorder', { orderedIds: restIds });
      applyServerState(res);
    };

    // Quick Group Popover actions
    $('groupPopoverList').addEventListener('click', async (e) => {
      const item = e.target.closest('[data-pick-gid]');
      if (!item || !state.popoverProjectKey) return;
      const gid = item.dataset.pickGid;
      const key = state.popoverProjectKey;
      const proj = findProjectByKey(key);
      const shouldPin = proj?.pinned ? true : Boolean($('chkPopoverAlsoPin').checked);
      closeGroupPopover();
      const res = await apiPost('/api/assign-group', {
        key,
        groupId: gid,
        ensurePinned: shouldPin,
      });
      applyServerState(res);
      showToast(gid ? (shouldPin ? '📌 Đã đưa vào nhóm và ghim' : '📁 Đã đưa vào nhóm') : 'Đã chuyển sang Chưa phân nhóm');
    });

    const submitQuickNewGroup = async () => {
      const name = $('inputQuickNewGroup').value.trim();
      const key = state.popoverProjectKey;
      if (!name || !key) return;
      const proj = findProjectByKey(key);
      const shouldPin = proj?.pinned ? true : Boolean($('chkPopoverAlsoPin').checked);
      closeGroupPopover();
      const res = await apiPost('/api/assign-group', {
        key,
        groupName: name,
        ensurePinned: shouldPin,
      });
      applyServerState(res);
      showToast(`📁 Đã tạo nhóm "${name}" và chuyển vào`);
    };
    $('btnQuickCreateGroup').addEventListener('click', submitQuickNewGroup);
    $('inputQuickNewGroup').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitQuickNewGroup();
      }
    });

    // Delegated Board Clicks
    $('mainScroll').addEventListener('click', async (e) => {
      // Group header action buttons
      const gMoveBtn = e.target.closest('[data-group-move]');
      if (gMoveBtn) {
        e.stopPropagation();
        const res = await apiPost('/api/group/move', {
          id: gMoveBtn.dataset.gid,
          direction: gMoveBtn.dataset.groupMove,
        });
        applyServerState(res);
        return;
      }

      const gEditBtn = e.target.closest('[data-group-edit]');
      if (gEditBtn) {
        e.stopPropagation();
        openGroupManagerModal(gEditBtn.dataset.groupEdit);
        return;
      }

      const gDelBtn = e.target.closest('[data-group-delete]');
      if (gDelBtn) {
        e.stopPropagation();
        const res = await apiPost('/api/group/delete', { id: gDelBtn.dataset.groupDelete });
        applyServerState(res);
        showToast('Đã xóa nhóm, các dự án bên trong đã trở về mục Chưa phân nhóm');
        return;
      }

      const pinDgrpBtn = e.target.closest('[data-pin-dgrp]');
      if (pinDgrpBtn) {
        e.stopPropagation();
        const dgrpId = pinDgrpBtn.dataset.pinDgrp;
        const dg = state.discoveredGroups.find((x) => x.id === dgrpId);
        const members = state.unpinnedProjects.filter((p) => p.dirGroupId === dgrpId);
        if (!dg || members.length === 0) return;
        const res = await apiPost('/api/discovered-group/pin-all', {
          keys: members.map((m) => m.key),
          groupName: dg.shortTitle || dg.name,
          color: dg.color || 'indigo',
          icon: '📂',
        });
        applyServerState(res);
        showToast(`📌 Đã ghim cả nhóm "${dg.name}"`);
        return;
      }

      const dgrpToggleHeader = e.target.closest('[data-toggle-dgrp]');
      if (dgrpToggleHeader) {
        if (Date.now() - state.lastGroupDragEndedAt < 140) return;
        const dgrpId = dgrpToggleHeader.dataset.toggleDgrp;
        const dg = state.discoveredGroups.find((x) => x.id === dgrpId);
        if (dg) {
          const res = await apiPost('/api/discovered-group/collapse', {
            id: dgrpId,
            collapsed: !dg.collapsed,
          });
          applyServerState(res);
        }
        return;
      }

      const gToggleHeader = e.target.closest('[data-toggle-group]');
      if (gToggleHeader) {
        if (Date.now() - state.lastGroupDragEndedAt < 140) return;
        const gid = gToggleHeader.dataset.toggleGroup;
        if (gid === '__ungrouped__') {
          state.ungroupedCollapsed = !state.ungroupedCollapsed;
          renderAll();
        } else if (gid === '__disc_ungrouped__') {
          state.discoveredUngroupedCollapsed = !state.discoveredUngroupedCollapsed;
          renderAll();
        } else {
          const grp = state.groups.find((g) => g.id === gid);
          if (grp) {
            const res = await apiPost('/api/group/update', {
              id: gid,
              collapsed: !grp.collapsed,
            });
            applyServerState(res);
          }
        }
        return;
      }

      // Project actions
      const groupMenuBtn = e.target.closest('[data-open-group-menu]');
      if (groupMenuBtn) {
        e.stopPropagation();
        openGroupPopover(groupMenuBtn.dataset.openGroupMenu, groupMenuBtn);
        return;
      }

      const pinBtn = e.target.closest('[data-toggle-pin]');
      if (pinBtn) {
        e.stopPropagation();
        const key = pinBtn.dataset.togglePin;
        const currentlyPinned = pinBtn.dataset.pinned === '1';
        const activeFilterGroupId =
          !currentlyPinned && state.activeFilter.startsWith('group:')
            ? state.activeFilter.slice(6)
            : undefined;
        const res = await apiPost('/api/pin', {
          key,
          pinned: !currentlyPinned,
          ...(activeFilterGroupId ? { groupId: activeFilterGroupId } : {}),
        });
        applyServerState(res);
        showToast(currentlyPinned ? 'Đã bỏ ghim' : '📌 Đã ghim dự án');
        return;
      }

      const editBtn = e.target.closest('[data-edit-icon]');
      if (editBtn) {
        e.stopPropagation();
        openIconStudio(editBtn.dataset.editIcon);
        return;
      }

      const expandBtn = e.target.closest('[data-toggle-expand]');
      if (expandBtn) {
        e.stopPropagation();
        const key = expandBtn.dataset.toggleExpand;
        if (state.expandedKeys.has(key)) state.expandedKeys.delete(key);
        else state.expandedKeys.add(key);
        renderAll();
        return;
      }

      const moveBtn = e.target.closest('[data-move-dir]');
      if (moveBtn) {
        e.stopPropagation();
        const res = await apiPost('/api/move', {
          key: moveBtn.dataset.key,
          direction: moveBtn.dataset.moveDir,
        });
        applyServerState(res);
        return;
      }

      const finderBtn = e.target.closest('[data-open-finder]');
      if (finderBtn) {
        e.stopPropagation();
        await apiPost('/api/open-local', { path: finderBtn.dataset.openFinder, target: 'finder' });
        showToast('Đã mở thư mục');
        return;
      }

      const copyCliBtn = e.target.closest('[data-copy-cli]');
      if (copyCliBtn) {
        e.stopPropagation();
        const cmd = `cd "${copyCliBtn.dataset.copyCli}" && agy`;
        navigator.clipboard?.writeText(cmd).catch(() => {});
        showToast('Đã sao chép lệnh khởi chạy dự án');
        return;
      }

      const sessionRow = e.target.closest('[data-jump-cid]');
      if (sessionRow) {
        e.stopPropagation();
        jumpToConversation(sessionRow.dataset.jumpCid);
        return;
      }

      const cardJump = e.target.closest('[data-card-jump]');
      if (cardJump) {
        const key = cardJump.dataset.cardJump;
        const proj = findProjectByKey(key);
        if (!proj) return;
        if (proj.latestConversationId) {
          jumpToConversation(proj.latestConversationId);
        } else if (proj.primaryPath && proj.folderExists) {
          await apiPost('/api/open-local', { path: proj.primaryPath, target: 'finder' });
          showToast('Dự án này chưa có lịch sử phiên, đã mở thư mục dự án giúp bạn');
        } else {
          showToast('Dự án này hiện chưa có phiên nào để chuyển tới');
        }
      }
    });

    // ---- Universal Drag & Drop (Group Reorder, Project Reorder & Cross-Group Move) ----
    const scrollEl = $('mainScroll');

    const clearDragHighlights = () => {
      scrollEl
        .querySelectorAll(
          '.drag-over, .group-drop-target, .group-insert-before, .group-insert-after, .group-dragging',
        )
        .forEach((el) =>
          el.classList.remove(
            'drag-over',
            'group-drop-target',
            'group-insert-before',
            'group-insert-after',
            'group-dragging',
          ),
        );
    };

    scrollEl.addEventListener('dragstart', (e) => {
      // 1. Project Card / Tile drag
      const item = e.target.closest('[data-proj-key]');
      if (item) {
        state.draggingKey = item.dataset.projKey;
        state.draggingGroupId = null;
        state.draggingDiscoveredGroupId = null;
        item.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', state.draggingKey);
        }
        return;
      }

      // 2. Discovered Directory Group Header drag
      const dgHeader = e.target.closest('[data-dgrp-drag-id]');
      if (dgHeader) {
        if (e.target.closest('button')) {
          e.preventDefault();
          return;
        }
        const dgid = dgHeader.dataset.dgrpDragId;
        if (!dgid) return;
        state.draggingDiscoveredGroupId = dgid;
        state.draggingGroupId = null;
        state.draggingKey = null;
        const gBlock = dgHeader.closest('.group-block');
        if (gBlock) gBlock.classList.add('group-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', `dgrp:${dgid}`);
          e.dataTransfer.setDragImage(dgHeader, 24, 16);
        }
        return;
      }

      // 3. Pinned / Custom Group Header drag
      const gHeader = e.target.closest('[data-group-drag-id]');
      if (gHeader) {
        if (e.target.closest('button')) {
          e.preventDefault();
          return;
        }
        const gid = gHeader.dataset.groupDragId;
        if (!gid) return;
        state.draggingGroupId = gid;
        state.draggingDiscoveredGroupId = null;
        state.draggingKey = null;
        const gBlock = gHeader.closest('.group-block');
        if (gBlock) gBlock.classList.add('group-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', `group:${gid}`);
          e.dataTransfer.setDragImage(gHeader, 24, 16);
        }
      }
    });

    scrollEl.addEventListener('dragend', (e) => {
      const item = e.target.closest('[data-proj-key]');
      if (item) item.classList.remove('dragging');
      if (state.draggingGroupId || state.draggingDiscoveredGroupId) {
        state.lastGroupDragEndedAt = Date.now();
      }
      clearDragHighlights();
      state.draggingKey = null;
      state.draggingGroupId = null;
      state.draggingDiscoveredGroupId = null;
    });

    scrollEl.addEventListener('dragover', (e) => {
      // Branch A1: Dragging a Discovered Directory Group
      if (state.draggingDiscoveredGroupId) {
        const overDgrp = e.target.closest('.group-block[data-dgrp-id]');
        if (!overDgrp) return;
        const overId = overDgrp.dataset.dgrpId;
        if (!overId || overId === state.draggingDiscoveredGroupId) return;
        e.preventDefault();
        scrollEl
          .querySelectorAll('.group-insert-before, .group-insert-after')
          .forEach((el) => el.classList.remove('group-insert-before', 'group-insert-after'));
        const rect = overDgrp.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        overDgrp.classList.add(after ? 'group-insert-after' : 'group-insert-before');
        return;
      }

      // Branch A2: Dragging a Custom Group to reorder groups
      if (state.draggingGroupId) {
        const overGroupBlock = e.target.closest('.group-block[data-group-id]');
        if (!overGroupBlock) return;
        const overGid = overGroupBlock.dataset.groupId;
        if (!overGid || overGid === state.draggingGroupId) return;
        e.preventDefault();
        scrollEl
          .querySelectorAll('.group-insert-before, .group-insert-after')
          .forEach((el) => el.classList.remove('group-insert-before', 'group-insert-after'));
        const rect = overGroupBlock.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        overGroupBlock.classList.add(after ? 'group-insert-after' : 'group-insert-before');
        return;
      }

      // Branch B: Dragging a Project Card / Tile
      if (!state.draggingKey) return;
      const overCard = e.target.closest('[data-proj-key][data-proj-pinned="1"]');
      const overGroup = e.target.closest('[data-group-drop]');
      const overDiscGroup = e.target.closest('[data-disc-custom-drop]');

      if (overCard && overCard.dataset.projKey !== state.draggingKey) {
        e.preventDefault();
        clearDragHighlights();
        overCard.classList.add('drag-over');
        return;
      }
      if (overGroup) {
        e.preventDefault();
        clearDragHighlights();
        overGroup.classList.add('group-drop-target');
        return;
      }
      if (overDiscGroup) {
        e.preventDefault();
        clearDragHighlights();
        overDiscGroup.classList.add('group-drop-target');
      }
    });

    scrollEl.addEventListener('drop', async (e) => {
      // Branch A1: Drop Discovered Directory Group
      if (state.draggingDiscoveredGroupId) {
        e.preventDefault();
        const fromId = state.draggingDiscoveredGroupId;
        const overDgrp = e.target.closest('.group-block[data-dgrp-id]');
        clearDragHighlights();
        state.draggingDiscoveredGroupId = null;
        state.lastGroupDragEndedAt = Date.now();
        if (!overDgrp) return;
        const toId = overDgrp.dataset.dgrpId;
        if (!toId || toId === fromId) return;
        const rect = overDgrp.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        await reorderDiscoveredGroupsOptimistic(fromId, toId, after);
        return;
      }

      // Branch A2: Drop Custom Group to reorder
      if (state.draggingGroupId) {
        e.preventDefault();
        const fromGid = state.draggingGroupId;
        const overGroupBlock = e.target.closest('.group-block[data-group-id]');
        clearDragHighlights();
        state.draggingGroupId = null;
        state.lastGroupDragEndedAt = Date.now();
        if (!overGroupBlock) return;
        const toGid = overGroupBlock.dataset.groupId;
        if (!toGid || toGid === fromGid) return;
        const rect = overGroupBlock.getBoundingClientRect();
        const after = e.clientY > rect.top + rect.height / 2;
        await reorderGroupsOptimistic(fromGid, toGid, after);
        return;
      }

      // Branch B: Drop Project Card / Tile
      if (!state.draggingKey) return;
      e.preventDefault();
      const fromKey = state.draggingKey;
      const overCard = e.target.closest('[data-proj-key][data-proj-pinned="1"]');
      const overGroup = e.target.closest('[data-group-drop]');
      const overDiscGroup = e.target.closest('[data-disc-custom-drop]');
      clearDragHighlights();
      state.draggingKey = null;

      const fromProj = findProjectByKey(fromKey);
      if (!fromProj) return;

      // Case 1: Dropped directly onto another Pinned Project Card/Tile
      if (overCard && overCard.dataset.projKey !== fromKey) {
        const toKey = overCard.dataset.projKey;
        const toProj = findProjectByKey(toKey);
        if (!toProj) return;

        // Same group + already pinned -> pure reorder
        if (fromProj.pinned && (fromProj.groupId || '') === (toProj.groupId || '')) {
          const keys = state.pinnedProjects.map((p) => p.key);
          const fromIdx = keys.indexOf(fromKey);
          const toIdx = keys.indexOf(toKey);
          if (fromIdx !== -1 && toIdx !== -1) {
            keys.splice(fromIdx, 1);
            keys.splice(toIdx, 0, fromKey);
            const res = await apiPost('/api/reorder', { orderedKeys: keys });
            applyServerState(res);
          }
          return;
        }

        // Different group OR dragged from Unpinned -> assign to target card's group & insert before it
        const res = await apiPost('/api/assign-group', {
          key: fromKey,
          groupId: toProj.groupId || '',
          ensurePinned: true,
          beforeKey: toKey,
        });
        applyServerState(res);
        showToast(toProj.groupName ? `📁 Đã chuyển vào "${toProj.groupName}" và ghim` : '📌 Đã chuyển sang Chưa phân nhóm và ghim');
        return;
      }

      // Case 2: Dropped onto a Pinned Group Header / Container
      if (overGroup) {
        const targetGroupId = overGroup.dataset.groupDrop || '';
        const res = await apiPost('/api/assign-group', {
          key: fromKey,
          groupId: targetGroupId,
          ensurePinned: true,
        });
        applyServerState(res);
        const grp = state.groups.find((g) => g.id === targetGroupId);
        showToast(grp ? `📌 Đã đưa vào "${grp.name}" và ghim` : '📌 Đã chuyển sang Chưa phân nhóm và ghim');
        return;
      }

      // Case 3: Dropped onto a Discovered Custom Group Container (group in-place without pinning)
      if (overDiscGroup) {
        const targetGroupId = overDiscGroup.dataset.discCustomDrop || '';
        const res = await apiPost('/api/assign-group', {
          key: fromKey,
          groupId: targetGroupId,
          ensurePinned: false,
        });
        applyServerState(res);
        const grp = state.groups.find((g) => g.id === targetGroupId);
        showToast(grp ? `📁 Đã đưa vào "${grp.name}"` : 'Đã chuyển sang Chưa phân nhóm');
      }
    });

    // ---- Group Manager Modal Events ----
    $('btnCloseGroupModal').addEventListener('click', closeGroupManagerModal);
    $('btnDoneGroupModal').addEventListener('click', closeGroupManagerModal);
    $('groupModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('groupModalBackdrop')) closeGroupManagerModal();
    });
    $('btnCancelEditGroup').addEventListener('click', resetGroupManagerForm);

    $('groupEmojiStrip').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gemoji]');
      if (!btn) return;
      $('inputGroupIcon').value = btn.dataset.gemoji;
    });

    $('groupColorRow').addEventListener('click', (e) => {
      const sw = e.target.closest('[data-gcolor]');
      if (!sw) return;
      state.draftGroupColor = sw.dataset.gcolor;
      syncGroupColorSwatches();
    });

    const submitGroupManagerForm = async () => {
      const name = $('inputGroupName').value.trim();
      const icon = $('inputGroupIcon').value.trim();
      if (!name) {
        showToast('Vui lòng nhập tên nhóm');
        $('inputGroupName').focus();
        return;
      }
      if (state.editingGroupId) {
        const res = await apiPost('/api/group/update', {
          id: state.editingGroupId,
          name,
          icon,
          color: state.draftGroupColor,
        });
        applyServerState(res);
        resetGroupManagerForm();
        showToast('Đã cập nhật thông tin nhóm');
      } else {
        const res = await apiPost('/api/group/create', {
          name,
          icon,
          color: state.draftGroupColor,
        });
        if (!res.ok) {
          showToast(res.error || 'Tạo thất bại');
          return;
        }
        applyServerState(res);
        resetGroupManagerForm();
        showToast(`📁 Đã tạo nhóm "${name}"`);
      }
    };

    $('btnSubmitGroupForm').addEventListener('click', submitGroupManagerForm);
    $('inputGroupName').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitGroupManagerForm();
      }
    });

    const mgrListEl = $('managerGroupList');
    mgrListEl.addEventListener('click', async (e) => {
      const mv = e.target.closest('[data-mgr-move]');
      if (mv) {
        const res = await apiPost('/api/group/move', {
          id: mv.dataset.gid,
          direction: mv.dataset.mgrMove,
        });
        applyServerState(res);
        return;
      }
      const ed = e.target.closest('[data-mgr-edit]');
      if (ed) {
        startEditGroupInModal(ed.dataset.mgrEdit);
        return;
      }
      const del = e.target.closest('[data-mgr-del]');
      if (del) {
        if (state.editingGroupId === del.dataset.mgrDel) resetGroupManagerForm();
        const res = await apiPost('/api/group/delete', { id: del.dataset.mgrDel });
        applyServerState(res);
        showToast('Đã xóa nhóm');
      }
    });

    const clearMgrDragHighlights = () => {
      mgrListEl
        .querySelectorAll('.mgr-insert-before, .mgr-insert-after, .mgr-dragging')
        .forEach((el) =>
          el.classList.remove('mgr-insert-before', 'mgr-insert-after', 'mgr-dragging'),
        );
    };

    mgrListEl.addEventListener('dragstart', (e) => {
      if (e.target.closest('button')) {
        e.preventDefault();
        return;
      }
      const row = e.target.closest('[data-mgr-drag-gid]');
      if (!row) return;
      state.draggingMgrGroupId = row.dataset.mgrDragGid;
      row.classList.add('mgr-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', state.draggingMgrGroupId);
      }
    });

    mgrListEl.addEventListener('dragend', () => {
      clearMgrDragHighlights();
      state.draggingMgrGroupId = null;
    });

    mgrListEl.addEventListener('dragover', (e) => {
      if (!state.draggingMgrGroupId) return;
      const overRow = e.target.closest('[data-mgr-drag-gid]');
      if (!overRow || overRow.dataset.mgrDragGid === state.draggingMgrGroupId) return;
      e.preventDefault();
      mgrListEl
        .querySelectorAll('.mgr-insert-before, .mgr-insert-after')
        .forEach((el) => el.classList.remove('mgr-insert-before', 'mgr-insert-after'));
      const rect = overRow.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      overRow.classList.add(after ? 'mgr-insert-after' : 'mgr-insert-before');
    });

    mgrListEl.addEventListener('drop', async (e) => {
      if (!state.draggingMgrGroupId) return;
      e.preventDefault();
      const fromGid = state.draggingMgrGroupId;
      const overRow = e.target.closest('[data-mgr-drag-gid]');
      clearMgrDragHighlights();
      state.draggingMgrGroupId = null;
      if (!overRow || overRow.dataset.mgrDragGid === fromGid) return;
      const rect = overRow.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      await reorderGroupsOptimistic(fromGid, overRow.dataset.mgrDragGid, after);
    });

    // ---- Studio Modal Events ----
    $('btnCloseIconModal').addEventListener('click', closeIconStudio);
    $('btnCancelIconModal').addEventListener('click', closeIconStudio);
    $('iconModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('iconModalBackdrop')) closeIconStudio();
    });

    $('studioTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (btn) setStudioTab(btn.dataset.tab);
    });

    $('inputAlias').addEventListener('input', (e) => {
      state.draftAlias = e.target.value;
      renderStudioPreview();
    });

    $('inputProjectGroupName').addEventListener('input', (e) => {
      state.draftGroupName = e.target.value;
      renderStudioPreview();
    });

    $('studioGroupPills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-studio-gname]');
      if (!pill) return;
      state.draftGroupName = pill.dataset.studioGname;
      $('inputProjectGroupName').value = state.draftGroupName;
      renderStudioPreview();
    });

    $('svgPickerGrid').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-svg-id]');
      if (!cell) return;
      state.pendingUpload = null;
      state.draftIcon.kind = 'svg';
      state.draftIcon.value = cell.dataset.svgId;
      if (state.draftIcon.style === 'raw') state.draftIcon.style = 'soft';
      renderStudioPreview();
    });

    $('emojiQuickGrid').addEventListener('click', (e) => {
      const cell = e.target.closest('[data-emoji]');
      if (!cell) return;
      state.pendingUpload = null;
      state.draftIcon.kind = 'emoji';
      state.draftIcon.value = cell.dataset.emoji;
      $('inputCustomEmoji').value = cell.dataset.emoji;
      renderStudioPreview();
    });

    $('inputCustomEmoji').addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (!val) return;
      state.pendingUpload = null;
      state.draftIcon.kind = 'emoji';
      state.draftIcon.value = val;
      renderStudioPreview();
    });

    $('fileUploadInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) stageUploadedFile(file);
      e.target.value = '';
    });

    const dropzone = $('uploadDropzone');
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) stageUploadedFile(file);
    });

    window.addEventListener('paste', (e) => {
      if ($('iconModalBackdrop').classList.contains('hidden')) return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            setStudioTab('upload');
            stageUploadedFile(file);
            return;
          }
        }
      }
    });

    $('btnApplySvgCode').addEventListener('click', () => {
      const raw = $('textareaSvgCode').value.trim();
      if (!raw.startsWith('<svg')) {
        showToast('Vui lòng dán mã vector hợp lệ bắt đầu bằng <svg');
        return;
      }
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(raw)}`;
      state.pendingUpload = {
        dataUrl: '',
        svgText: raw,
        extHint: '.svg',
        previewUrl: dataUrl,
      };
      state.draftIcon.kind = 'image';
      state.draftIcon.style = 'raw';
      renderStudioPreview();
      showToast('Đã áp dụng bản xem trước SVG, nhấn "Lưu thay đổi" để lưu');
    });

    $('btnUseRepoLogo').addEventListener('click', () => {
      if (!state.editingProject?.hasRepoLogo) return;
      state.pendingUpload = null;
      state.draftIcon.kind = 'image';
      state.draftIcon.value = 'repo:auto';
      state.draftIcon.style = 'raw';
      renderStudioPreview();
    });

    $('btnUseSmartStack').addEventListener('click', () => {
      state.pendingUpload = null;
      state.draftIcon.kind = 'auto';
      state.draftIcon.value = '';
      state.draftIcon.style = 'soft';
      renderStudioPreview();
    });

    $('styleSegmented').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-style]');
      if (!btn) return;
      state.draftIcon.style = btn.dataset.style;
      renderStudioPreview();
    });

    $('paletteRow').addEventListener('click', (e) => {
      const sw = e.target.closest('[data-color]');
      if (!sw) return;
      state.draftIcon.color = sw.dataset.color;
      renderStudioPreview();
    });

    $('inputCustomHex').addEventListener('input', (e) => {
      state.draftIcon.color = e.target.value;
      renderStudioPreview();
    });

    $('btnResetProjectMeta').addEventListener('click', async () => {
      if (!state.editingProject) return;
      const res = await apiPost('/api/project-meta', {
        key: state.editingProject.key,
        alias: '',
        groupName: '',
        icon: { kind: 'auto', value: '', color: '', style: 'soft' },
      });
      applyServerState(res);
      closeIconStudio();
      showToast('Đã khôi phục biểu tượng mặc định và trạng thái Chưa phân nhóm');
    });

    $('btnSaveIconModal').addEventListener('click', saveIconStudio);

    // ---- Add Manual Project Modal ----
    $('btnAddProject').addEventListener('click', () => {
      $('inputNewFolderPath').value = '';
      $('inputNewAlias').value = '';
      const prefillGroup = state.activeFilter.startsWith('group:')
        ? state.groups.find((g) => g.id === state.activeFilter.slice(6))?.name || ''
        : '';
      $('inputNewGroupName').value = prefillGroup;
      $('addModalBackdrop').classList.remove('hidden');
      setTimeout(() => $('inputNewFolderPath').focus(), 40);
    });

    const closeAdd = () => $('addModalBackdrop').classList.add('hidden');
    $('btnCloseAddModal').addEventListener('click', closeAdd);
    $('btnCancelAddModal').addEventListener('click', closeAdd);
    $('addModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('addModalBackdrop')) closeAdd();
    });

    $('btnConfirmAddModal').addEventListener('click', async () => {
      const folderPath = $('inputNewFolderPath').value.trim();
      if (!folderPath) {
        showToast('Vui lòng nhập đường dẫn dự án cục bộ');
        return;
      }
      const res = await apiPost('/api/add-project', {
        folderPath,
        alias: $('inputNewAlias').value.trim(),
        groupName: $('inputNewGroupName').value.trim(),
        pin: true,
      });
      if (!res.ok) {
        showToast(res.error || 'Thêm thất bại');
        return;
      }
      applyServerState(res);
      closeAdd();
      showToast('📌 Đã thêm và ghim dự án');
    });
  }

  async function refreshState() {
    try {
      const cid = getPaneConversationId();
      const q = cid ? `?conversationId=${encodeURIComponent(cid)}` : '';
      const res = await apiGet(`/api/state${q}`);
      applyServerState(res);
    } catch {
      // silent retry on next poll
    }
  }

  async function bootstrap() {
    syncHostTheme();
    new MutationObserver(syncHostTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    });
    initStaticControls();
    bindEvents();
    await refreshState();
    setInterval(refreshState, 3200);
  }

  bootstrap();
})();

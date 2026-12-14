/**
 * Persistent state, project group manager & custom icon asset store for Project Pinboard (`agy-pin-projects`).
 */

import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';

export function resolveAppDataDir() {
  const raw = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR;
  if (raw) {
    for (let d = raw; d !== dirname(d); d = dirname(d)) {
      if (basename(d) === 'sidecar_data') {
        return dirname(d);
      }
    }
  }
  return join(homedir(), '.gemini', 'antigravity');
}

export const VALID_VIEW_MODES = ['list', 'grid'];
export const VALID_DISCOVERED_GROUP_MODES = ['folder', 'custom', 'flat'];
export const VALID_ICON_KINDS = ['auto', 'svg', 'emoji', 'image'];
export const VALID_ICON_STYLES = ['soft', 'solid', 'raw'];
export const VALID_PALETTES = [
  'indigo',
  'ocean',
  'emerald',
  'amber',
  'orange',
  'rose',
  'violet',
  'cyan',
  'slate',
  'mono',
];

const DEFAULT_GROUP_COLORS = ['indigo', 'violet', 'ocean', 'emerald', 'amber', 'orange', 'rose', 'cyan'];

const DEFAULT_STATE = {
  version: 2,
  settings: {
    viewMode: 'list',
    groupView: true,
    discoveredGroupMode: 'folder',
    showUnpinned: true,
    compactSessions: false,
    autoUseRepoLogo: true,
    maxSessionsPerProject: 5,
  },
  groups: [],
  discoveredGroupOrder: [],
  collapsedDiscoveredGroups: {
    'dgrp:__temp__': true,
  },
  pinnedOrder: [],
  projectMeta: {},
};

const ALLOWED_IMAGE_EXTS = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);

function readJsonSafe(filePath, fallback) {
  try {
    if (!existsSync(filePath)) return fallback;
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  renameSync(tmp, filePath);
}

export function normalizeFolderPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return '';
  let p = rawPath.trim();
  if (!p) return '';
  if (p.startsWith('file://')) {
    try {
      p = decodeURIComponent(new URL(p).pathname);
    } catch {
      p = p.replace(/^file:\/\//, '');
    }
  }
  if (p.startsWith('~/')) {
    p = join(homedir(), p.slice(2));
  }
  p = resolve(p).replace(/\/+$/, '');
  return p || '/';
}

export function makeFolderProjectKey(folderPath) {
  const norm = normalizeFolderPath(folderPath);
  return norm ? `dir:${norm}` : '';
}

function sanitizeColor(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().toLowerCase();
  if (VALID_PALETTES.includes(trimmed)) return trimmed;
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
  return '';
}

function sanitizeIconSpec(raw, prev = {}) {
  if (!raw || typeof raw !== 'object') return prev;
  const next = { ...prev };
  if (typeof raw.kind === 'string' && VALID_ICON_KINDS.includes(raw.kind)) {
    next.kind = raw.kind;
  }
  if (typeof raw.value === 'string') {
    next.value = raw.value.trim().slice(0, 240);
  }
  if (typeof raw.color === 'string') {
    const c = sanitizeColor(raw.color);
    next.color = c || '';
  }
  if (typeof raw.style === 'string' && VALID_ICON_STYLES.includes(raw.style)) {
    next.style = raw.style;
  }
  return next;
}

function makeGroupId(seed = '') {
  const hash = createHash('sha1')
    .update(`${seed}:${Date.now()}:${Math.random()}`)
    .digest('hex')
    .slice(0, 8);
  return `grp_${hash}`;
}

export class PinboardStore {
  constructor(customDataDir = '') {
    this.appDataDir = resolveAppDataDir();
    this.dataDir = customDataDir || join(this.appDataDir, 'plugin_data', 'agy-pin-projects');
    this.stateFile = join(this.dataDir, 'pinboard_state.json');
    this.iconsDir = join(this.dataDir, 'icons');
    mkdirSync(this.iconsDir, { recursive: true });
    this._cache = null;
    this._cacheMtime = 0;
  }

  getState() {
    try {
      if (existsSync(this.stateFile)) {
        const st = statSync(this.stateFile);
        if (this._cache && st.mtimeMs === this._cacheMtime) {
          return this._cache;
        }
        const raw = readJsonSafe(this.stateFile, DEFAULT_STATE);
        const merged = this._normalizeState(raw);
        this._cache = merged;
        this._cacheMtime = st.mtimeMs;
        return merged;
      }
    } catch {
      // fallback below
    }
    const fresh = this._normalizeState(DEFAULT_STATE);
    this._cache = fresh;
    return fresh;
  }

  _normalizeState(raw) {
    const settingsRaw = raw?.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const settings = {
      viewMode: VALID_VIEW_MODES.includes(settingsRaw.viewMode) ? settingsRaw.viewMode : 'list',
      groupView: typeof settingsRaw.groupView === 'boolean' ? settingsRaw.groupView : true,
      discoveredGroupMode: VALID_DISCOVERED_GROUP_MODES.includes(settingsRaw.discoveredGroupMode)
        ? settingsRaw.discoveredGroupMode
        : 'folder',
      showUnpinned: typeof settingsRaw.showUnpinned === 'boolean' ? settingsRaw.showUnpinned : true,
      compactSessions:
        typeof settingsRaw.compactSessions === 'boolean' ? settingsRaw.compactSessions : false,
      autoUseRepoLogo:
        typeof settingsRaw.autoUseRepoLogo === 'boolean' ? settingsRaw.autoUseRepoLogo : true,
      maxSessionsPerProject:
        typeof settingsRaw.maxSessionsPerProject === 'number'
          ? Math.min(12, Math.max(1, Math.round(settingsRaw.maxSessionsPerProject)))
          : 5,
    };

    const discoveredGroupOrder = Array.isArray(raw?.discoveredGroupOrder)
      ? Array.from(
          new Set(raw.discoveredGroupOrder.filter((id) => typeof id === 'string' && id.trim())),
        )
      : [];

    const collapsedDiscoveredGroups = {
      'dgrp:__temp__': true,
    };
    if (raw?.collapsedDiscoveredGroups && typeof raw.collapsedDiscoveredGroups === 'object') {
      for (const [k, val] of Object.entries(raw.collapsedDiscoveredGroups)) {
        if (k && typeof val === 'boolean') {
          collapsedDiscoveredGroups[k] = val;
        }
      }
    }

    const groups = [];
    const groupIds = new Set();
    const groupByNameLower = new Map();

    if (Array.isArray(raw?.groups)) {
      for (const g of raw.groups) {
        if (!g || typeof g !== 'object') continue;
        const id = typeof g.id === 'string' && g.id.trim() ? g.id.trim() : makeGroupId(g.name);
        const name = typeof g.name === 'string' ? g.name.trim().slice(0, 48) : '';
        if (!name || groupIds.has(id)) continue;
        const entry = {
          id,
          name,
          icon: typeof g.icon === 'string' ? g.icon.trim().slice(0, 16) : '',
          color: sanitizeColor(g.color) || DEFAULT_GROUP_COLORS[groups.length % DEFAULT_GROUP_COLORS.length],
          collapsed: Boolean(g.collapsed),
        };
        groups.push(entry);
        groupIds.add(id);
        groupByNameLower.set(name.toLowerCase(), entry);
      }
    }

    const pinnedOrder = Array.isArray(raw?.pinnedOrder)
      ? Array.from(new Set(raw.pinnedOrder.filter((k) => typeof k === 'string' && k.trim())))
      : [];

    const projectMeta = {};
    if (raw?.projectMeta && typeof raw.projectMeta === 'object') {
      for (const [k, v] of Object.entries(raw.projectMeta)) {
        if (!k || !v || typeof v !== 'object') continue;
        const legacyTag = typeof v.tag === 'string' ? v.tag.trim().slice(0, 32) : '';
        let groupId = typeof v.groupId === 'string' ? v.groupId.trim() : '';

        // Auto-migrate v1 `tag` into a proper Group if `groupId` wasn't set yet
        if (!groupId && legacyTag && Number(raw?.version || 1) < 2) {
          let existing = groupByNameLower.get(legacyTag.toLowerCase());
          if (!existing) {
            const migratedId = `grp_${createHash('sha1').update(legacyTag.toLowerCase()).digest('hex').slice(0, 8)}`;
            existing = {
              id: migratedId,
              name: legacyTag,
              icon: '',
              color: DEFAULT_GROUP_COLORS[groups.length % DEFAULT_GROUP_COLORS.length],
              collapsed: false,
            };
            groups.push(existing);
            groupIds.add(existing.id);
            groupByNameLower.set(legacyTag.toLowerCase(), existing);
          }
          groupId = existing.id;
        }

        if (groupId && !groupIds.has(groupId)) {
          groupId = '';
        }

        const matchedGroup = groupId ? groups.find((g) => g.id === groupId) : null;

        projectMeta[k] = {
          alias: typeof v.alias === 'string' ? v.alias.trim().slice(0, 80) : '',
          groupId,
          tag: matchedGroup ? matchedGroup.name : legacyTag,
          notes: typeof v.notes === 'string' ? v.notes.trim().slice(0, 240) : '',
          manualPaths: Array.isArray(v.manualPaths)
            ? v.manualPaths.map(normalizeFolderPath).filter(Boolean)
            : [],
          projectId: typeof v.projectId === 'string' ? v.projectId.trim() : '',
          icon: sanitizeIconSpec(v.icon, {
            kind: 'auto',
            value: '',
            color: '',
            style: 'soft',
          }),
          updatedAt: v.updatedAt || null,
        };
      }
    }

    return {
      version: 2,
      settings,
      groups,
      discoveredGroupOrder,
      collapsedDiscoveredGroups,
      pinnedOrder,
      projectMeta,
    };
  }

  _saveState(next) {
    const normalized = this._normalizeState(next);
    writeJsonAtomic(this.stateFile, normalized);
    try {
      this._cacheMtime = statSync(this.stateFile).mtimeMs;
    } catch {
      this._cacheMtime = Date.now();
    }
    this._cache = normalized;
    return normalized;
  }

  updateSettings(patch = {}) {
    const state = this.getState();
    const nextSettings = { ...state.settings };
    if (typeof patch.viewMode === 'string' && VALID_VIEW_MODES.includes(patch.viewMode)) {
      nextSettings.viewMode = patch.viewMode;
    }
    if (typeof patch.groupView === 'boolean') {
      nextSettings.groupView = patch.groupView;
    }
    if (
      typeof patch.discoveredGroupMode === 'string' &&
      VALID_DISCOVERED_GROUP_MODES.includes(patch.discoveredGroupMode)
    ) {
      nextSettings.discoveredGroupMode = patch.discoveredGroupMode;
    }
    if (typeof patch.showUnpinned === 'boolean') {
      nextSettings.showUnpinned = patch.showUnpinned;
    }
    if (typeof patch.compactSessions === 'boolean') {
      nextSettings.compactSessions = patch.compactSessions;
    }
    if (typeof patch.autoUseRepoLogo === 'boolean') {
      nextSettings.autoUseRepoLogo = patch.autoUseRepoLogo;
    }
    if (typeof patch.maxSessionsPerProject === 'number') {
      nextSettings.maxSessionsPerProject = Math.min(
        12,
        Math.max(1, Math.round(patch.maxSessionsPerProject)),
      );
    }
    return this._saveState({ ...state, settings: nextSettings }).settings;
  }

  setDiscoveredGroupCollapsed(dgrpId, collapsed) {
    const id = String(dgrpId || '').trim();
    if (!id) return this.getState();
    const state = this.getState();
    const nextMap = { ...state.collapsedDiscoveredGroups, [id]: Boolean(collapsed) };
    return this._saveState({ ...state, collapsedDiscoveredGroups: nextMap });
  }

  setAllDiscoveredGroupsCollapsed(ids = [], collapsed = true) {
    const state = this.getState();
    const nextMap = { ...state.collapsedDiscoveredGroups };
    for (const id of ids) {
      if (typeof id === 'string' && id.trim()) {
        nextMap[id.trim()] = Boolean(collapsed);
      }
    }
    return this._saveState({ ...state, collapsedDiscoveredGroups: nextMap });
  }

  reorderDiscoveredGroups(orderedIds = []) {
    if (!Array.isArray(orderedIds)) return this.getState();
    const state = this.getState();
    const clean = Array.from(
      new Set(orderedIds.map((id) => String(id || '').trim()).filter(Boolean)),
    );
    for (const oldId of state.discoveredGroupOrder) {
      if (!clean.includes(oldId)) clean.push(oldId);
    }
    return this._saveState({ ...state, discoveredGroupOrder: clean });
  }

  pinBatchIntoGroup({ keys = [], groupName = '', color = '', icon = '' }) {
    const cleanKeys = Array.isArray(keys)
      ? keys.map((k) => String(k || '').trim()).filter(Boolean)
      : [];
    if (cleanKeys.length === 0) return this.getState();
    const grp = groupName ? this.ensureGroupByName(groupName, { color, icon }) : null;
    for (const key of cleanKeys) {
      this.assignProjectGroup(key, grp ? grp.id : '', { ensurePinned: true });
    }
    return this.getState();
  }

  // ---- Group Management CRUD ----

  ensureGroupByName(name, opts = {}) {
    const cleanName = String(name || '').trim().slice(0, 48);
    if (!cleanName) return null;
    const state = this.getState();
    const existing = state.groups.find((g) => g.name.toLowerCase() === cleanName.toLowerCase());
    if (existing) {
      if (opts.color || opts.icon !== undefined) {
        return this.updateGroup(existing.id, opts);
      }
      return existing;
    }
    return this.createGroup({
      name: cleanName,
      color: opts.color || '',
      icon: opts.icon || '',
    });
  }

  createGroup({ name, color = '', icon = '' }) {
    const cleanName = String(name || '').trim().slice(0, 48);
    if (!cleanName) {
      throw new Error('Tên nhóm không được để trống');
    }
    const state = this.getState();
    const dup = state.groups.find((g) => g.name.toLowerCase() === cleanName.toLowerCase());
    if (dup) return dup;

    const newGroup = {
      id: makeGroupId(cleanName),
      name: cleanName,
      icon: typeof icon === 'string' ? icon.trim().slice(0, 16) : '',
      color: sanitizeColor(color) || DEFAULT_GROUP_COLORS[state.groups.length % DEFAULT_GROUP_COLORS.length],
      collapsed: false,
    };
    const nextState = this._saveState({
      ...state,
      groups: [...state.groups, newGroup],
    });
    return nextState.groups.find((g) => g.id === newGroup.id) || newGroup;
  }

  updateGroup(groupId, patch = {}) {
    const id = String(groupId || '').trim();
    if (!id) return null;
    const state = this.getState();
    const idx = state.groups.findIndex((g) => g.id === id);
    if (idx === -1) return null;

    const curr = state.groups[idx];
    const nextName =
      typeof patch.name === 'string' && patch.name.trim()
        ? patch.name.trim().slice(0, 48)
        : curr.name;

    const updated = {
      ...curr,
      name: nextName,
      icon: typeof patch.icon === 'string' ? patch.icon.trim().slice(0, 16) : curr.icon,
      color:
        typeof patch.color === 'string' && sanitizeColor(patch.color)
          ? sanitizeColor(patch.color)
          : curr.color,
      collapsed: typeof patch.collapsed === 'boolean' ? patch.collapsed : curr.collapsed,
    };

    const nextGroups = [...state.groups];
    nextGroups[idx] = updated;

    // Keep legacy `tag` field synchronized with group name
    const nextMeta = { ...state.projectMeta };
    for (const [k, meta] of Object.entries(nextMeta)) {
      if (meta.groupId === id) {
        nextMeta[k] = { ...meta, tag: nextName };
      }
    }

    this._saveState({ ...state, groups: nextGroups, projectMeta: nextMeta });
    return updated;
  }

  setAllGroupsCollapsed(collapsed) {
    const state = this.getState();
    const nextGroups = state.groups.map((g) => ({ ...g, collapsed: Boolean(collapsed) }));
    return this._saveState({ ...state, groups: nextGroups });
  }

  moveGroup(groupId, direction) {
    const id = String(groupId || '').trim();
    const state = this.getState();
    const list = [...state.groups];
    const idx = list.findIndex((g) => g.id === id);
    if (idx === -1) return state;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= list.length) return state;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    return this._saveState({ ...state, groups: list });
  }

  reorderGroups(orderedIds = []) {
    if (!Array.isArray(orderedIds)) return this.getState();
    const state = this.getState();
    const byId = new Map(state.groups.map((g) => [g.id, g]));
    const nextGroups = [];
    for (const rawId of orderedIds) {
      const id = String(rawId || '').trim();
      if (byId.has(id)) {
        nextGroups.push(byId.get(id));
        byId.delete(id);
      }
    }
    for (const rem of byId.values()) {
      nextGroups.push(rem);
    }
    return this._saveState({ ...state, groups: nextGroups });
  }

  deleteGroup(groupId, { unpinProjects = false } = {}) {
    const id = String(groupId || '').trim();
    if (!id) return this.getState();
    const state = this.getState();
    const nextGroups = state.groups.filter((g) => g.id !== id);
    const removedKeys = new Set();
    const nextMeta = { ...state.projectMeta };

    for (const [k, meta] of Object.entries(nextMeta)) {
      if (meta.groupId === id) {
        removedKeys.add(k);
        nextMeta[k] = { ...meta, groupId: '', tag: '' };
      }
    }

    const nextPinned = unpinProjects
      ? state.pinnedOrder.filter((k) => !removedKeys.has(k))
      : state.pinnedOrder;

    return this._saveState({
      ...state,
      groups: nextGroups,
      pinnedOrder: nextPinned,
      projectMeta: nextMeta,
    });
  }

  assignProjectGroup(projectKey, groupId = '', { ensurePinned = false, beforeKey = '' } = {}) {
    const key = String(projectKey || '').trim();
    if (!key) return this.getState();

    let state = this.getState();
    const cleanGroupId =
      groupId && state.groups.some((g) => g.id === groupId) ? String(groupId) : '';
    const groupObj = cleanGroupId ? state.groups.find((g) => g.id === cleanGroupId) : null;

    this.updateProjectMeta(key, {
      groupId: cleanGroupId,
      tag: groupObj ? groupObj.name : '',
    });

    state = this.getState();
    let pinned = [...state.pinnedOrder];
    const wasPinned = pinned.includes(key);

    if (ensurePinned || wasPinned) {
      pinned = pinned.filter((k) => k !== key);
      if (beforeKey && pinned.includes(beforeKey)) {
        const targetIdx = pinned.indexOf(beforeKey);
        pinned.splice(targetIdx, 0, key);
      } else {
        pinned.push(key);
      }
      state = this._saveState({ ...state, pinnedOrder: pinned });
    }

    return state;
  }

  // ---- Pinning & Ordering ----

  setPinned(projectKey, pinned, position = 'end') {
    const key = String(projectKey || '').trim();
    if (!key) return this.getState();
    const state = this.getState();
    const list = state.pinnedOrder.filter((k) => k !== key);
    if (pinned) {
      if (position === 'top' || position === 'start') {
        list.unshift(key);
      } else {
        list.push(key);
      }
    }
    return this._saveState({ ...state, pinnedOrder: list });
  }

  reorderPinned(orderedKeys = []) {
    if (!Array.isArray(orderedKeys)) return this.getState();
    const state = this.getState();
    const existingSet = new Set(state.pinnedOrder);
    const nextOrder = [];
    for (const k of orderedKeys) {
      const clean = String(k || '').trim();
      if (clean && existingSet.has(clean) && !nextOrder.includes(clean)) {
        nextOrder.push(clean);
      }
    }
    for (const k of state.pinnedOrder) {
      if (!nextOrder.includes(k)) {
        nextOrder.push(k);
      }
    }
    return this._saveState({ ...state, pinnedOrder: nextOrder });
  }

  movePinned(projectKey, direction) {
    const key = String(projectKey || '').trim();
    const state = this.getState();
    const list = [...state.pinnedOrder];
    const idx = list.indexOf(key);
    if (idx === -1) return state;

    // When groupView is enabled, move within the same group!
    if (state.settings.groupView) {
      const targetGroupId = state.projectMeta[key]?.groupId || '';
      const sameGroupIndices = list
        .map((k, i) => ((state.projectMeta[k]?.groupId || '') === targetGroupId ? i : -1))
        .filter((i) => i !== -1);
      const posInGroup = sameGroupIndices.indexOf(idx);
      const swapPosInGroup = direction === 'up' ? posInGroup - 1 : posInGroup + 1;
      if (posInGroup !== -1 && swapPosInGroup >= 0 && swapPosInGroup < sameGroupIndices.length) {
        const swapGlobalIdx = sameGroupIndices[swapPosInGroup];
        [list[idx], list[swapGlobalIdx]] = [list[swapGlobalIdx], list[idx]];
        return this._saveState({ ...state, pinnedOrder: list });
      }
      return state;
    }

    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= list.length) return state;
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
    return this._saveState({ ...state, pinnedOrder: list });
  }

  updateProjectMeta(projectKey, patch = {}) {
    const key = String(projectKey || '').trim();
    if (!key) return null;

    // If caller provides a `groupName` string, create/find that group first
    if (typeof patch.groupName === 'string') {
      const gName = patch.groupName.trim();
      if (gName) {
        const grp = this.ensureGroupByName(gName);
        patch = { ...patch, groupId: grp ? grp.id : '', tag: grp ? grp.name : '' };
      } else {
        patch = { ...patch, groupId: '', tag: '' };
      }
    }

    const state = this.getState();
    const prev = state.projectMeta[key] || {
      alias: '',
      groupId: '',
      tag: '',
      notes: '',
      manualPaths: [],
      projectId: '',
      icon: { kind: 'auto', value: '', color: '', style: 'soft' },
    };

    let nextGroupId = prev.groupId || '';
    if (typeof patch.groupId === 'string') {
      nextGroupId =
        patch.groupId && state.groups.some((g) => g.id === patch.groupId) ? patch.groupId : '';
    }
    const groupObj = nextGroupId ? state.groups.find((g) => g.id === nextGroupId) : null;

    let nextTag = prev.tag || '';
    if (groupObj) {
      nextTag = groupObj.name;
    } else if (typeof patch.groupId === 'string' && !nextGroupId) {
      nextTag = typeof patch.tag === 'string' ? patch.tag.trim().slice(0, 32) : '';
    } else if (typeof patch.tag === 'string') {
      nextTag = patch.tag.trim().slice(0, 32);
    }

    const nextEntry = {
      ...prev,
      alias: typeof patch.alias === 'string' ? patch.alias.trim().slice(0, 80) : prev.alias,
      groupId: nextGroupId,
      tag: nextTag,
      notes: typeof patch.notes === 'string' ? patch.notes.trim().slice(0, 240) : prev.notes,
      projectId:
        typeof patch.projectId === 'string' && patch.projectId.trim()
          ? patch.projectId.trim()
          : prev.projectId,
      manualPaths: Array.isArray(patch.manualPaths)
        ? patch.manualPaths.map(normalizeFolderPath).filter(Boolean)
        : prev.manualPaths,
      icon: patch.icon ? sanitizeIconSpec(patch.icon, prev.icon) : prev.icon,
      updatedAt: new Date().toISOString(),
    };

    const nextMeta = { ...state.projectMeta, [key]: nextEntry };
    this._saveState({ ...state, projectMeta: nextMeta });
    return nextEntry;
  }

  addManualProject({
    folderPath,
    alias = '',
    groupId = '',
    groupName = '',
    tag = '',
    pin = true,
    icon = null,
  }) {
    const norm = normalizeFolderPath(folderPath);
    if (!norm) {
      throw new Error('Vui lòng nhập đường dẫn thư mục dự án cục bộ hợp lệ');
    }
    const key = makeFolderProjectKey(norm);
    const state = this.getState();
    const prev = state.projectMeta[key] || {};
    const mergedPaths = Array.from(new Set([norm, ...(prev.manualPaths || [])]));

    const patch = {
      alias: alias || prev.alias || '',
      manualPaths: mergedPaths,
      ...(icon ? { icon } : {}),
    };

    if (groupName) {
      patch.groupName = groupName;
    } else if (groupId) {
      patch.groupId = groupId;
    } else if (tag) {
      patch.groupName = tag;
    }

    this.updateProjectMeta(key, patch);
    if (pin) {
      this.setPinned(key, true, 'top');
    }
    return key;
  }

  removeManualProject(projectKey) {
    const key = String(projectKey || '').trim();
    if (!key) return this.getState();
    const state = this.getState();
    const nextOrder = state.pinnedOrder.filter((k) => k !== key);
    const nextMeta = { ...state.projectMeta };
    const oldIcon = nextMeta[key]?.icon;
    if (oldIcon?.kind === 'image' && oldIcon.value && !oldIcon.value.startsWith('repo:')) {
      this.deleteUploadedIcon(oldIcon.value);
    }
    delete nextMeta[key];
    return this._saveState({ ...state, pinnedOrder: nextOrder, projectMeta: nextMeta });
  }

  saveCustomIconAsset({ projectKey, dataUrl = '', svgText = '', extHint = '' }) {
    const keyHash = createHash('sha1')
      .update(String(projectKey || 'icon'))
      .digest('hex')
      .slice(0, 12);
    const stamp = Date.now().toString(36);

    if (svgText && svgText.trim().startsWith('<svg')) {
      const cleaned = svgText.trim();
      if (cleaned.length > 512 * 1024) {
        throw new Error('Kích thước biểu tượng SVG không được vượt quá 512KB');
      }
      const fileName = `${keyHash}_${stamp}.svg`;
      this._cleanupKeyIcons(keyHash);
      writeFileSync(join(this.iconsDir, fileName), cleaned, 'utf8');
      return fileName;
    }

    const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(
      String(dataUrl || '').trim(),
    );
    if (!match) {
      throw new Error('Định dạng ảnh không được hỗ trợ, vui lòng tải lên SVG / PNG / JPG / WebP / GIF / ICO');
    }
    const mimeSub = match[1].toLowerCase();
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 2 * 1024 * 1024) {
      throw new Error('Tệp biểu tượng tải lên không được vượt quá 2MB');
    }

    let ext = extname(extHint || '').toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      if (mimeSub.includes('svg')) ext = '.svg';
      else if (mimeSub.includes('png')) ext = '.png';
      else if (mimeSub.includes('webp')) ext = '.webp';
      else if (mimeSub.includes('gif')) ext = '.gif';
      else if (mimeSub.includes('icon') || mimeSub.includes('ico')) ext = '.ico';
      else ext = '.jpg';
    }

    const fileName = `${keyHash}_${stamp}${ext}`;
    this._cleanupKeyIcons(keyHash);
    writeFileSync(join(this.iconsDir, fileName), buf);
    return fileName;
  }

  _cleanupKeyIcons(prefix) {
    try {
      for (const f of readdirSync(this.iconsDir)) {
        if (f.startsWith(`${prefix}_`)) {
          rmSync(join(this.iconsDir, f), { force: true });
        }
      }
    } catch {
      // ignore
    }
  }

  deleteUploadedIcon(fileName) {
    const safe = basename(String(fileName || ''));
    if (!safe) return;
    try {
      rmSync(join(this.iconsDir, safe), { force: true });
    } catch {
      // ignore
    }
  }

  readUploadedIcon(fileName) {
    const safe = basename(String(fileName || ''));
    if (!safe) return null;
    const full = join(this.iconsDir, safe);
    if (!existsSync(full)) return null;
    const ext = extname(safe).toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) return null;
    const mimeMap = {
      '.svg': 'image/svg+xml; charset=utf-8',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.ico': 'image/x-icon',
    };
    return {
      buffer: readFileSync(full),
      contentType: mimeMap[ext] || 'application/octet-stream',
    };
  }
}

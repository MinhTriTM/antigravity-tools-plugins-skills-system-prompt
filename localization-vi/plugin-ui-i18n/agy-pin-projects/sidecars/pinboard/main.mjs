/**
 * Project Pinboard (`agy-pin-projects`) Sidecar Server for Antigravity 2.0 Desktop.
 *
 * Serves both `SIDECAR_UI_ENTRYPOINT_AUX_PANE` (`/`) and `SIDECAR_UI_ENTRYPOINT_SIDEBAR` (`/?view=sidebar`).
 */

import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Response, SidecarApp } from 'sidecar_sdk';
import { ProjectScanner, resolveSafeRepoLogo } from './scanner.mjs';
import { PinboardStore, normalizeFolderPath } from './store.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_DIR = join(__dirname, 'web');

const store = new PinboardStore();
const scanner = new ProjectScanner(store.appDataDir);

function loadIndexHtml() {
  let html = readFileSync(join(WEB_DIR, 'index.html'), 'utf8');
  if (!html.includes('/preload.js')) {
    html = html.replace('</head>', '  <script src="/preload.js"></script>\n</head>');
  }
  return html;
}

function buildFullPayload(activeConvId = '') {
  const storeState = store.getState();
  const scanned = scanner.scanProjects(storeState, activeConvId);
  return {
    ok: true,
    settings: storeState.settings,
    activeConversationId: activeConvId,
    ...scanned,
  };
}

function findProjectPrimaryPath(projectKey) {
  if (!projectKey) return '';
  if (projectKey.startsWith('dir:')) {
    return projectKey.slice(4);
  }
  if (projectKey.startsWith('dirs:')) {
    return projectKey.slice(5).split('|')[0] || '';
  }
  const storeState = store.getState();
  const scanned = scanner.scanProjects(storeState, '');
  const match = [...scanned.pinnedProjects, ...scanned.unpinnedProjects].find(
    (p) => p.key === projectKey,
  );
  return match?.primaryPath || '';
}

const app = new SidecarApp();

app.page('/', () => {
  return new Response(loadIndexHtml(), {
    contentType: 'text/html; charset=utf-8',
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  });
});

app.api(
  '/styles.css',
  () =>
    new Response(readFileSync(join(WEB_DIR, 'styles.css'), 'utf8'), {
      contentType: 'text/css; charset=utf-8',
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    }),
  'GET',
);

app.api(
  '/app.js',
  () =>
    new Response(readFileSync(join(WEB_DIR, 'app.js'), 'utf8'), {
      contentType: 'application/javascript; charset=utf-8',
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    }),
  'GET',
);

app.api(
  '/api/state',
  (data) => {
    const convId =
      (typeof data?.conversationId === 'string' && data.conversationId.trim()) ||
      app.config?.conversationId ||
      '';
    return buildFullPayload(convId);
  },
  'GET',
);

app.api(
  '/api/settings',
  (data) => {
    store.updateSettings(data || {});
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/pin',
  (data) => {
    const key = String(data?.key || '').trim();
    const pinned = Boolean(data?.pinned);
    const position = data?.position === 'top' ? 'top' : 'end';
    if (!key) return { ok: false, error: 'Thiếu mã định danh dự án (key)' };
    if (pinned && typeof data?.groupId === 'string') {
      store.assignProjectGroup(key, data.groupId, { ensurePinned: true });
    } else {
      store.setPinned(key, pinned, position);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/reorder',
  (data) => {
    if (Array.isArray(data?.orderedKeys)) {
      store.reorderPinned(data.orderedKeys);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/move',
  (data) => {
    const key = String(data?.key || '').trim();
    const direction = data?.direction === 'up' ? 'up' : 'down';
    if (key) {
      store.movePinned(key, direction);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/project-meta',
  (data) => {
    const key = String(data?.key || '').trim();
    if (!key) return { ok: false, error: 'Thiếu mã định danh dự án (key)' };
    store.updateProjectMeta(key, {
      alias: data?.alias,
      groupId: data?.groupId,
      groupName: data?.groupName,
      tag: data?.tag,
      notes: data?.notes,
      icon: data?.icon,
    });
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

// ---- Project Group CRUD & Cross-Group Drag Assignment ----

app.api(
  '/api/group/create',
  (data) => {
    try {
      const group = store.createGroup({
        name: data?.name || '',
        color: data?.color || '',
        icon: data?.icon || '',
      });
      return {
        ...buildFullPayload(String(data?.conversationId || '')),
        createdGroup: group,
      };
    } catch (err) {
      return { ok: false, error: err?.message || 'Tạo nhóm thất bại' };
    }
  },
  'POST',
);

app.api(
  '/api/group/update',
  (data) => {
    const id = String(data?.id || '').trim();
    if (!id) return { ok: false, error: 'Thiếu ID nhóm' };
    store.updateGroup(id, {
      name: data?.name,
      color: data?.color,
      icon: data?.icon,
      collapsed: data?.collapsed,
    });
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/group/move',
  (data) => {
    const id = String(data?.id || '').trim();
    const direction = data?.direction === 'up' ? 'up' : 'down';
    if (id) {
      store.moveGroup(id, direction);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/group/reorder',
  (data) => {
    if (Array.isArray(data?.orderedIds)) {
      store.reorderGroups(data.orderedIds);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/group/delete',
  (data) => {
    const id = String(data?.id || '').trim();
    if (id) {
      store.deleteGroup(id, { unpinProjects: Boolean(data?.unpinProjects) });
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/group/collapse-all',
  (data) => {
    store.setAllGroupsCollapsed(Boolean(data?.collapsed));
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/assign-group',
  (data) => {
    const key = String(data?.key || '').trim();
    if (!key) return { ok: false, error: 'Thiếu mã định danh dự án (key)' };

    let targetGroupId = typeof data?.groupId === 'string' ? data.groupId.trim() : '';
    if (!targetGroupId && typeof data?.groupName === 'string' && data.groupName.trim()) {
      const grp = store.ensureGroupByName(data.groupName.trim(), {
        color: data?.groupColor || '',
        icon: data?.groupIcon || '',
      });
      targetGroupId = grp ? grp.id : '';
    }

    store.assignProjectGroup(key, targetGroupId, {
      ensurePinned: Boolean(data?.ensurePinned),
      beforeKey: typeof data?.beforeKey === 'string' ? data.beforeKey : '',
    });
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/discovered-group/collapse',
  (data) => {
    const id = String(data?.id || '').trim();
    if (id) {
      store.setDiscoveredGroupCollapsed(id, Boolean(data?.collapsed));
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/discovered-group/collapse-all',
  (data) => {
    if (Array.isArray(data?.ids)) {
      store.setAllDiscoveredGroupsCollapsed(data.ids, Boolean(data?.collapsed));
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/discovered-group/reorder',
  (data) => {
    if (Array.isArray(data?.orderedIds)) {
      store.reorderDiscoveredGroups(data.orderedIds);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/discovered-group/pin-all',
  (data) => {
    store.pinBatchIntoGroup({
      keys: Array.isArray(data?.keys) ? data.keys : [],
      groupName: typeof data?.groupName === 'string' ? data.groupName : '',
      color: typeof data?.color === 'string' ? data.color : '',
      icon: typeof data?.icon === 'string' ? data.icon : '',
    });
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

// ---- Icon Upload & Local Project Actions ----

app.api(
  '/api/upload-icon',
  (data) => {
    try {
      const key = String(data?.key || '').trim();
      if (!key) return { ok: false, error: 'Thiếu mã định danh dự án (key)' };
      const fileName = store.saveCustomIconAsset({
        projectKey: key,
        dataUrl: data?.dataUrl || '',
        svgText: data?.svgText || '',
        extHint: data?.extHint || '',
      });
      store.updateProjectMeta(key, {
        icon: {
          kind: 'image',
          value: fileName,
          color: typeof data?.color === 'string' ? data.color : undefined,
          style: typeof data?.style === 'string' ? data.style : 'raw',
        },
      });
      return buildFullPayload(String(data?.conversationId || ''));
    } catch (err) {
      return { ok: false, error: err?.message || 'Tải lên biểu tượng thất bại' };
    }
  },
  'POST',
);

app.api(
  '/api/add-project',
  (data) => {
    try {
      const key = store.addManualProject({
        folderPath: data?.folderPath || '',
        alias: data?.alias || '',
        groupId: data?.groupId || '',
        groupName: data?.groupName || '',
        tag: data?.tag || '',
        pin: data?.pin !== false,
        icon: data?.icon || null,
      });
      return {
        ...buildFullPayload(String(data?.conversationId || '')),
        addedKey: key,
      };
    } catch (err) {
      return { ok: false, error: err?.message || 'Thêm dự án thất bại' };
    }
  },
  'POST',
);

app.api(
  '/api/remove-project',
  (data) => {
    const key = String(data?.key || '').trim();
    if (key) {
      store.removeManualProject(key);
    }
    return buildFullPayload(String(data?.conversationId || ''));
  },
  'POST',
);

app.api(
  '/api/open-local',
  (data) => {
    const rawPath = normalizeFolderPath(data?.path || '');
    if (!rawPath || !existsSync(rawPath)) {
      return { ok: false, error: 'Thư mục cục bộ không tồn tại' };
    }
    if (process.platform === 'darwin') {
      const target = data?.target === 'terminal' ? 'terminal' : 'finder';
      const args = target === 'terminal' ? ['-a', 'Terminal', rawPath] : [rawPath];
      try {
        const child = spawn('/usr/bin/open', args, {
          detached: true,
          stdio: 'ignore',
        });
        child.unref();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Không thể mở thư mục' };
      }
    }
    return { ok: false, error: 'Hệ điều hành hiện tại chưa hỗ trợ mở trực tiếp' };
  },
  'POST',
);

app.api(
  '/api/icon',
  (data) => {
    const file = String(data?.file || '').trim();
    const asset = store.readUploadedIcon(file);
    if (!asset) {
      return new Response('Not Found', { status: 404, contentType: 'text/plain' });
    }
    return new Response(asset.buffer, {
      contentType: asset.contentType,
      headers: { 'Cache-Control': 'public, max-age=86400' },
    });
  },
  'GET',
);

app.api(
  '/api/repo-logo',
  (data) => {
    const key = String(data?.key || '').trim();
    const folder = findProjectPrimaryPath(key);
    const logo = resolveSafeRepoLogo(folder);
    if (!logo) {
      return new Response('Not Found', { status: 404, contentType: 'text/plain' });
    }
    return new Response(logo.buffer, {
      contentType: logo.contentType,
      headers: { 'Cache-Control': 'no-cache' },
    });
  },
  'GET',
);

await app.run();

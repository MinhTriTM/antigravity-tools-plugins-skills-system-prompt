(() => {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const $ = (id) => document.getElementById(id);

  function getSidecarFetch() {
    return window.sidecar?.fetch ? window.sidecar.fetch.bind(window.sidecar) : window.fetch.bind(window);
  }

  function getPaneConversationId() {
    return (window.sidecar?.conversationId || urlParams.get('conversationId') || '').trim();
  }

  async function apiGet(path) {
    const f = getSidecarFetch();
    const res = await f(path, { method: 'GET' });
    if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
    return res.json();
  }

  async function apiPost(path, body = {}) {
    const f = getSidecarFetch();
    const res = await f(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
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

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function copyText(text, okMsg = 'Đã sao chép vào khay nhớ tạm') {
    try {
      await navigator.clipboard.writeText(String(text ?? ''));
      showToast(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = String(text ?? '');
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
    }
  }

  // ---- Application State ----
  const state = {
    activeMainTab: 'builder',
    activeReqTab: 'params',
    activeResTab: 'body',
    bodyViewMode: 'tree', // 'tree' | 'pretty' | 'raw'
    reqEditorCollapsed: false,
    settings: {},
    environments: [],
    collections: [],
    history: [],
    sniffer: null,
    selectedConv: 'auto',
    modalEditingEnvId: null,
    modalEnvVars: [],
    lastBridgeSeq: null,
    lastSnifferMtime: 0,
    sending: false,
    activeStreamId: null,
    streamPollTimer: null,
    streamEvents: [],
    streamAggText: '',
    currentRequest: {
      id: '',
      name: '',
      folder: '',
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/todos/1',
      params: [{ key: '', value: '', enabled: true }],
      headers: [{ key: 'Accept', value: 'application/json', enabled: true }],
      auth: {
        type: 'none',
        bearerToken: '',
        basicUsername: '',
        basicPassword: '',
        apiKeyName: 'X-API-Key',
        apiKeyValue: '',
        apiKeyIn: 'header',
      },
      body: {
        mode: 'none',
        raw: '',
        form: [{ key: '', value: '', enabled: true }],
      },
      stream: false,
    },
    currentResponse: null,
    currentBenchmark: null,
    toastTimer: null,
  };

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ---- Tab Switching ----
  function switchMainTab(tab) {
    state.activeMainTab = tab;
    document.querySelectorAll('.main-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-view').forEach((view) => {
      view.classList.toggle('active', view.id === `tab-${tab}`);
    });
  }

  function switchReqTab(tab) {
    state.activeReqTab = tab;
    document.querySelectorAll('[data-reqtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.reqtab === tab);
    });
    document.querySelectorAll('.req-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.id === `reqtab-${tab}`);
    });
  }

  function switchResTab(tab) {
    state.activeResTab = tab;
    document.querySelectorAll('[data-restab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.restab === tab);
    });
    document.querySelectorAll('.res-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.id === `restab-${tab}`);
    });
  }

  // ---- Request Form Rendering ----
  function ensureEditableRows(list) {
    const arr = Array.isArray(list) ? list.map((x) => ({ ...x })) : [];
    if (arr.length === 0) arr.push({ key: '', value: '', enabled: true });
    return arr;
  }

  function loadRequestIntoEditor(spec, toastMessage = '') {
    const req = structuredClone(spec || {});
    state.currentRequest = {
      id: req.id || '',
      name: req.name || '',
      folder: req.folder || '',
      method: req.method || 'GET',
      url: req.url || '',
      params: ensureEditableRows(req.params),
      headers: ensureEditableRows(req.headers),
      auth: {
        type: req.auth?.type || 'none',
        bearerToken: req.auth?.bearerToken || '',
        basicUsername: req.auth?.basicUsername || '',
        basicPassword: req.auth?.basicPassword || '',
        apiKeyName: req.auth?.apiKeyName || 'X-API-Key',
        apiKeyValue: req.auth?.apiKeyValue || '',
        apiKeyIn: req.auth?.apiKeyIn || 'header',
      },
      body: {
        mode: req.body?.mode || 'none',
        raw: req.body?.raw || '',
        form: ensureEditableRows(req.body?.form),
      },
      stream: Boolean(req.stream),
    };
    renderRequestEditor();
    if (toastMessage) showToast(toastMessage);
  }

  function renderKvList(containerId, list, onChange) {
    const container = $(containerId);
    container.innerHTML = '';
    list.forEach((row, idx) => {
      const div = document.createElement('div');
      div.className = 'kv-row';
      div.innerHTML = `
        <input type="checkbox" ${row.enabled !== false ? 'checked' : ''} aria-label="Bật" />
        <input type="text" class="kv-input kv-k" placeholder="Key" value="${escapeHtml(row.key)}" spellcheck="false" />
        <input type="text" class="kv-input kv-v" placeholder="Value (hỗ trợ {{VAR}})" value="${escapeHtml(row.value)}" spellcheck="false" />
        <button type="button" class="kv-del" title="Xóa">✕</button>
      `;
      const [chk, kIn, vIn, delBtn] = div.children;
      chk.addEventListener('change', () => {
        row.enabled = chk.checked;
        onChange();
      });
      kIn.addEventListener('input', () => {
        row.key = kIn.value;
        onChange();
      });
      vIn.addEventListener('input', () => {
        row.value = vIn.value;
        onChange();
      });
      delBtn.addEventListener('click', () => {
        list.splice(idx, 1);
        if (!list.length) list.push({ key: '', value: '', enabled: true });
        renderKvList(containerId, list, onChange);
        onChange();
      });
      container.appendChild(div);
    });
  }

  function renderAuthFields() {
    const auth = state.currentRequest.auth;
    $('auth-type').value = auth.type;
    const wrap = $('auth-fields');
    if (auth.type === 'none') {
      wrap.innerHTML = '<div class="muted-hint">Không tự động đính kèm header xác thực (có thể cấu hình thủ công trong mục Headers).</div>';
    } else if (auth.type === 'bearer') {
      wrap.innerHTML = `
        <input id="auth-bearer-input" type="text" class="kv-input" placeholder="Nhập Token hoặc {{TOKEN}}" value="${escapeHtml(auth.bearerToken)}" spellcheck="false" />
      `;
      $('auth-bearer-input').addEventListener('input', (e) => {
        auth.bearerToken = e.target.value;
        updateRequestBadges();
      });
    } else if (auth.type === 'basic') {
      wrap.innerHTML = `
        <input id="auth-basic-u" type="text" class="kv-input" placeholder="Username" value="${escapeHtml(auth.basicUsername)}" spellcheck="false" />
        <input id="auth-basic-p" type="password" class="kv-input" placeholder="Password" value="${escapeHtml(auth.basicPassword)}" />
      `;
      $('auth-basic-u').addEventListener('input', (e) => { auth.basicUsername = e.target.value; updateRequestBadges(); });
      $('auth-basic-p').addEventListener('input', (e) => { auth.basicPassword = e.target.value; updateRequestBadges(); });
    } else if (auth.type === 'apikey') {
      wrap.innerHTML = `
        <div class="url-row">
          <input id="auth-ak-name" type="text" class="kv-input flex-1" placeholder="Tên Header/Query (vd: X-API-Key)" value="${escapeHtml(auth.apiKeyName)}" />
          <select id="auth-ak-in" class="select-sm">
            <option value="header" ${auth.apiKeyIn === 'header' ? 'selected' : ''}>Header</option>
            <option value="query" ${auth.apiKeyIn === 'query' ? 'selected' : ''}>Query</option>
          </select>
        </div>
        <input id="auth-ak-val" type="text" class="kv-input" placeholder="Giá trị API Key hoặc {{API_KEY}}" value="${escapeHtml(auth.apiKeyValue)}" spellcheck="false" />
      `;
      $('auth-ak-name').addEventListener('input', (e) => { auth.apiKeyName = e.target.value; });
      $('auth-ak-in').addEventListener('change', (e) => { auth.apiKeyIn = e.target.value; });
      $('auth-ak-val').addEventListener('input', (e) => { auth.apiKeyValue = e.target.value; updateRequestBadges(); });
    }
  }

  function renderBodyEditor() {
    const body = state.currentRequest.body;
    document.querySelectorAll('[data-bodymode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.bodymode === body.mode);
    });
    $('body-none-hint').classList.toggle('hidden', body.mode !== 'none');
    $('body-raw-input').classList.toggle('hidden', !(body.mode === 'json' || body.mode === 'raw'));
    $('format-json-btn').classList.toggle('hidden', body.mode !== 'json');
    $('body-form-wrap').classList.toggle('hidden', body.mode !== 'urlencoded');

    if (body.mode === 'json' || body.mode === 'raw') {
      $('body-raw-input').value = body.raw || '';
      $('body-raw-input').placeholder =
        body.mode === 'json'
          ? '{\n  "name": "Antigravity",\n  "traceId": "{{$uuid}}"\n}'
          : 'Nhập nội dung văn bản thuần / XML / GraphQL...';
    } else if (body.mode === 'urlencoded') {
      renderKvList('body-form-list', body.form, updateRequestBadges);
    }
    updateRequestBadges();
  }

  function updateRequestBadges() {
    const req = state.currentRequest;
    const pCount = req.params.filter((p) => p.enabled !== false && p.key.trim()).length;
    const hCount = req.headers.filter((h) => h.enabled !== false && h.key.trim()).length;
    $('badge-params').textContent = String(pCount);
    $('badge-headers').textContent = String(hCount);
    $('badge-auth').classList.toggle('hidden', req.auth.type === 'none');
    $('badge-body').classList.toggle('hidden', req.body.mode === 'none');
  }

  function renderRequestEditor() {
    const req = state.currentRequest;
    const methodEl = $('req-method');
    methodEl.value = req.method;
    methodEl.dataset.method = req.method;
    $('req-url').value = req.url;
    $('req-stream').checked = Boolean(req.stream);

    renderKvList('params-list', req.params, updateRequestBadges);
    renderKvList('headers-list', req.headers, updateRequestBadges);
    renderAuthFields();
    renderBodyEditor();
    updateRequestBadges();
  }

  function collectCleanRequest() {
    const req = state.currentRequest;
    return {
      ...req,
      method: $('req-method').value,
      url: $('req-url').value.trim(),
      stream: $('req-stream').checked,
      params: req.params.filter((p) => p.key.trim() || p.value.trim()),
      headers: req.headers.filter((h) => h.key.trim() || h.value.trim()),
      body: {
        mode: req.body.mode,
        raw: req.body.raw,
        form: req.body.form.filter((f) => f.key.trim() || f.value.trim()),
      },
    };
  }

  // ---- JSON Tree & Syntax Highlighting ----
  function syntaxHighlightJson(jsonStr) {
    return escapeHtml(jsonStr).replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'j-num';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'j-key' : 'j-str';
        } else if (/true|false/.test(match)) {
          cls = 'j-bool';
        } else if (/null/.test(match)) {
          cls = 'j-null';
        }
        return `<span class="${cls}">${match}</span>`;
      },
    );
  }

  function buildJsonNode(key, value, depth = 0, filterTerm = '') {
    const matchesFilter = (k, v) => {
      if (!filterTerm) return true;
      const needle = filterTerm.toLowerCase();
      if (k !== null && String(k).toLowerCase().includes(needle)) return true;
      if (v !== null && typeof v !== 'object') return String(v).toLowerCase().includes(needle);
      return JSON.stringify(v).toLowerCase().includes(needle);
    };

    if (!matchesFilter(key, value)) return null;

    const keyPrefix = key !== null ? `<span class="j-key">"${escapeHtml(key)}"</span>: ` : '';

    if (value === null) {
      const line = document.createElement('div');
      line.innerHTML = `${keyPrefix}<span class="j-null">null</span>`;
      return line;
    }
    if (typeof value !== 'object') {
      const line = document.createElement('div');
      let valHtml = '';
      if (typeof value === 'string') valHtml = `<span class="j-str">"${escapeHtml(value)}"</span>`;
      else if (typeof value === 'boolean') valHtml = `<span class="j-bool">${value}</span>`;
      else valHtml = `<span class="j-num">${escapeHtml(value)}</span>`;
      line.innerHTML = `${keyPrefix}${valHtml}`;
      return line;
    }

    const isArr = Array.isArray(value);
    const entries = isArr ? value.map((v, i) => [i, v]) : Object.entries(value);
    const details = document.createElement('details');
    if (depth < 2 || filterTerm) details.open = true;

    const summary = document.createElement('summary');
    summary.innerHTML = `${keyPrefix}${isArr ? `[Array(${entries.length})]` : `{Object(${entries.length})}`}`;
    details.appendChild(summary);

    for (const [k, v] of entries) {
      const child = buildJsonNode(isArr ? null : k, v, depth + 1, filterTerm);
      if (child) details.appendChild(child);
    }
    return details;
  }

  // ---- Response Rendering ----
  function renderResponseStatus(status, statusText, totalMs, sizeBytes, isStream = false) {
    const pill = $('res-status-pill');
    if (isStream) {
      pill.className = 'status-pill stream';
      pill.textContent = status ? `${status} STREAMING` : 'CONNECTING...';
    } else if (!status) {
      pill.className = 'status-pill err';
      pill.textContent = statusText || 'ERROR';
    } else if (status >= 200 && status < 300) {
      pill.className = 'status-pill ok';
      pill.textContent = `${status} ${statusText || 'OK'}`;
    } else if (status >= 300 && status < 500) {
      pill.className = 'status-pill warn';
      pill.textContent = `${status} ${statusText || ''}`.trim();
    } else {
      pill.className = 'status-pill err';
      pill.textContent = `${status} ${statusText || 'Error'}`.trim();
    }

    const timeEl = $('res-time-meta');
    const sizeEl = $('res-size-meta');
    timeEl.textContent = `${Number(totalMs || 0).toFixed(1)} ms`;
    sizeEl.textContent = formatBytes(sizeBytes || 0);
    timeEl.classList.remove('hidden');
    sizeEl.classList.remove('hidden');
  }

  function renderResponseBody() {
    const res = state.currentResponse;
    $('res-empty').classList.toggle('hidden', Boolean(res));
    $('res-error-box').classList.add('hidden');
    $('res-image-box').classList.add('hidden');
    $('res-json-tree').classList.add('hidden');
    $('res-pretty-pre').classList.add('hidden');
    $('res-view-switch').classList.add('hidden');

    if (!res) return;

    if (res.error && !res.status) {
      const errBox = $('res-error-box');
      errBox.textContent = `❌ Yêu cầu thất bại: ${res.error}\nĐịa chỉ đích: ${res.finalUrl || state.currentRequest.url}`;
      errBox.classList.remove('hidden');
      return;
    }

    if (res.isImage && res.imageDataUrl) {
      const imgBox = $('res-image-box');
      imgBox.innerHTML = `<img src="${res.imageDataUrl}" alt="Response Image" /><div class="muted-hint mt-6">${escapeHtml(res.contentType)} · ${formatBytes(res.sizeBytes)}</div>`;
      imgBox.classList.remove('hidden');
      return;
    }

    const filterTerm = $('json-filter-input').value.trim();

    if (res.isJson && res.parsedJson !== null) {
      $('res-view-switch').classList.remove('hidden');
      document.querySelectorAll('[data-bodyview]').forEach((b) => {
        b.classList.toggle('active', b.dataset.bodyview === state.bodyViewMode);
      });

      if (state.bodyViewMode === 'tree') {
        const treeEl = $('res-json-tree');
        treeEl.innerHTML = '';
        const root = buildJsonNode(null, res.parsedJson, 0, filterTerm);
        if (root) treeEl.appendChild(root);
        else treeEl.innerHTML = '<div class="muted-hint">Không có trường nào khớp với điều kiện lọc.</div>';
        treeEl.classList.remove('hidden');
      } else if (state.bodyViewMode === 'pretty') {
        const pre = $('res-pretty-pre');
        pre.innerHTML = syntaxHighlightJson(res.bodyText || '');
        pre.classList.remove('hidden');
      } else {
        const pre = $('res-pretty-pre');
        pre.textContent = JSON.stringify(res.parsedJson);
        pre.classList.remove('hidden');
      }
    } else {
      const pre = $('res-pretty-pre');
      pre.textContent = res.bodyText || '(Nội dung phản hồi trống)';
      pre.classList.remove('hidden');
    }
  }

  function renderHeadersTable(headers = {}) {
    const entries = Object.entries(headers || {});
    $('badge-res-headers').textContent = String(entries.length);
    const box = $('res-headers-table');
    if (!entries.length) {
      box.innerHTML = '<div class="muted-hint">Chưa có header phản hồi.</div>';
      return;
    }
    box.innerHTML = entries
      .map(
        ([k, v]) =>
          `<div class="hdr-row"><span class="hdr-key">${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></div>`,
      )
      .join('');
  }

  function renderWaterfall(timings, redirects = []) {
    const box = $('waterfall-box');
    if (!timings || !timings.totalMs) {
      box.innerHTML = '<div class="muted-hint">Chưa có dữ liệu thời gian.</div>';
      return;
    }
    const total = Math.max(0.1, timings.totalMs);
    const stages = [
      { label: 'Phân giải DNS', ms: timings.dnsMs || 0, color: '#38bdf8' },
      { label: 'Bắt tay TCP', ms: timings.tcpMs || 0, color: '#fbbf24' },
      { label: 'Bắt tay TLS', ms: timings.tlsMs || 0, color: '#a855f7' },
      { label: 'Chờ TTFB', ms: timings.ttfbMs || 0, color: '#22c55e' },
      { label: 'Tải nội dung', ms: timings.downloadMs || 0, color: '#f97316' },
    ];

    let offset = 0;
    const rowsHtml = stages
      .map((st) => {
        const leftPct = Math.min(96, (offset / total) * 100);
        const widthPct = Math.max(st.ms > 0 ? 2 : 0, (st.ms / total) * 100);
        offset += st.ms;
        return `
          <div class="wf-row">
            <span>${st.label}</span>
            <div class="wf-track">
              <div class="wf-bar" style="left:${leftPct.toFixed(1)}%;width:${Math.min(100 - leftPct, widthPct).toFixed(1)}%;background:${st.color}"></div>
            </div>
            <span class="wf-val">${st.ms.toFixed(2)} ms</span>
          </div>
        `;
      })
      .join('');

    const redirectHtml =
      redirects?.length > 0
        ? `<div class="muted-hint mt-6">🔀 Chuỗi chuyển hướng (${redirects.length} bước):<br/>${redirects
            .map((r) => `<code>${r.status}</code> ${escapeHtml(r.from)} → ${escapeHtml(r.to)} (${r.ms}ms)`)
            .join('<br/>')}</div>`
        : '';

    box.innerHTML = `
      ${rowsHtml}
      <div class="wf-row" style="border-top:1px solid var(--border);padding-top:6px;font-weight:650">
        <span>Tổng thời gian</span>
        <div></div>
        <span class="wf-val">${timings.totalMs.toFixed(2)} ms</span>
      </div>
      ${redirectHtml}
    `;
  }

  function renderSsePane(events = [], aggregatedText = '') {
    $('badge-sse').textContent = String(events.length);
    const aggWrap = $('sse-agg-wrap');
    if (aggregatedText) {
      $('sse-agg-text').textContent = aggregatedText;
      aggWrap.classList.remove('hidden');
    } else {
      aggWrap.classList.add('hidden');
    }

    const list = $('sse-events-list');
    if (!events.length) {
      list.innerHTML = '<div class="muted-hint">Đang chờ các gói luồng sự kiện...</div>';
      return;
    }
    list.innerHTML = events
      .slice(-150)
      .map(
        (ev) => `
        <div class="sse-item">
          <div class="sse-item-head">
            <span>#${ev.seq} <span class="sse-ev-tag">${escapeHtml(ev.event || 'message')}</span>${ev.id ? ` · id=${escapeHtml(ev.id)}` : ''}</span>
            <span>+${Number(ev.elapsedMs || 0).toFixed(0)} ms</span>
          </div>
          <div>${escapeHtml(ev.data)}</div>
        </div>
      `,
      )
      .join('');
    list.scrollTop = list.scrollHeight;
  }

  function renderFullResponse(res) {
    state.currentResponse = res;
    renderResponseStatus(res.status, res.statusText, res.timings?.totalMs, res.sizeBytes, false);
    renderResponseBody();
    renderHeadersTable(res.headers);
    renderWaterfall(res.timings, res.redirects);
    if (res.isSse && Array.isArray(res.sseEvents)) {
      renderSsePane(res.sseEvents, res.aggregatedText);
      switchResTab('sse');
    } else if (state.activeResTab === 'sse' || state.activeResTab === 'bench') {
      switchResTab('body');
    }
  }

  // ---- Execute HTTP / SSE / Benchmark ----
  async function handleSendRequest() {
    const request = collectCleanRequest();
    if (!request.url) {
      showToast('Vui lòng nhập URL yêu cầu');
      $('req-url').focus();
      return;
    }

    if (request.stream) {
      await startSseStream(request);
      return;
    }

    state.sending = true;
    $('send-btn').disabled = true;
    $('send-btn').textContent = 'Đang gửi...';
    $('res-status-pill').className = 'status-pill stream';
    $('res-status-pill').textContent = 'SENDING...';

    try {
      const data = await apiPost('/api/send', { request, source: 'panel' });
      if (data.history) {
        state.history = data.history;
        renderHistoryList();
      }
      renderFullResponse(data.response);
    } catch (err) {
      renderFullResponse({
        ok: false,
        status: 0,
        statusText: 'Sidecar Error',
        error: err.message,
        timings: { totalMs: 0 },
      });
    } finally {
      state.sending = false;
      $('send-btn').disabled = false;
      $('send-btn').textContent = 'Gửi';
    }
  }

  async function startSseStream(request) {
    stopActiveStreamPolling();
    state.streamEvents = [];
    state.streamAggText = '';
    renderSsePane([], '');
    switchResTab('sse');

    $('live-badge').classList.remove('hidden');
    $('send-btn').classList.add('hidden');
    $('stop-stream-btn').classList.remove('hidden');
    renderResponseStatus(0, 'Connecting', 0, 0, true);

    try {
      const res = await apiPost('/api/stream/start', { request, source: 'panel' });
      if (!res.ok) {
        finishStreamUi();
        showToast(`Khởi tạo luồng thất bại: ${res.error}`);
        return;
      }
      state.activeStreamId = res.streamId;
      let cursor = 0;

      const pollTick = async () => {
        if (!state.activeStreamId) return;
        try {
          const snap = await apiGet(`/api/stream/poll?streamId=${encodeURIComponent(state.activeStreamId)}&cursor=${cursor}`);
          if (!snap.ok) {
            finishStreamUi();
            return;
          }
          cursor = snap.nextCursor ?? cursor;
          if (Array.isArray(snap.newEvents) && snap.newEvents.length) {
            state.streamEvents.push(...snap.newEvents);
          }
          state.streamAggText = snap.aggregatedText || '';
          renderResponseStatus(snap.status, snap.statusText, snap.totalMs, snap.sizeBytes, !snap.done);
          renderHeadersTable(snap.headers || {});
          renderSsePane(state.streamEvents, state.streamAggText);

          state.currentResponse = {
            ok: !snap.error && snap.status >= 200 && snap.status < 400,
            status: snap.status,
            statusText: snap.statusText,
            finalUrl: snap.finalUrl,
            headers: snap.headers || {},
            sizeBytes: snap.sizeBytes,
            timings: {
              dnsMs: 0,
              tcpMs: 0,
              tlsMs: 0,
              ttfbMs: snap.ttfbMs || 0,
              downloadMs: Math.max(0, (snap.totalMs || 0) - (snap.ttfbMs || 0)),
              totalMs: snap.totalMs || 0,
            },
            bodyText:
              state.streamAggText ||
              snap.rawBufferText ||
              state.streamEvents.map((e) => `data: ${e.data}`).join('\n\n'),
            aggregatedText: state.streamAggText,
            error: snap.error || '',
          };
          renderWaterfall(state.currentResponse.timings, []);

          if (snap.done) {
            if (snap.history) {
              state.history = snap.history;
              renderHistoryList();
            }
            finishStreamUi();
            if (snap.error) showToast(`Luồng đã ngắt kết nối: ${snap.error}`);
            else showToast(`🌊 Phản hồi luồng hoàn tất (${state.streamEvents.length} sự kiện)`);
          }
        } catch {
          finishStreamUi();
        }
      };

      await pollTick();
      if (state.activeStreamId) {
        state.streamPollTimer = setInterval(pollTick, 160);
      }
    } catch (err) {
      finishStreamUi();
      showToast(`Lỗi yêu cầu luồng: ${err.message}`);
    }
  }

  function stopActiveStreamPolling() {
    if (state.streamPollTimer) {
      clearInterval(state.streamPollTimer);
      state.streamPollTimer = null;
    }
  }

  function finishStreamUi() {
    stopActiveStreamPolling();
    state.activeStreamId = null;
    $('live-badge').classList.add('hidden');
    $('stop-stream-btn').classList.add('hidden');
    $('send-btn').classList.remove('hidden');
  }

  async function handleStopStream() {
    const id = state.activeStreamId;
    finishStreamUi();
    if (id) {
      const snap = await apiPost('/api/stream/stop', { streamId: id });
      if (snap?.history) {
        state.history = snap.history;
        renderHistoryList();
      }
      renderResponseStatus(snap?.status || 200, 'Stopped', snap?.totalMs || 0, snap?.sizeBytes || 0, false);
      showToast('Đã dừng kết nối luồng thủ công');
    }
  }

  // ---- Benchmark ----
  function renderBenchmarkReport(bench) {
    state.currentBenchmark = bench;
    const box = $('bench-result-box');
    if (!bench) return;
    const codes = Object.entries(bench.statusCounts || {})
      .map(([code, cnt]) => `<span class="meta-chip">${escapeHtml(code)}: ${cnt}</span>`)
      .join(' ');

    box.innerHTML = `
      <div class="bench-grid">
        <div class="stat-tile">
          <div class="stat-val">${bench.rps}</div>
          <div class="stat-lbl">RPS (yêu cầu/giây)</div>
        </div>
        <div class="stat-tile">
          <div class="stat-val" style="color:var(--green)">${bench.successRate}%</div>
          <div class="stat-lbl">Tỷ lệ thành công (${bench.successCount}/${bench.totalRequests})</div>
        </div>
        <div class="stat-tile">
          <div class="stat-val" style="color:var(--blue)">${bench.latency.p95Ms} ms</div>
          <div class="stat-lbl">Độ trễ đuôi P95</div>
        </div>
      </div>
      <div class="item-card">
        <div class="item-top">
          <span>Phân bố phân vị độ trễ (Đồng thời ${bench.concurrency} · Tổng thời gian ${bench.wallMs} ms)</span>
          <div>${codes}</div>
        </div>
        <div class="muted-hint" style="font-family:var(--mono)">
          Min: ${bench.latency.minMs}ms · Avg: ${bench.latency.avgMs}ms · P50: ${bench.latency.p50Ms}ms · P95: ${bench.latency.p95Ms}ms · P99: ${bench.latency.p99Ms}ms · Max: ${bench.latency.maxMs}ms
        </div>
      </div>
    `;
  }

  async function handleRunBenchmark() {
    const request = collectCleanRequest();
    if (!request.url) {
      showToast('Vui lòng nhập URL cần kiểm thử tải trước');
      return;
    }
    const totalRequests = Number($('bench-total').value) || 20;
    const concurrency = Number($('bench-conc').value) || 5;
    const btn = $('run-bench-btn');
    btn.disabled = true;
    btn.textContent = 'Đang kiểm thử tải...';
    try {
      const res = await apiPost('/api/benchmark', {
        request,
        totalRequests,
        concurrency,
        source: 'panel',
      });
      if (res.history) {
        state.history = res.history;
        renderHistoryList();
      }
      renderBenchmarkReport(res.benchmark);
      renderResponseStatus(
        res.benchmark.sampleStatus || 200,
        `${res.benchmark.rps} req/s`,
        res.benchmark.wallMs,
        res.benchmark.totalBytes,
        false,
      );
      showToast(`⚡ Kiểm thử tải hoàn tất: ${res.benchmark.rps} req/s`);
    } catch (err) {
      showToast(`Kiểm thử tải thất bại: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = '▶ Bắt đầu kiểm thử tải';
    }
  }

  // ---- Sniffer, Collections, History Rendering ----
  function renderSniffer() {
    const sniffer = state.sniffer;
    const items = sniffer?.items || [];
    $('sniff-count').textContent = String(items.length);

    const sel = $('sniff-conv-select');
    const convs = sniffer?.recentConversations || [];
    sel.innerHTML = [
      `<option value="auto">Hội thoại đang hoạt động (${sniffer?.shortId || 'Auto'})</option>`,
      ...convs.map(
        (c) =>
          `<option value="${escapeHtml(c.conversationId)}" ${state.selectedConv === c.conversationId ? 'selected' : ''}>Phiên ${escapeHtml(c.shortId)} · ${new Date(c.updatedAt).toLocaleTimeString()}</option>`,
      ),
    ].join('');

    const originEl = $('sniff-origin-hint');
    if (sniffer?.detectedBaseOrigin) {
      originEl.textContent = `🎯 Đã tự động nhận diện địa chỉ gốc dịch vụ cục bộ từ hội thoại: ${sniffer.detectedBaseOrigin}`;
      originEl.classList.remove('hidden');
    } else {
      originEl.classList.add('hidden');
    }

    const listEl = $('sniff-list');
    if (!items.length) {
      listEl.innerHTML =
        '<div class="empty-state"><div class="empty-icon">📡</div><div class="empty-title">Chưa phát hiện API nào trong hội thoại hiện tại</div><div class="empty-desc">Khi AI ở bên trái đưa ra lệnh <code>curl</code>, tuyến <code>POST /api/...</code> hoặc địa chỉ <code>localhost</code>, mục này sẽ tự động bắt lại để bạn kiểm thử nhanh.</div></div>';
      return;
    }

    listEl.innerHTML = '';
    items.forEach((item) => {
      const req = item.request;
      const card = document.createElement('div');
      card.className = 'item-card';
      const roleLabel = item.sourceRole === 'tool' ? '🔧 Lệnh terminal' : item.sourceRole === 'user' ? '👤 Người dùng' : '🤖 Phản hồi AI';
      card.innerHTML = `
        <div class="item-top">
          <span class="method-tag ${escapeHtml(req.method)}">${escapeHtml(req.method)}</span>
          <span class="item-url">${escapeHtml(req.url)}</span>
        </div>
        <div class="item-top">
          <span class="muted-hint">${roleLabel} · Loại: ${escapeHtml(item.kind.toUpperCase())}${req.body?.mode !== 'none' ? ` · Có Body` : ''}</span>
          <div class="item-actions">
            <button type="button" class="tiny-btn btn-load">Đưa vào trình chỉnh sửa</button>
            <button type="button" class="send-btn sm-btn btn-run">▶ Gửi ngay</button>
          </div>
        </div>
      `;
      card.querySelector('.btn-load').addEventListener('click', () => {
        loadRequestIntoEditor(req, '📡 Đã nạp API vừa phát hiện');
        switchMainTab('builder');
      });
      card.querySelector('.btn-run').addEventListener('click', async () => {
        loadRequestIntoEditor(req);
        switchMainTab('builder');
        await handleSendRequest();
      });
      listEl.appendChild(card);
    });
  }

  function renderCollections() {
    const cols = state.collections || [];
    const totalReqs = cols.reduce((sum, c) => sum + (c.requests?.length || 0), 0);
    $('col-count').textContent = String(totalReqs);

    const listEl = $('collections-list');
    if (!cols.length) {
      listEl.innerHTML = '<div class="muted-hint">Chưa có bộ sưu tập nào, nhấn nút phía trên để tạo mới hoặc nhập Postman v2.1 JSON.</div>';
      return;
    }

    listEl.innerHTML = '';
    cols.forEach((col) => {
      const wrap = document.createElement('div');
      wrap.className = 'item-card';
      wrap.innerHTML = `
        <div class="col-group-head">
          <span>📂 ${escapeHtml(col.name)} <span class="muted-hint">(${col.requests?.length || 0})</span></span>
          <div class="item-actions">
            <button type="button" class="tiny-btn btn-exp" title="Xuất ra Postman Collection v2.1 JSON">📤 Xuất v2.1</button>
            <button type="button" class="kv-del btn-del-col" title="Xóa bộ sưu tập">🗑</button>
          </div>
        </div>
        <div class="card-list col-reqs"></div>
      `;

      wrap.querySelector('.btn-exp').addEventListener('click', async () => {
        const res = await apiGet(`/api/export?collectionId=${encodeURIComponent(col.id)}`);
        if (!res.ok) return showToast(res.error || 'Xuất thất bại');
        const jsonText = JSON.stringify(res.postmanCollection, null, 2);
        try {
          const blob = new Blob([jsonText], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${col.name.replace(/\s+/g, '_')}.postman_collection.json`;
          a.click();
          URL.revokeObjectURL(a.href);
          showToast('📤 Đã xuất Postman v2.1 JSON');
        } catch {
          await copyText(jsonText, '📤 Đã sao chép Postman v2.1 JSON vào khay nhớ tạm');
        }
      });

      wrap.querySelector('.btn-del-col').addEventListener('click', async () => {
        const res = await apiPost('/api/collections', { action: 'delete_collection', collectionId: col.id });
        state.collections = res.collections || [];
        renderCollections();
        showToast('Đã xóa bộ sưu tập');
      });

      const reqsBox = wrap.querySelector('.col-reqs');
      (col.requests || []).forEach((r) => {
        const row = document.createElement('div');
        row.className = 'item-top';
        row.style.padding = '4px 0';
        row.innerHTML = `
          <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;cursor:pointer" class="req-pick">
            <span class="method-tag ${escapeHtml(r.method)}">${escapeHtml(r.method)}</span>
            <div style="min-width:0;flex:1">
              <div style="font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.folder ? `<span class="muted-hint">${escapeHtml(r.folder)} / </span>` : ''}${escapeHtml(r.name)}</div>
              <div class="muted-hint" style="font-family:var(--mono);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(r.url)}</div>
            </div>
          </div>
          <div class="item-actions">
            <button type="button" class="tiny-btn btn-run-saved" title="Gửi ngay">▶</button>
            <button type="button" class="kv-del btn-del-saved" title="Gỡ bỏ">✕</button>
          </div>
        `;
        row.querySelector('.req-pick').addEventListener('click', () => {
          loadRequestIntoEditor(r, `Đã nạp: ${r.name}`);
          switchMainTab('builder');
        });
        row.querySelector('.btn-run-saved').addEventListener('click', async () => {
          loadRequestIntoEditor(r);
          switchMainTab('builder');
          await handleSendRequest();
        });
        row.querySelector('.btn-del-saved').addEventListener('click', async () => {
          const res = await apiPost('/api/collections', {
            action: 'delete_request',
            collectionId: col.id,
            requestId: r.id,
          });
          state.collections = res.collections || [];
          renderCollections();
        });
        reqsBox.appendChild(row);
      });

      listEl.appendChild(wrap);
    });
  }

  function renderHistoryList() {
    const all = state.history || [];
    $('hist-count').textContent = String(all.length);
    const q = $('hist-filter-input').value.trim().toLowerCase();
    const filtered = q
      ? all.filter(
          (h) =>
            h.request?.url?.toLowerCase().includes(q) ||
            h.request?.method?.toLowerCase().includes(q) ||
            String(h.summary?.status || '').includes(q),
        )
      : all;

    const listEl = $('history-list');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="muted-hint">Không có lịch sử yêu cầu nào khớp.</div>';
      return;
    }

    listEl.innerHTML = '';
    filtered.forEach((h) => {
      const req = h.request || {};
      const sum = h.summary || {};
      const srcTag =
        h.source === 'ai-skill'
          ? '🤖 AI'
          : h.kind === 'benchmark'
            ? '⚡ Kiểm thử tải'
            : h.kind === 'sse'
              ? '🌊 SSE'
              : 'Bảng điều khiển';
      const statusCls = sum.ok ? 'ok' : sum.status >= 300 && sum.status < 500 ? 'warn' : 'err';
      const card = document.createElement('div');
      card.className = 'item-card';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="item-top">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1">
            <span class="method-tag ${escapeHtml(req.method)}">${escapeHtml(req.method)}</span>
            <span class="item-url">${escapeHtml(req.url)}</span>
          </div>
          <span class="status-pill ${statusCls}">${sum.status || 'ERR'}</span>
        </div>
        <div class="item-top muted-hint">
          <span>${srcTag} · ${new Date(h.executedAt).toLocaleTimeString()}</span>
          <span style="font-family:var(--mono)">${Number(sum.totalMs || 0).toFixed(1)} ms · ${formatBytes(sum.sizeBytes || 0)}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        loadRequestIntoEditor(req, '🕒 Đã nạp lại yêu cầu từ lịch sử');
        if (sum.benchmark) {
          renderBenchmarkReport(sum.benchmark);
          switchResTab('bench');
        } else {
          let parsedJson = null;
          let isJson = false;
          try {
            parsedJson = JSON.parse(sum.bodySnippet || '');
            isJson = true;
          } catch {
            isJson = false;
          }
          renderFullResponse({
            ok: sum.ok,
            status: sum.status,
            statusText: sum.statusText,
            finalUrl: sum.finalUrl,
            headers: sum.headers || {},
            sizeBytes: sum.sizeBytes,
            timings: sum.timings || { totalMs: sum.totalMs || 0 },
            isJson,
            parsedJson,
            bodyText: sum.bodySnippet || '',
            error: sum.error || '',
          });
        }
        switchMainTab('builder');
      });
      listEl.appendChild(card);
    });
  }

  // ---- Environments Dropdown & Modal ----
  function renderEnvSelector() {
    const envs = state.environments || [];
    const activeId = state.settings.activeEnvironmentId || 'none';
    const sel = $('env-select');
    sel.innerHTML = [
      `<option value="none" ${activeId === 'none' ? 'selected' : ''}>🌐 Không có môi trường (No Env)</option>`,
      ...envs.map(
        (e) => `<option value="${escapeHtml(e.id)}" ${e.id === activeId ? 'selected' : ''}>🌿 ${escapeHtml(e.name)}</option>`,
      ),
    ].join('');
  }

  function openEnvModal() {
    const envs = state.environments || [];
    const active = envs.find((e) => e.id === state.settings.activeEnvironmentId) || envs[0];
    state.modalEditingEnvId = active?.id || null;
    syncEnvModalFields();

    $('set-follow-redirects').checked = state.settings.followRedirects !== false;
    $('set-insecure-tls').checked = Boolean(state.settings.insecureTls);
    $('set-redact-auth').checked = state.settings.redactAuthInAiCopy !== false;
    $('set-auto-ai-sync').checked = state.settings.autoSyncAiDrafts !== false;
    $('set-timeout-ms').value = String(state.settings.timeoutMs || 30000);

    $('env-modal').classList.remove('hidden');
  }

  function syncEnvModalFields() {
    const envs = state.environments || [];
    const sel = $('modal-env-select');
    sel.innerHTML = envs
      .map(
        (e) =>
          `<option value="${escapeHtml(e.id)}" ${e.id === state.modalEditingEnvId ? 'selected' : ''}>${escapeHtml(e.name)}</option>`,
      )
      .join('');
    const current = envs.find((e) => e.id === state.modalEditingEnvId);
    $('modal-env-name').value = current?.name || 'New Environment';
    state.modalEnvVars = ensureEditableRows(current?.variables || []);
    renderKvList('env-vars-list', state.modalEnvVars, () => {});
  }

  // ---- Live Background Poll (AI Bridge + Transcript Sniffer) ----
  async function refreshFullState() {
    const conv = state.selectedConv !== 'auto' ? state.selectedConv : getPaneConversationId() || 'auto';
    const data = await apiGet(`/api/state?conversationId=${encodeURIComponent(conv)}`);
    state.settings = data.settings || {};
    state.environments = data.environments || [];
    state.collections = data.collections || [];
    state.history = data.history || [];
    state.sniffer = data.sniffer || null;
    state.lastSnifferMtime = data.sniffer?.mtimeMs || 0;
    if (state.lastBridgeSeq === null) {
      state.lastBridgeSeq = data.aiBridge?.seq || 0;
    }

    renderEnvSelector();
    renderSniffer();
    renderCollections();
    renderHistoryList();
  }

  async function pollLiteUpdates() {
    try {
      const conv = state.selectedConv !== 'auto' ? state.selectedConv : getPaneConversationId() || 'auto';
      const data = await apiGet(`/api/state?lite=1&conversationId=${encodeURIComponent(conv)}`);
      if (!data.ok) return;

      // Update sniffer if conversation transcript changed
      if (data.sniffer && data.sniffer.mtimeMs !== state.lastSnifferMtime) {
        state.lastSnifferMtime = data.sniffer.mtimeMs;
        state.sniffer = data.sniffer;
        renderSniffer();
      }

      // Sync AI Skill pushes in real time!
      const bridge = data.aiBridge;
      if (
        bridge &&
        state.settings.autoSyncAiDrafts !== false &&
        state.lastBridgeSeq !== null &&
        bridge.seq > state.lastBridgeSeq
      ) {
        state.lastBridgeSeq = bridge.seq;
        if (bridge.request) {
          loadRequestIntoEditor(bridge.request);
        }
        if (bridge.action === 'sent' && bridge.response) {
          renderFullResponse(bridge.response);
          await refreshFullState();
        } else if (bridge.action === 'benchmark' && bridge.benchmark) {
          renderBenchmarkReport(bridge.benchmark);
          switchResTab('bench');
          await refreshFullState();
        }
        switchMainTab('builder');
        $('ai-banner-text').textContent = `🤖 ${bridge.note || 'AI đã đồng bộ yêu cầu vào bảng'}`;
        $('ai-banner').classList.remove('hidden');
      }
    } catch {
      // ignore transient poll error
    }
  }

  // ---- Wire DOM Event Listeners ----
  function bindEvents() {
    document.querySelectorAll('.main-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchMainTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-reqtab]').forEach((btn) => {
      btn.addEventListener('click', () => switchReqTab(btn.dataset.reqtab));
    });
    document.querySelectorAll('[data-restab]').forEach((btn) => {
      btn.addEventListener('click', () => switchResTab(btn.dataset.restab));
    });

    $('req-method').addEventListener('change', (e) => {
      state.currentRequest.method = e.target.value;
      e.target.dataset.method = e.target.value;
    });

    $('req-url').addEventListener('input', (e) => {
      state.currentRequest.url = e.target.value;
    });

    // Magic UX: Paste full `curl ...` directly into URL input -> auto-parse!
    $('req-url').addEventListener('paste', async (e) => {
      const text = e.clipboardData?.getData('text/plain') || '';
      if (/^\s*(?:\$\s*)?curl(?:\.exe)?\s+/i.test(text)) {
        e.preventDefault();
        const parsed = await apiPost('/api/curl/parse', { curl: text });
        if (parsed.ok) {
          loadRequestIntoEditor(parsed.request, '✨ Đã tự động phân tích lệnh cURL vừa dán!');
        } else {
          $('req-url').value = text.trim();
          state.currentRequest.url = text.trim();
        }
      }
    });

    $('req-url').addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey || e.key === 'Enter') && e.key === 'Enter') {
        e.preventDefault();
        handleSendRequest();
      }
    });

    $('req-stream').addEventListener('change', (e) => {
      state.currentRequest.stream = e.target.checked;
    });

    $('send-btn').addEventListener('click', handleSendRequest);
    $('stop-stream-btn').addEventListener('click', handleStopStream);

    $('toggle-req-editor-btn').addEventListener('click', () => {
      state.reqEditorCollapsed = !state.reqEditorCollapsed;
      $('req-editor-wrap').classList.toggle('hidden', state.reqEditorCollapsed);
      $('toggle-req-editor-btn').textContent = state.reqEditorCollapsed ? '▸ Bảng tham số' : '▾ Bảng tham số';
    });

    $('add-param-btn').addEventListener('click', () => {
      state.currentRequest.params.push({ key: '', value: '', enabled: true });
      renderKvList('params-list', state.currentRequest.params, updateRequestBadges);
    });

    $('add-header-btn').addEventListener('click', () => {
      state.currentRequest.headers.push({ key: '', value: '', enabled: true });
      renderKvList('headers-list', state.currentRequest.headers, updateRequestBadges);
    });

    $('preset-json-header-btn').addEventListener('click', () => {
      state.currentRequest.headers.push(
        { key: 'Content-Type', value: 'application/json', enabled: true },
        { key: 'Accept', value: 'application/json', enabled: true },
      );
      renderKvList('headers-list', state.currentRequest.headers, updateRequestBadges);
      updateRequestBadges();
      showToast('Đã thêm header JSON');
    });

    $('auth-type').addEventListener('change', (e) => {
      state.currentRequest.auth.type = e.target.value;
      renderAuthFields();
      updateRequestBadges();
    });

    document.querySelectorAll('[data-bodymode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentRequest.body.mode = btn.dataset.bodymode;
        renderBodyEditor();
      });
    });

    $('body-raw-input').addEventListener('input', (e) => {
      state.currentRequest.body.raw = e.target.value;
    });

    $('body-raw-input').addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSendRequest();
      }
    });

    $('format-json-btn').addEventListener('click', () => {
      try {
        const formatted = JSON.stringify(JSON.parse($('body-raw-input').value), null, 2);
        $('body-raw-input').value = formatted;
        state.currentRequest.body.raw = formatted;
        showToast('✨ Đã định dạng JSON');
      } catch (err) {
        showToast(`Lỗi cú pháp JSON: ${err.message}`);
      }
    });

    $('add-form-btn').addEventListener('click', () => {
      state.currentRequest.body.form.push({ key: '', value: '', enabled: true });
      renderKvList('body-form-list', state.currentRequest.body.form, updateRequestBadges);
    });

    // Copy cURL
    $('copy-curl-btn').addEventListener('click', async () => {
      const res = await apiPost('/api/curl/export', {
        request: collectCleanRequest(),
        resolveVars: true,
      });
      if (res.ok) await copyText(res.curl, '📋 Đã sao chép đầy đủ lệnh cURL');
      else showToast(res.error || 'Tạo lệnh cURL thất bại');
    });

    // Quick Bench shortcut
    $('quick-bench-btn').addEventListener('click', () => {
      switchResTab('bench');
    });
    $('run-bench-btn').addEventListener('click', handleRunBenchmark);

    // Response body view toggles & filter
    document.querySelectorAll('[data-bodyview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bodyViewMode = btn.dataset.bodyview;
        renderResponseBody();
      });
    });
    $('json-filter-input').addEventListener('input', renderResponseBody);

    $('copy-body-btn').addEventListener('click', () => {
      const text = state.currentResponse?.bodyText || state.streamAggText || '';
      if (!text) return showToast('Hiện không có nội dung phản hồi để sao chép');
      copyText(text, 'Đã sao chép nội dung phản hồi');
    });

    $('copy-sse-agg-btn').addEventListener('click', () => {
      copyText(state.streamAggText, 'Đã sao chép văn bản luồng tổng hợp');
    });

    // Copy AI Diagnostic Snapshot
    $('copy-ai-diag-btn').addEventListener('click', async () => {
      const res = await apiPost('/api/diagnostic', {
        request: collectCleanRequest(),
        response: state.currentResponse,
      });
      if (res.ok) {
        await copyText(res.markdown, '🩺 Đã sao chép gói chẩn đoán! Dán (Ctrl+V / Cmd+V) vào khung chat bên trái để AI kiểm tra');
      }
    });

    // AI Banner
    $('ai-banner-close').addEventListener('click', () => $('ai-banner').classList.add('hidden'));

    // Sniffer controls
    $('sniff-conv-select').addEventListener('change', async (e) => {
      state.selectedConv = e.target.value;
      await refreshFullState();
    });
    $('sniff-refresh-btn').addEventListener('click', async () => {
      await refreshFullState();
      showToast('📡 Đã quét lại các API trong hội thoại');
    });

    // History controls
    $('hist-filter-input').addEventListener('input', renderHistoryList);
    $('clear-hist-btn').addEventListener('click', async () => {
      const res = await apiPost('/api/history/clear', {});
      state.history = res.history || [];
      renderHistoryList();
      showToast('Đã xóa lịch sử');
    });

    // Environment Quick Switch
    $('env-select').addEventListener('change', async (e) => {
      const res = await apiPost('/api/environments', {
        action: 'activate',
        environmentId: e.target.value,
      });
      state.settings = res.settings || state.settings;
      showToast('Đã chuyển biến môi trường hiện tại');
    });

    // Environment Modal
    $('env-manage-btn').addEventListener('click', openEnvModal);
    $('close-env-modal').addEventListener('click', () => $('env-modal').classList.add('hidden'));
    $('modal-env-select').addEventListener('change', (e) => {
      state.modalEditingEnvId = e.target.value;
      syncEnvModalFields();
    });
    $('add-env-var-btn').addEventListener('click', () => {
      state.modalEnvVars.push({ key: '', value: '', enabled: true });
      renderKvList('env-vars-list', state.modalEnvVars, () => {});
    });
    $('add-env-btn').addEventListener('click', async () => {
      const res = await apiPost('/api/environments', {
        action: 'save',
        environment: { name: 'New Env', variables: [{ key: 'BASE_URL', value: 'http://localhost:8000', enabled: true }] },
      });
      state.environments = res.environments || [];
      state.settings = res.settings || state.settings;
      state.modalEditingEnvId = res.environment?.id;
      syncEnvModalFields();
      renderEnvSelector();
    });
    $('del-env-btn').addEventListener('click', async () => {
      if (!state.modalEditingEnvId) return;
      const res = await apiPost('/api/environments', {
        action: 'delete',
        environmentId: state.modalEditingEnvId,
      });
      state.environments = res.environments || [];
      state.settings = res.settings || state.settings;
      state.modalEditingEnvId = state.environments[0]?.id || null;
      syncEnvModalFields();
      renderEnvSelector();
    });
    $('save-env-settings-btn').addEventListener('click', async () => {
      if (state.modalEditingEnvId) {
        const envRes = await apiPost('/api/environments', {
          action: 'save',
          activate: false,
          environment: {
            id: state.modalEditingEnvId,
            name: $('modal-env-name').value.trim() || 'Environment',
            variables: state.modalEnvVars.filter((v) => v.key.trim()),
          },
        });
        state.environments = envRes.environments || state.environments;
      }
      const setRes = await apiPost('/api/settings', {
        followRedirects: $('set-follow-redirects').checked,
        insecureTls: $('set-insecure-tls').checked,
        redactAuthInAiCopy: $('set-redact-auth').checked,
        autoSyncAiDrafts: $('set-auto-ai-sync').checked,
        timeoutMs: Number($('set-timeout-ms').value) || 30000,
      });
      state.settings = setRes.settings || state.settings;
      renderEnvSelector();
      $('env-modal').classList.add('hidden');
      showToast('⚙️ Đã lưu môi trường và cài đặt');
    });

    // Save to Collection Modal
    $('open-save-modal-btn').addEventListener('click', () => {
      const req = collectCleanRequest();
      $('save-req-name').value = req.name || `${req.method} ${req.url}`;
      $('save-req-folder').value = req.folder || '';
      $('save-col-select').innerHTML = (state.collections || [])
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
        .join('');
      $('save-modal').classList.remove('hidden');
    });
    $('close-save-modal').addEventListener('click', () => $('save-modal').classList.add('hidden'));
    $('confirm-save-req-btn').addEventListener('click', async () => {
      const req = collectCleanRequest();
      req.name = $('save-req-name').value.trim() || `${req.method} ${req.url}`;
      req.folder = $('save-req-folder').value.trim();
      const colId = $('save-col-select').value;
      const res = await apiPost('/api/collections', {
        action: 'save_request',
        collectionId: colId,
        request: req,
      });
      state.collections = res.collections || state.collections;
      state.currentRequest.id = res.request?.id || state.currentRequest.id;
      state.currentRequest.name = req.name;
      renderCollections();
      $('save-modal').classList.add('hidden');
      showToast('💾 Đã lưu vào bộ sưu tập API');
    });

    // New Collection button (Electron-safe, no window.prompt!)
    const createNewCollectionFromBar = async () => {
      const inputEl = $('new-col-name-input');
      const name = inputEl.value.trim() || `Bộ sưu tập API ${(state.collections?.length || 0) + 1}`;
      const res = await apiPost('/api/collections', {
        action: 'create_collection',
        name,
      });
      state.collections = res.collections || state.collections;
      inputEl.value = '';
      renderCollections();
      showToast(`📁 Đã tạo bộ sưu tập: ${name}`);
    };
    $('new-col-btn').addEventListener('click', createNewCollectionFromBar);
    $('new-col-name-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        createNewCollectionFromBar();
      }
    });

    // Import Modal (cURL or Postman v2.1 JSON)
    const openImport = () => {
      $('import-textarea').value = '';
      $('import-modal').classList.remove('hidden');
    };
    $('open-import-btn').addEventListener('click', openImport);
    $('import-col-btn').addEventListener('click', openImport);
    $('close-import-modal').addEventListener('click', () => $('import-modal').classList.add('hidden'));

    $('import-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      $('import-textarea').value = await file.text();
      e.target.value = '';
    });

    $('confirm-import-btn').addEventListener('click', async () => {
      const raw = $('import-textarea').value.trim();
      if (!raw) return showToast('Vui lòng dán nội dung hoặc chọn tệp trước');

      if (/^(?:\$\s*)?curl(?:\.exe)?\s+/i.test(raw)) {
        const res = await apiPost('/api/curl/parse', { curl: raw });
        if (!res.ok) return showToast(res.error || 'Phân tích cURL thất bại');
        loadRequestIntoEditor(res.request, '✨ Đã phân tích yêu cầu cURL');
        $('import-modal').classList.add('hidden');
        switchMainTab('builder');
        return;
      }

      const res = await apiPost('/api/import', { payload: raw });
      if (!res.ok) return showToast(res.error || 'Nhập thất bại');
      if (res.collections) state.collections = res.collections;
      if (res.environments) state.environments = res.environments;
      if (res.settings) state.settings = res.settings;
      renderEnvSelector();
      renderCollections();
      $('import-modal').classList.add('hidden');
      if (res.kind === 'environment') {
        showToast(`🌿 Đã nhập và kích hoạt môi trường: ${res.environment.name}`);
      } else {
        switchMainTab('collections');
        showToast(`📁 Đã nhập bộ sưu tập: ${res.collection.name} (${res.collection.requests.length} API)`);
      }
    });
  }

  // ---- Bootstrap ----
  async function init() {
    bindEvents();
    renderRequestEditor();
    try {
      await refreshFullState();
    } catch (err) {
      showToast(`Lỗi khởi tạo kết nối: ${err.message}`);
    }
    setInterval(pollLiteUpdates, 2200);
  }

  init();
})();

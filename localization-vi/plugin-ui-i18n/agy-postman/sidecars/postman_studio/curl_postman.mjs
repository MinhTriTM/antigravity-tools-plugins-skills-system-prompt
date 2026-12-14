/**
 * cURL parser/generator, {{VAR}} interpolation, Postman Collection v2.1 / Environment
 * importer & exporter, and AI diagnostic snapshot formatter.
 */

import { randomUUID } from 'node:crypto';

export const HTTP_METHODS = Object.freeze([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
]);

export function normalizeKvList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      key: String(item.key ?? '').trim(),
      value: String(item.value ?? ''),
      description: item.description ? String(item.description) : '',
      enabled: item.enabled !== false,
    }))
    .filter((item) => item.key.length > 0 || item.value.length > 0);
}

export function normalizeAuth(auth) {
  const raw = auth && typeof auth === 'object' ? auth : {};
  const type = ['none', 'bearer', 'basic', 'apikey'].includes(raw.type) ? raw.type : 'none';
  return {
    type,
    bearerToken: String(raw.bearerToken ?? ''),
    basicUsername: String(raw.basicUsername ?? ''),
    basicPassword: String(raw.basicPassword ?? ''),
    apiKeyName: String(raw.apiKeyName ?? 'X-API-Key'),
    apiKeyValue: String(raw.apiKeyValue ?? ''),
    apiKeyIn: raw.apiKeyIn === 'query' ? 'query' : 'header',
  };
}

export function normalizeBody(body) {
  if (typeof body === 'string') {
    const trimmed = body.trim();
    if (!trimmed) return { mode: 'none', raw: '', form: [] };
    const looksJson =
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'));
    return {
      mode: looksJson ? 'json' : 'raw',
      raw: body,
      form: [],
    };
  }
  const raw = body && typeof body === 'object' ? body : {};
  const mode = ['none', 'json', 'urlencoded', 'raw'].includes(raw.mode) ? raw.mode : 'none';
  return {
    mode,
    raw: String(raw.raw ?? ''),
    form: normalizeKvList(raw.form),
  };
}

export function normalizeRequestSpec(spec = {}) {
  const methodRaw = String(spec.method || 'GET').trim().toUpperCase();
  const method = HTTP_METHODS.includes(methodRaw) ? methodRaw : 'GET';
  return {
    id: spec.id ? String(spec.id) : randomUUID(),
    name: String(spec.name || '').trim() || `${method} ${ shortenUrlForName(spec.url || '') }`,
    folder: String(spec.folder || '').trim(),
    method,
    url: String(spec.url || '').trim(),
    params: normalizeKvList(spec.params),
    headers: normalizeKvList(spec.headers),
    auth: normalizeAuth(spec.auth),
    body: normalizeBody(spec.body),
    stream: Boolean(spec.stream),
    insecureTls: Boolean(spec.insecureTls),
  };
}

function shortenUrlForName(url) {
  const clean = String(url || '').trim();
  if (!clean) return 'Untitled Request';
  try {
    const parsed = new URL(clean.replace(/\{\{[^}]+\}\}/g, 'https://placeholder.local'));
    return parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : clean.slice(0, 40);
  } catch {
    return clean.slice(0, 42);
  }
}

/**
 * Interpolates {{VAR}} placeholders using active environment variables + built-in dynamic vars.
 */
export function interpolateVariables(input, envMap = {}) {
  const str = String(input ?? '');
  if (!str.includes('{{')) return str;
  return str.replace(/\{\{\s*([^}\s]+)\s*\}\}/g, (full, key) => {
    if (key === '$timestamp') return String(Math.floor(Date.now() / 1000));
    if (key === '$isoTimestamp') return new Date().toISOString();
    if (key === '$uuid' || key === '$guid') return randomUUID();
    if (key === '$randomInt') return String(Math.floor(Math.random() * 1000));
    if (Object.prototype.hasOwnProperty.call(envMap, key)) {
      return String(envMap[key]);
    }
    return full;
  });
}

export function envListToMap(variables = []) {
  const map = {};
  if (Array.isArray(variables)) {
    for (const item of variables) {
      if (item && item.enabled !== false && item.key) {
        map[String(item.key).trim()] = String(item.value ?? '');
      }
    }
  } else if (variables && typeof variables === 'object') {
    for (const [k, v] of Object.entries(variables)) {
      map[k] = String(v ?? '');
    }
  }
  return map;
}

/**
 * Resolves variables, query params, auth headers/params, and body payload into a ready-to-send HTTP spec.
 */
export function resolveExecutableRequest(spec, envVariables = []) {
  const norm = normalizeRequestSpec(spec);
  const envMap = envListToMap(envVariables);

  let rawUrl = interpolateVariables(norm.url, envMap).trim();
  if (rawUrl && !/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(rawUrl)) {
    // Convenience: localhost:3000/foo -> http://localhost:3000/foo, others -> https://
    if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(\/|$)/i.test(rawUrl)) {
      rawUrl = `http://${rawUrl}`;
    } else {
      rawUrl = `https://${rawUrl}`;
    }
  }

  let urlObj;
  try {
    urlObj = new URL(rawUrl);
  } catch {
    throw new Error(`URL yêu cầu không hợp lệ: "${rawUrl || norm.url}" (vui lòng kiểm tra biến môi trường hoặc giao thức)`);
  }

  // Merge enabled query params
  for (const p of norm.params) {
    if (!p.enabled || !p.key) continue;
    urlObj.searchParams.append(
      interpolateVariables(p.key, envMap),
      interpolateVariables(p.value, envMap),
    );
  }

  // Build headers map (case-insensitive dedup while preserving display casing)
  const headers = {};
  const setHeaderIfMissing = (name, val) => {
    const lower = name.toLowerCase();
    const exists = Object.keys(headers).some((k) => k.toLowerCase() === lower);
    if (!exists) headers[name] = val;
  };
  const setHeader = (name, val) => {
    const lower = name.toLowerCase();
    for (const k of Object.keys(headers)) {
      if (k.toLowerCase() === lower) delete headers[k];
    }
    headers[name] = val;
  };

  for (const h of norm.headers) {
    if (!h.enabled || !h.key) continue;
    setHeader(interpolateVariables(h.key, envMap), interpolateVariables(h.value, envMap));
  }

  // Apply Auth
  const auth = norm.auth;
  if (auth.type === 'bearer' && auth.bearerToken.trim()) {
    const token = interpolateVariables(auth.bearerToken.trim(), envMap);
    setHeader('Authorization', /^Bearer\s+/i.test(token) ? token : `Bearer ${token}`);
  } else if (auth.type === 'basic' && (auth.basicUsername || auth.basicPassword)) {
    const user = interpolateVariables(auth.basicUsername, envMap);
    const pass = interpolateVariables(auth.basicPassword, envMap);
    const encoded = Buffer.from(`${user}:${pass}`, 'utf8').toString('base64');
    setHeader('Authorization', `Basic ${encoded}`);
  } else if (auth.type === 'apikey' && auth.apiKeyName.trim() && auth.apiKeyValue) {
    const k = interpolateVariables(auth.apiKeyName.trim(), envMap);
    const v = interpolateVariables(auth.apiKeyValue, envMap);
    if (auth.apiKeyIn === 'query') {
      urlObj.searchParams.set(k, v);
    } else {
      setHeader(k, v);
    }
  }

  // Build body
  let bodyBuffer = null;
  let bodyPreview = '';
  if (!['GET', 'HEAD'].includes(norm.method) || norm.body.mode !== 'none') {
    if (norm.body.mode === 'json' && norm.body.raw.trim()) {
      const interpolated = interpolateVariables(norm.body.raw, envMap);
      bodyPreview = interpolated;
      bodyBuffer = Buffer.from(interpolated, 'utf8');
      setHeaderIfMissing('Content-Type', 'application/json');
    } else if (norm.body.mode === 'urlencoded') {
      const sp = new URLSearchParams();
      for (const f of norm.body.form) {
        if (!f.enabled || !f.key) continue;
        sp.append(interpolateVariables(f.key, envMap), interpolateVariables(f.value, envMap));
      }
      const encoded = sp.toString();
      if (encoded || norm.method !== 'GET') {
        bodyPreview = encoded;
        bodyBuffer = Buffer.from(encoded, 'utf8');
        setHeaderIfMissing('Content-Type', 'application/x-www-form-urlencoded');
      }
    } else if (norm.body.mode === 'raw' && norm.body.raw.length > 0) {
      const interpolated = interpolateVariables(norm.body.raw, envMap);
      bodyPreview = interpolated;
      bodyBuffer = Buffer.from(interpolated, 'utf8');
      setHeaderIfMissing('Content-Type', 'text/plain; charset=utf-8');
    }
  }

  if (norm.stream) {
    setHeaderIfMissing('Accept', 'text/event-stream');
  } else {
    setHeaderIfMissing('Accept', '*/*');
  }
  setHeaderIfMissing('Accept-Encoding', 'gzip, deflate, br');
  setHeaderIfMissing('User-Agent', 'Antigravity-PostmanStudio/1.0');

  return {
    method: norm.method,
    url: urlObj.toString(),
    headers,
    bodyBuffer,
    bodyPreview,
    stream: norm.stream,
    insecureTls: norm.insecureTls,
  };
}

// ---------------------------------------------------------------------------
// Shell-aware cURL Tokenizer & Parser
// ---------------------------------------------------------------------------

export function tokenizeShellCommand(input) {
  // Join backslash-newline continuations outside single quotes
  const cleaned = String(input || '')
    .replace(/\r\n/g, '\n')
    .replace(/\\\n[ \t]*/g, ' ')
    .trim();

  const tokens = [];
  let current = '';
  let inToken = false;
  let quote = null; // "'" | '"' | "$'"

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (!quote) {
      if (ch === '$' && next === "'") {
        quote = "$'";
        inToken = true;
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"') {
        quote = ch;
        inToken = true;
        continue;
      }
      if (/\s/.test(ch)) {
        if (inToken) {
          tokens.push(current);
          current = '';
          inToken = false;
        }
        continue;
      }
      if (ch === '\\' && next !== undefined) {
        current += next;
        inToken = true;
        i += 1;
        continue;
      }
      current += ch;
      inToken = true;
    } else if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        current += ch;
      }
    } else if (quote === '"') {
      if (ch === '"') {
        quote = null;
      } else if (ch === '\\' && next !== undefined && ['"', '\\', '$', '`', '\n'].includes(next)) {
        current += next;
        i += 1;
      } else {
        current += ch;
      }
    } else if (quote === "$'") {
      if (ch === "'") {
        quote = null;
      } else if (ch === '\\' && next !== undefined) {
        const map = { n: '\n', r: '\r', t: '\t', "'": "'", '\\': '\\', '"': '"' };
        current += map[next] ?? next;
        i += 1;
      } else {
        current += ch;
      }
    }
  }

  if (inToken) tokens.push(current);
  return tokens;
}

export function looksLikeCurl(text) {
  return /^\s*curl(?:\.exe)?\s+/i.test(String(text || ''));
}

export function parseCurl(curlInput) {
  const tokens = tokenizeShellCommand(curlInput);
  if (!tokens.length) {
    throw new Error('Lệnh cURL trống');
  }
  let idx = 0;
  // Strip leading prompt symbols like `$ curl`
  if (tokens[idx] === '$' || tokens[idx] === '#') idx += 1;
  if (/^curl(?:\.exe)?$/i.test(tokens[idx])) idx += 1;

  let explicitMethod = '';
  let url = '';
  let forceGet = false;
  let insecureTls = false;
  let stream = false;
  const headers = [];
  const dataParts = [];
  const urlencodedParts = [];
  let jsonBody = null;
  let basicUserPass = null;

  const takeValue = (flag, inlineVal) => {
    if (inlineVal !== undefined) return inlineVal;
    idx += 1;
    return tokens[idx] ?? '';
  };

  for (; idx < tokens.length; idx += 1) {
    const tok = tokens[idx];
    if (!tok) continue;

    let flag = tok;
    let inlineVal;
    if (tok.startsWith('--') && tok.includes('=')) {
      const eq = tok.indexOf('=');
      flag = tok.slice(0, eq);
      inlineVal = tok.slice(eq + 1);
    } else if (tok.startsWith('-') && !tok.startsWith('--') && tok.length > 2) {
      const short = tok.slice(0, 2);
      if (['-X', '-H', '-d', '-u', '-A', '-b', '-e'].includes(short)) {
        flag = short;
        inlineVal = tok.slice(2);
      }
    }

    switch (flag) {
      case '-X':
      case '--request':
        explicitMethod = takeValue(flag, inlineVal).toUpperCase();
        break;
      case '--url':
        url = takeValue(flag, inlineVal);
        break;
      case '-H':
      case '--header': {
        const rawH = takeValue(flag, inlineVal);
        const colon = rawH.indexOf(':');
        if (colon > 0) {
          const key = rawH.slice(0, colon).trim();
          const value = rawH.slice(colon + 1).trim();
          headers.push({ key, value, enabled: true });
        }
        break;
      }
      case '-d':
      case '--data':
      case '--data-raw':
      case '--data-binary':
      case '--data-ascii':
        dataParts.push(takeValue(flag, inlineVal));
        break;
      case '--data-urlencode':
        urlencodedParts.push(takeValue(flag, inlineVal));
        break;
      case '--json': {
        jsonBody = takeValue(flag, inlineVal);
        headers.push({ key: 'Content-Type', value: 'application/json', enabled: true });
        headers.push({ key: 'Accept', value: 'application/json', enabled: true });
        break;
      }
      case '-u':
      case '--user':
        basicUserPass = takeValue(flag, inlineVal);
        break;
      case '-A':
      case '--user-agent':
        headers.push({ key: 'User-Agent', value: takeValue(flag, inlineVal), enabled: true });
        break;
      case '-b':
      case '--cookie':
        headers.push({ key: 'Cookie', value: takeValue(flag, inlineVal), enabled: true });
        break;
      case '-e':
      case '--referer':
        headers.push({ key: 'Referer', value: takeValue(flag, inlineVal), enabled: true });
        break;
      case '-G':
      case '--get':
        forceGet = true;
        break;
      case '-I':
      case '--head':
        if (!explicitMethod) explicitMethod = 'HEAD';
        break;
      case '-N':
      case '--no-buffer':
        stream = true;
        break;
      case '-k':
      case '--insecure':
        insecureTls = true;
        break;
      case '-L':
      case '--location':
      case '-s':
      case '-S':
      case '-sS':
      case '-i':
      case '-v':
      case '--compressed':
        // Common flags without value
        break;
      case '-o':
      case '--output':
      case '--connect-timeout':
      case '-m':
      case '--max-time':
        // Consume value and ignore
        takeValue(flag, inlineVal);
        break;
      default:
        if (!tok.startsWith('-') && !url) {
          url = tok;
        }
        break;
    }
  }

  if (!url) {
    throw new Error('Không tìm thấy URL đích trong lệnh cURL');
  }

  // Extract Auth from Authorization header or -u
  const auth = normalizeAuth({ type: 'none' });
  if (basicUserPass !== null) {
    const sep = basicUserPass.indexOf(':');
    auth.type = 'basic';
    auth.basicUsername = sep >= 0 ? basicUserPass.slice(0, sep) : basicUserPass;
    auth.basicPassword = sep >= 0 ? basicUserPass.slice(sep + 1) : '';
  } else {
    const authIdx = headers.findIndex((h) => h.key.toLowerCase() === 'authorization');
    if (authIdx >= 0) {
      const val = headers[authIdx].value;
      const bearerMatch = /^Bearer\s+(.+)$/i.exec(val);
      if (bearerMatch) {
        auth.type = 'bearer';
        auth.bearerToken = bearerMatch[1].trim();
        headers.splice(authIdx, 1);
      }
    }
  }

  // Check Accept: text/event-stream
  if (headers.some((h) => h.key.toLowerCase() === 'accept' && /text\/event-stream/i.test(h.value))) {
    stream = true;
  }

  // Split query params out of URL cleanly
  const params = [];
  let baseUrl = url;
  const qIdx = url.indexOf('?');
  if (qIdx >= 0) {
    baseUrl = url.slice(0, qIdx);
    const queryStr = url.slice(qIdx + 1);
    const sp = new URLSearchParams(queryStr);
    for (const [k, v] of sp.entries()) {
      params.push({ key: k, value: v, enabled: true });
    }
  }

  // Assemble Body
  let body = { mode: 'none', raw: '', form: [] };
  const hasPayload = jsonBody !== null || dataParts.length > 0 || urlencodedParts.length > 0;

  if (forceGet && hasPayload) {
    for (const part of [...dataParts, ...urlencodedParts]) {
      const eq = part.indexOf('=');
      if (eq >= 0) {
        params.push({ key: part.slice(0, eq), value: part.slice(eq + 1), enabled: true });
      } else {
        params.push({ key: part, value: '', enabled: true });
      }
    }
  } else if (jsonBody !== null) {
    body = { mode: 'json', raw: prettifyJsonIfValid(jsonBody), form: [] };
  } else if (urlencodedParts.length > 0 && dataParts.length === 0) {
    const form = urlencodedParts.map((part) => {
      const eq = part.indexOf('=');
      return eq >= 0
        ? { key: part.slice(0, eq), value: part.slice(eq + 1), enabled: true }
        : { key: part, value: '', enabled: true };
    });
    body = { mode: 'urlencoded', raw: '', form };
  } else if (dataParts.length > 0) {
    const combined = dataParts.join('&');
    const contentType = headers.find((h) => h.key.toLowerCase() === 'content-type')?.value || '';
    const trimmed = combined.trim();
    const isJson =
      /application\/json|\+json/i.test(contentType) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'));
    if (isJson) {
      body = { mode: 'json', raw: prettifyJsonIfValid(combined), form: [] };
    } else if (/application\/x-www-form-urlencoded/i.test(contentType)) {
      const sp = new URLSearchParams(combined);
      const form = [];
      for (const [k, v] of sp.entries()) form.push({ key: k, value: v, enabled: true });
      body = { mode: 'urlencoded', raw: '', form };
    } else {
      body = { mode: 'raw', raw: combined, form: [] };
    }
  }

  const method = explicitMethod || (forceGet ? 'GET' : hasPayload ? 'POST' : 'GET');

  return normalizeRequestSpec({
    method,
    url: baseUrl,
    params,
    headers,
    auth,
    body,
    stream,
    insecureTls,
  });
}

function shellSingleQuote(str) {
  const s = String(str ?? '');
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

export function toCurl(spec, envVariables = [], resolveVars = false) {
  const norm = normalizeRequestSpec(spec);
  if (resolveVars) {
    const resolved = resolveExecutableRequest(norm, envVariables);
    const lines = [`curl -X ${resolved.method} ${shellSingleQuote(resolved.url)}`];
    if (resolved.stream) lines[0] += ' -N';
    if (resolved.insecureTls) lines[0] += ' -k';
    for (const [k, v] of Object.entries(resolved.headers)) {
      if (['accept-encoding', 'user-agent'].includes(k.toLowerCase())) continue;
      lines.push(`  -H ${shellSingleQuote(`${k}: ${v}`)}`);
    }
    if (resolved.bodyPreview) {
      lines.push(`  --data-raw ${shellSingleQuote(resolved.bodyPreview)}`);
    }
    return lines.join(' \\\n');
  }

  // Keep {{VAR}} intact when resolveVars = false
  let fullUrl = norm.url;
  const enabledParams = norm.params.filter((p) => p.enabled && p.key);
  if (enabledParams.length > 0) {
    const qs = enabledParams
      .map((p) => `${encodeURIComponent(p.key).replace(/%7B%7B/g, '{{').replace(/%7D%7D/g, '}}')}=${encodeURIComponent(p.value).replace(/%7B%7B/g, '{{').replace(/%7D%7D/g, '}}')}`)
      .join('&');
    fullUrl += (fullUrl.includes('?') ? '&' : '?') + qs;
  }

  const lines = [`curl -X ${norm.method} ${shellSingleQuote(fullUrl)}`];
  if (norm.stream) lines[0] += ' -N';
  if (norm.insecureTls) lines[0] += ' -k';

  if (norm.auth.type === 'bearer' && norm.auth.bearerToken) {
    lines.push(`  -H ${shellSingleQuote(`Authorization: Bearer ${norm.auth.bearerToken}`)}`);
  } else if (norm.auth.type === 'basic' && (norm.auth.basicUsername || norm.auth.basicPassword)) {
    lines.push(`  -u ${shellSingleQuote(`${norm.auth.basicUsername}:${norm.auth.basicPassword}`)}`);
  } else if (norm.auth.type === 'apikey' && norm.auth.apiKeyName && norm.auth.apiKeyValue && norm.auth.apiKeyIn === 'header') {
    lines.push(`  -H ${shellSingleQuote(`${norm.auth.apiKeyName}: ${norm.auth.apiKeyValue}`)}`);
  }

  for (const h of norm.headers) {
    if (!h.enabled || !h.key) continue;
    lines.push(`  -H ${shellSingleQuote(`${h.key}: ${h.value}`)}`);
  }

  if (norm.body.mode === 'json' && norm.body.raw.trim()) {
    if (!norm.headers.some((h) => h.enabled && h.key.toLowerCase() === 'content-type')) {
      lines.push(`  -H 'Content-Type: application/json'`);
    }
    lines.push(`  --data-raw ${shellSingleQuote(norm.body.raw)}`);
  } else if (norm.body.mode === 'urlencoded') {
    for (const f of norm.body.form) {
      if (!f.enabled || !f.key) continue;
      lines.push(`  --data-urlencode ${shellSingleQuote(`${f.key}=${f.value}`)}`);
    }
  } else if (norm.body.mode === 'raw' && norm.body.raw) {
    lines.push(`  --data-raw ${shellSingleQuote(norm.body.raw)}`);
  }

  return lines.join(' \\\n');
}

// ---------------------------------------------------------------------------
// Postman Collection v2.1 & Environment Import / Export
// ---------------------------------------------------------------------------

function extractPostmanAuth(pmAuth) {
  if (!pmAuth || typeof pmAuth !== 'object') return normalizeAuth({ type: 'none' });
  const type = String(pmAuth.type || '').toLowerCase();
  const arrToObj = (arr) => {
    const out = {};
    if (Array.isArray(arr)) {
      for (const entry of arr) {
        if (entry?.key) out[entry.key] = entry.value ?? '';
      }
    }
    return out;
  };
  if (type === 'bearer') {
    const map = arrToObj(pmAuth.bearer);
    return normalizeAuth({ type: 'bearer', bearerToken: map.token || pmAuth.bearer?.token || '' });
  }
  if (type === 'basic') {
    const map = arrToObj(pmAuth.basic);
    return normalizeAuth({
      type: 'basic',
      basicUsername: map.username || '',
      basicPassword: map.password || '',
    });
  }
  if (type === 'apikey') {
    const map = arrToObj(pmAuth.apikey);
    return normalizeAuth({
      type: 'apikey',
      apiKeyName: map.key || 'X-API-Key',
      apiKeyValue: map.value || '',
      apiKeyIn: map.in === 'query' ? 'query' : 'header',
    });
  }
  return normalizeAuth({ type: 'none' });
}

function parsePostmanUrl(pmUrl) {
  if (typeof pmUrl === 'string') {
    const q = pmUrl.indexOf('?');
    if (q < 0) return { url: pmUrl, params: [] };
    const sp = new URLSearchParams(pmUrl.slice(q + 1));
    const params = [];
    for (const [k, v] of sp.entries()) params.push({ key: k, value: v, enabled: true });
    return { url: pmUrl.slice(0, q), params };
  }
  if (!pmUrl || typeof pmUrl !== 'object') return { url: '', params: [] };
  const params = Array.isArray(pmUrl.query)
    ? pmUrl.query.map((q) => ({
        key: String(q.key ?? ''),
        value: String(q.value ?? ''),
        description: String(q.description ?? ''),
        enabled: !q.disabled,
      }))
    : [];

  let baseUrl = String(pmUrl.raw || '');
  if (baseUrl.includes('?')) {
    baseUrl = baseUrl.slice(0, baseUrl.indexOf('?'));
  } else if (!baseUrl) {
    const proto = pmUrl.protocol ? `${pmUrl.protocol}://` : '';
    const host = Array.isArray(pmUrl.host) ? pmUrl.host.join('.') : String(pmUrl.host || '');
    const port = pmUrl.port ? `:${pmUrl.port}` : '';
    const path = Array.isArray(pmUrl.path) ? `/${pmUrl.path.join('/')}` : String(pmUrl.path || '');
    baseUrl = `${proto}${host}${port}${path}`;
  }
  return { url: baseUrl, params };
}

function parsePostmanItems(items, folderPrefix = '', inheritedAuth = null, out = []) {
  if (!Array.isArray(items)) return out;
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const itemAuth = item.auth ? extractPostmanAuth(item.auth) : inheritedAuth;
    if (Array.isArray(item.item)) {
      const nextFolder = folderPrefix ? `${folderPrefix} / ${item.name || 'Folder'}` : String(item.name || 'Folder');
      parsePostmanItems(item.item, nextFolder, itemAuth, out);
      continue;
    }
    if (!item.request) continue;
    const req = typeof item.request === 'string' ? { method: 'GET', url: item.request } : item.request;
    const { url, params } = parsePostmanUrl(req.url);
    const headers = Array.isArray(req.header)
      ? req.header.map((h) => ({
          key: String(h.key ?? ''),
          value: String(h.value ?? ''),
          description: String(h.description ?? ''),
          enabled: !h.disabled,
        }))
      : [];
    const auth = req.auth ? extractPostmanAuth(req.auth) : itemAuth || normalizeAuth({ type: 'none' });

    let body = { mode: 'none', raw: '', form: [] };
    if (req.body && typeof req.body === 'object') {
      const pmMode = req.body.mode;
      if (pmMode === 'raw') {
        const lang = req.body.options?.raw?.language || '';
        const rawText = String(req.body.raw ?? '');
        const isJson =
          lang === 'json' ||
          headers.some((h) => h.key.toLowerCase() === 'content-type' && /json/i.test(h.value)) ||
          (rawText.trim().startsWith('{') && rawText.trim().endsWith('}'));
        body = { mode: isJson ? 'json' : 'raw', raw: rawText, form: [] };
      } else if (pmMode === 'urlencoded' && Array.isArray(req.body.urlencoded)) {
        body = {
          mode: 'urlencoded',
          raw: '',
          form: req.body.urlencoded.map((u) => ({
            key: String(u.key ?? ''),
            value: String(u.value ?? ''),
            enabled: !u.disabled,
          })),
        };
      }
    }

    out.push(
      normalizeRequestSpec({
        name: item.name || `${req.method || 'GET'} ${url}`,
        folder: folderPrefix,
        method: req.method || 'GET',
        url,
        params,
        headers,
        auth,
        body,
      }),
    );
  }
  return out;
}

export function importPostmanPayload(rawJson) {
  const data = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  if (!data || typeof data !== 'object') {
    throw new Error('Tệp JSON không hợp lệ');
  }

  // Case 1: Postman Environment JSON
  if (
    data._postman_variable_scope === 'environment' ||
    (Array.isArray(data.values) && !Array.isArray(data.item))
  ) {
    return {
      kind: 'environment',
      environment: {
        id: randomUUID(),
        name: String(data.name || 'Môi trường đã nhập'),
        variables: (data.values || [])
          .filter((v) => v && v.key)
          .map((v) => ({
            key: String(v.key).trim(),
            value: String(v.value ?? ''),
            enabled: v.enabled !== false,
          })),
      },
    };
  }

  // Case 2: Postman Collection v2.1 / v2.0
  if (Array.isArray(data.item) || data.info?.schema) {
    const colAuth = data.auth ? extractPostmanAuth(data.auth) : null;
    const requests = parsePostmanItems(data.item || [], '', colAuth, []);
    const variables = Array.isArray(data.variable)
      ? data.variable
          .filter((v) => v && v.key)
          .map((v) => ({
            key: String(v.key).trim(),
            value: String(v.value ?? ''),
            enabled: !v.disabled,
          }))
      : [];

    return {
      kind: 'collection',
      collection: {
        id: randomUUID(),
        name: String(data.info?.name || data.name || 'Bộ sưu tập đã nhập'),
        description: String(data.info?.description || ''),
        requests,
      },
      variables,
    };
  }

  // Case 3: Native AGY Postman bundle
  if (Array.isArray(data.requests) && data.name) {
    return {
      kind: 'collection',
      collection: {
        id: randomUUID(),
        name: String(data.name),
        description: String(data.description || ''),
        requests: data.requests.map((r) => normalizeRequestSpec(r)),
      },
      variables: [],
    };
  }

  throw new Error('Không nhận diện được định dạng nhập: vui lòng cung cấp JSON Postman Collection v2.1 hoặc Postman Environment');
}

export function exportPostmanCollection(collection) {
  const itemsByFolder = new Map();
  const rootItems = [];

  const toPmItem = (req) => {
    const norm = normalizeRequestSpec(req);
    const enabledParams = norm.params.filter((p) => p.enabled && p.key);
    const qs = enabledParams.map((p) => `${p.key}=${p.value}`).join('&');
    const rawUrl = qs ? `${norm.url}${norm.url.includes('?') ? '&' : '?'}${qs}` : norm.url;

    const pmReq = {
      method: norm.method,
      header: norm.headers.map((h) => ({
        key: h.key,
        value: h.value,
        disabled: !h.enabled,
      })),
      url: {
        raw: rawUrl,
        query: norm.params.map((p) => ({
          key: p.key,
          value: p.value,
          disabled: !p.enabled,
        })),
      },
    };

    if (norm.auth.type === 'bearer') {
      pmReq.auth = {
        type: 'bearer',
        bearer: [{ key: 'token', value: norm.auth.bearerToken, type: 'string' }],
      };
    } else if (norm.auth.type === 'basic') {
      pmReq.auth = {
        type: 'basic',
        basic: [
          { key: 'username', value: norm.auth.basicUsername, type: 'string' },
          { key: 'password', value: norm.auth.basicPassword, type: 'string' },
        ],
      };
    } else if (norm.auth.type === 'apikey') {
      pmReq.auth = {
        type: 'apikey',
        apikey: [
          { key: 'key', value: norm.auth.apiKeyName, type: 'string' },
          { key: 'value', value: norm.auth.apiKeyValue, type: 'string' },
          { key: 'in', value: norm.auth.apiKeyIn, type: 'string' },
        ],
      };
    }

    if (norm.body.mode === 'json' || norm.body.mode === 'raw') {
      pmReq.body = {
        mode: 'raw',
        raw: norm.body.raw,
        options: norm.body.mode === 'json' ? { raw: { language: 'json' } } : undefined,
      };
    } else if (norm.body.mode === 'urlencoded') {
      pmReq.body = {
        mode: 'urlencoded',
        urlencoded: norm.body.form.map((f) => ({
          key: f.key,
          value: f.value,
          disabled: !f.enabled,
          type: 'text',
        })),
      };
    }

    return {
      name: norm.name,
      request: pmReq,
      response: [],
    };
  };

  for (const req of collection.requests || []) {
    const pmItem = toPmItem(req);
    if (req.folder) {
      if (!itemsByFolder.has(req.folder)) itemsByFolder.set(req.folder, []);
      itemsByFolder.get(req.folder).push(pmItem);
    } else {
      rootItems.push(pmItem);
    }
  }

  for (const [folderName, children] of itemsByFolder.entries()) {
    rootItems.push({
      name: folderName,
      item: children,
    });
  }

  return {
    info: {
      _postman_id: collection.id || randomUUID(),
      name: collection.name || 'Bộ sưu tập AGY Postman',
      description: collection.description || 'Xuất từ Antigravity Postman Studio',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    item: rootItems,
  };
}

export function prettifyJsonIfValid(text) {
  const str = String(text ?? '');
  try {
    return JSON.stringify(JSON.parse(str), null, 2);
  } catch {
    return str;
  }
}

export function formatAiDiagnosticMarkdown(request, response, options = {}) {
  const redact = options.redactAuth !== false;
  const curlCmd = toCurl(
    redact && request?.auth?.type === 'bearer'
      ? { ...request, auth: { ...request.auth, bearerToken: '<REDACTED_TOKEN>' } }
      : request,
  );

  const lines = [
    '### 🩺 Ảnh chụp chẩn đoán API — Postman Studio',
    '',
    `- **Yêu cầu**: \`${request?.method || 'GET'} ${response?.finalUrl || request?.url || ''}\``,
  ];

  if (response?.error) {
    lines.push(`- **Trạng thái lỗi**: ❌ \`${response.error}\``);
  } else if (response) {
    lines.push(
      `- **Trạng thái phản hồi**: \`${response.status} ${response.statusText || ''}\` · Thời gian \`${response.timings?.totalMs ?? 0}ms\` · Dung lượng \`${response.sizeBytes ?? 0} B\``,
    );
    if (response.timings) {
      const t = response.timings;
      lines.push(
        `- **Biểu đồ thời gian**: DNS \`${t.dnsMs}ms\` | TCP \`${t.tcpMs}ms\` | TLS \`${t.tlsMs}ms\` | TTFB \`${t.ttfbMs}ms\` | Tải xuống \`${t.downloadMs}ms\``,
      );
    }
  }

  lines.push('', '#### Lệnh cURL tái hiện', '```bash', curlCmd, '```');

  if (response?.headers && Object.keys(response.headers).length > 0) {
    const headerPreview = Object.entries(response.headers)
      .slice(0, 12)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
      .join('\n');
    lines.push('', '#### Header phản hồi (trích đoạn)', '```http', headerPreview, '```');
  }

  const bodyText = String(response?.bodyText ?? response?.aggregatedText ?? '').trim();
  if (bodyText) {
    const snippet = bodyText.length > 2400 ? `${bodyText.slice(0, 2400)}\n... [đã rút gọn]` : bodyText;
    lines.push('', '#### Nội dung phản hồi', '```json', snippet, '```');
  }

  lines.push('', 'Vui lòng giúp tôi phân tích phản hồi của API này (nếu có lỗi hoặc điểm nghẽn hiệu năng, hãy chỉ ra nguyên nhân gốc rễ và hướng khắc phục).');
  return lines.join('\n');
}

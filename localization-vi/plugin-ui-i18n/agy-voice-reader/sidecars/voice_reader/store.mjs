/**
 * Persistent storage for Voice Reader settings, history, and vocabulary book.
 * Shared between the Antigravity sidecar and the macOS Quick Action CLI helper.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';

export const EDGE_VOICE_PRESETS = Object.freeze({
  US: [
    { id: 'en-US-AvaMultilingualNeural', label: 'Ava (Nữ) · Giọng tự nhiên đa ngôn ngữ (Khuyên dùng)' },
    { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew (Nam) · Giọng podcast ấm áp (Đa ngôn ngữ)' },
    { id: 'en-US-EmmaMultilingualNeural', label: 'Emma (Nữ) · Hội thoại hằng ngày trong trẻo (Đa ngôn ngữ)' },
    { id: 'en-US-BrianMultilingualNeural', label: 'Brian (Nam) · Trầm ấm, thân thiện (Đa ngôn ngữ)' },
    { id: 'en-US-JennyNeural', label: 'Jenny (Nữ) · Anh-Mỹ chuẩn' },
    { id: 'en-US-AriaNeural', label: 'Aria (Nữ) · Dẫn bản tin' },
    { id: 'en-US-GuyNeural', label: 'Guy (Nam) · Đầy đặn, rõ ràng' },
  ],
  UK: [
    { id: 'en-GB-SoniaNeural', label: 'Sonia (Nữ) · Anh-Anh chuẩn (Khuyên dùng)' },
    { id: 'en-GB-RyanNeural', label: 'Ryan (Nam) · Anh-Anh lịch lãm' },
    { id: 'en-GB-LibbyNeural', label: 'Libby (Nữ) · Anh-Anh nhẹ nhàng' },
  ],
  AU: [
    { id: 'en-AU-WilliamMultilingualNeural', label: 'William (Nam) · Anh-Úc đa ngôn ngữ' },
    { id: 'en-AU-NatashaNeural', label: 'Natasha (Nữ) · Anh-Úc tự nhiên' },
  ],
  ZH: [
    { id: 'zh-CN-XiaoxiaoNeural', label: 'Xiaoxiao (Nữ) · Ấm áp, tự nhiên (Khuyên dùng)' },
    { id: 'zh-CN-YunxiNeural', label: 'Yunxi (Nam) · Tươi sáng, truyền cảm' },
    { id: 'zh-CN-XiaoyiNeural', label: 'Xiaoyi (Nữ) · Hoạt bát, linh hoạt' },
    { id: 'en-US-AvaMultilingualNeural', label: 'Ava (Nữ) · Giọng thống nhất đọc hỗn hợp' },
    { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew (Nam) · Giọng thống nhất đọc hỗn hợp' },
  ],
});

export const SHORTCUT_PRESETS = Object.freeze([
  { keyEquivalent: 'double_opt', display: 'Nhấn đúp ⌥', label: 'Nhấn đúp ⌥ (Nhấn 2 lần Option · Không xung đột, thuận tay nhất)' },
  { keyEquivalent: '~s', display: '⌥S', label: '⌥S (Option + S · Thuận tay trái)' },
  { keyEquivalent: '~d', display: '⌥D', label: '⌥D (Option + D · Kiểu tra từ điển)' },
  { keyEquivalent: '~ ', display: '⌥Space', label: '⌥Space (Option + Space)' },
  { keyEquivalent: 'double_cmd', display: 'Nhấn đúp ⌘', label: 'Nhấn đúp ⌘ (Nhấn 2 lần Command)' },
  { keyEquivalent: '@$e', display: '⌘⇧E', label: '⌘⇧E (Command + Shift + E)' },
  { keyEquivalent: '^~s', display: '⌃⌥S', label: '⌃⌥S (Control + Option + S)' },
]);

export const VOCAB_LEVEL_PRESETS = Object.freeze([
  {
    id: '3500-4500',
    range: '3500 ~ 4500',
    label: '3500 ~ 4500 (CET-4 · Từ vựng cốt lõi tần suất cao)',
    hint: 'Tập trung giao tiếp hằng ngày và cụm động từ phổ biến',
  },
  {
    id: '5000-6500',
    range: '5000 ~ 6500',
    label: '5000 ~ 6500 (CET-6 / IELTS 6.5 · Diễn đạt tự nhiên thực dụng)',
    hint: 'Tập trung phối hợp công việc và thành ngữ thông dụng',
  },
  {
    id: '7000-8000',
    range: '7000 ~ 8000',
    label: '7000 ~ 8000 (Mặc định khuyên dùng · IELTS 7+ / Giao tiếp kỹ thuật nâng cao)',
    hint: 'Tập trung động từ chuẩn xác, cụm từ tự nhiên và cách diễn đạt bản ngữ',
  },
  {
    id: '9000-12000',
    range: '9000 ~ 12000',
    label: '9000 ~ 12000 (GRE / Chuyên sâu bản ngữ · Học thuật & tu từ)',
    hint: 'Tập trung từ vựng nâng cao, sắc thái tinh tế và tu từ',
  },
]);

export const VOCAB_DENSITY_PRESETS = Object.freeze([
  { id: '1-2', count: '1–2', label: 'Mỗi lần 1–2 cụm từ (Nhẹ nhàng, tự nhiên)' },
  { id: '2-3', count: '2–3', label: 'Mỗi lần 2–3 cụm từ (Cân bằng, khuyên dùng)' },
  { id: '4-5', count: '4–5', label: 'Mỗi lần 4–5 cụm từ (Tăng cường chuyên sâu)' },
]);

export const DEFAULT_SETTINGS = Object.freeze({
  engine: 'edge', // 'edge' | 'online' | 'local'
  accent: 'US', // 'US' | 'UK' | 'AU'
  rate: 1.0, // 0.6 ~ 1.5
  smartFastWord: true, // 1-4 English words -> ~120ms instant human dictionary voice
  localVoiceUS: 'Samantha',
  localVoiceUK: 'Daniel',
  localVoiceAU: 'Karen',
  localVoiceZH: 'Tingting',
  edgeVoiceUS: 'en-US-AvaMultilingualNeural',
  edgeVoiceUK: 'en-GB-SoniaNeural',
  edgeVoiceAU: 'en-AU-WilliamMultilingualNeural',
  edgeVoiceZH: 'zh-CN-XiaoxiaoNeural',
  shortcutKey: 'double_opt', // Double-tap Option
  forceTouchEnabled: true, // Trackpad Force Click (stage 2) speaks selection
  forceTouchOnlyInAgy: true, // Only trigger Force Click inside Antigravity
  autoSpeakSelection: true, // Auto-pronounce on mouseup selection inside panel
  clipboardWatch: false, // Watch Cmd+C clipboard changes
  clipboardOnlyInAgy: true, // Only speak clipboard when Antigravity is frontmost
  bilingualPromptEnabled: true, // Auto-inject vocabulary + Chinese-English mixed prompt rule
  vocabLevel: '7000-8000', // Target user vocabulary tier
  vocabPerReply: '2-3', // Number of noteworthy expressions per substantive reply
});

export function isValidKeyEquivalent(val) {
  if (val === 'double_opt' || val === 'double_cmd') return true;
  return typeof val === 'string' && /^[@^~$]+[a-z0-9 ]$/.test(val);
}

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

export function resolvePluginDataDir(customDir) {
  const dir = customDir || join(resolveAppDataDir(), 'plugin_data', 'agy-voice-reader');
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function resolveAudioCacheDir(dataDir) {
  const dir = join(dataDir, 'audio_cache');
  mkdirSync(dir, { recursive: true });
  return dir;
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!existsSync(filePath)) return fallback;
    const raw = readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, value) {
  const dir = dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  try {
    renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      unlinkSync(tmpPath);
    } catch {
      // ignore
    }
    throw err;
  }
}

export function clampRate(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 1.0;
  return Math.round(Math.min(1.5, Math.max(0.6, num)) * 100) / 100;
}

export function sanitizeSettings(patch = {}, current = DEFAULT_SETTINGS) {
  const merged = { ...DEFAULT_SETTINGS, ...current };
  if (patch.engine === 'online' || patch.engine === 'local' || patch.engine === 'edge') {
    merged.engine = patch.engine;
  }
  if (patch.accent === 'US' || patch.accent === 'UK' || patch.accent === 'AU') {
    merged.accent = patch.accent;
  }
  if (patch.rate !== undefined) {
    merged.rate = clampRate(patch.rate);
  }
  for (const key of [
    'localVoiceUS',
    'localVoiceUK',
    'localVoiceAU',
    'localVoiceZH',
    'edgeVoiceUS',
    'edgeVoiceUK',
    'edgeVoiceAU',
    'edgeVoiceZH',
  ]) {
    if (typeof patch[key] === 'string' && patch[key].trim()) {
      merged[key] = patch[key].trim().slice(0, 80);
    }
  }
  if (isValidKeyEquivalent(patch.shortcutKey)) {
    merged.shortcutKey = patch.shortcutKey;
  }
  if (VOCAB_LEVEL_PRESETS.some((p) => p.id === patch.vocabLevel)) {
    merged.vocabLevel = patch.vocabLevel;
  }
  if (VOCAB_DENSITY_PRESETS.some((p) => p.id === patch.vocabPerReply)) {
    merged.vocabPerReply = patch.vocabPerReply;
  }
  for (const key of [
    'autoSpeakSelection',
    'clipboardWatch',
    'clipboardOnlyInAgy',
    'smartFastWord',
    'forceTouchEnabled',
    'forceTouchOnlyInAgy',
    'bilingualPromptEnabled',
  ]) {
    if (typeof patch[key] === 'boolean') {
      merged[key] = patch[key];
    }
  }
  return merged;
}

export function buildPromptRuleMarkdown(settings = DEFAULT_SETTINGS) {
  const s = sanitizeSettings(settings, DEFAULT_SETTINGS);
  const levelPreset =
    VOCAB_LEVEL_PRESETS.find((p) => p.id === s.vocabLevel) || VOCAB_LEVEL_PRESETS[2];
  const densityPreset =
    VOCAB_DENSITY_PRESETS.find((p) => p.id === s.vocabPerReply) || VOCAB_DENSITY_PRESETS[1];

  return [
    '# Voice Reader — Immersive Bilingual & Vocabulary Growth Rule',
    '',
    `The user is expanding their active English vocabulary while working. Their current vocabulary size is around **${levelPreset.range}** words (${levelPreset.hint}).`,
    '',
    'Follow these response guidelines whenever replying in Chinese (unless the user explicitly requests pure Chinese or strict machine-readable output):',
    '',
    '1. **Natural Bilingual Code-Switching (Xuất văn bản xen kẽ song ngữ)**:',
    '   - Naturally weave idiomatic English words, collocations, and short clauses into prose sentences (`xen kẽ song ngữ`) so the user absorbs authentic usage in real context.',
    '   - Never alter code blocks, CLI commands, file paths, identifiers, or strict data formats (JSON/YAML/SQL).',
    '',
    `2. **Targeted Vocabulary Expansion (Mỗi lần lồng ghép ${densityPreset.count} cụm từ đáng học)**:`,
    `   - In each substantive reply, introduce **${densityPreset.count}** high-value, idiomatic English words or phrases calibrated to stretch slightly beyond the **${levelPreset.range}** vocabulary level.`,
    '   - Annotate key expressions inline as `**expression** (nghĩa tiếng Việt)`, or add a compact recap at the end using `- `expression` /IPA/: nghĩa tiếng Việt` so the **Voice Reader** panel automatically extracts them into clickable pronunciation cards.',
    '',
  ].join('\n');
}

export function syncPluginPromptRule(pluginRoot, settings = DEFAULT_SETTINGS) {
  const s = sanitizeSettings(settings, DEFAULT_SETTINGS);
  const rulesDir = join(pluginRoot, 'rules');
  const rulePath = join(rulesDir, 'AGENTS.md');

  if (s.bilingualPromptEnabled === false) {
    try {
      if (existsSync(rulePath)) {
        unlinkSync(rulePath);
      }
    } catch {
      // ignore unlink errors on read-only mounts
    }
    return { active: false, rulePath };
  }

  const content = buildPromptRuleMarkdown(s);
  try {
    if (existsSync(rulePath) && readFileSync(rulePath, 'utf8') === content) {
      return { active: true, rulePath, unchanged: true };
    }
    mkdirSync(rulesDir, { recursive: true });
    const tmpPath = `${rulePath}.${process.pid}.${Date.now()}.tmp`;
    writeFileSync(tmpPath, content, 'utf8');
    renameSync(tmpPath, rulePath);
  } catch {
    // ignore write errors if plugin directory is read-only
  }
  return { active: true, rulePath, unchanged: false };
}

export class VoiceStore {
  constructor(customDataDir) {
    this.dataDir = resolvePluginDataDir(customDataDir);
    this.cacheDir = resolveAudioCacheDir(this.dataDir);
    this.settingsPath = join(this.dataDir, 'settings.json');
    this.historyPath = join(this.dataDir, 'history.json');
    this.vocabPath = join(this.dataDir, 'vocab.json');
    this.pidPath = join(this.dataDir, 'current_tts.pid');
  }

  getSettings() {
    const saved = readJsonSafe(this.settingsPath, {});
    return sanitizeSettings(saved, DEFAULT_SETTINGS);
  }

  updateSettings(patch) {
    const next = sanitizeSettings(patch, this.getSettings());
    writeJsonAtomic(this.settingsPath, next);
    return next;
  }

  getHistory() {
    const list = readJsonSafe(this.historyPath, []);
    return Array.isArray(list) ? list : [];
  }

  addHistory(entry) {
    const text = String(entry.text || '').trim();
    if (!text) return this.getHistory();
    const history = this.getHistory();
    const normalized = text.toLowerCase();
    const filtered = history.filter((item) => String(item.text || '').toLowerCase() !== normalized);
    const nextItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      lang: entry.lang || 'en',
      accent: entry.accent || 'US',
      engine: entry.engine || 'local',
      voice: entry.voice || '',
      source: entry.source || 'manual',
      spokenAt: new Date().toISOString(),
    };
    const next = [nextItem, ...filtered].slice(0, 100);
    writeJsonAtomic(this.historyPath, next);
    return next;
  }

  clearHistory() {
    writeJsonAtomic(this.historyPath, []);
    return [];
  }

  getVocab() {
    const list = readJsonSafe(this.vocabPath, []);
    return Array.isArray(list) ? list : [];
  }

  toggleVocab(text, note = '') {
    const clean = String(text || '').trim();
    if (!clean) return { saved: false, vocab: this.getVocab() };
    const vocab = this.getVocab();
    const key = clean.toLowerCase();
    const idx = vocab.findIndex((item) => String(item.text || '').toLowerCase() === key);
    if (idx >= 0) {
      vocab.splice(idx, 1);
      writeJsonAtomic(this.vocabPath, vocab);
      return { saved: false, vocab };
    }
    const next = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: clean,
        note: String(note || '').trim().slice(0, 200),
        addedAt: new Date().toISOString(),
      },
      ...vocab,
    ].slice(0, 300);
    writeJsonAtomic(this.vocabPath, next);
    return { saved: true, vocab: next };
  }

  removeVocab(text) {
    const clean = String(text || '').trim().toLowerCase();
    const next = this.getVocab().filter((item) => String(item.text || '').toLowerCase() !== clean);
    writeJsonAtomic(this.vocabPath, next);
    return next;
  }

  readActivePid() {
    try {
      if (!existsSync(this.pidPath)) return null;
      const pid = Number.parseInt(readFileSync(this.pidPath, 'utf8').trim(), 10);
      return Number.isInteger(pid) && pid > 1 ? pid : null;
    } catch {
      return null;
    }
  }

  writeActivePid(pid) {
    try {
      if (pid) {
        writeFileSync(this.pidPath, String(pid), 'utf8');
      } else if (existsSync(this.pidPath)) {
        unlinkSync(this.pidPath);
      }
    } catch {
      // ignore pid lock errors
    }
  }
}

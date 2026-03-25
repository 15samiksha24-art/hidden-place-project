// translationEngine.js — Safe auto-translation via Gemini API

const CACHE_KEY = 'hp_trans_v2';

export const SUPPORTED_LANGUAGES = {
  en: { label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  hi: { label: 'Hindi',   nativeLabel: 'हिंदी',    flag: '🇮🇳' },
  kn: { label: 'Kannada', nativeLabel: 'ಕನ್ನಡ',    flag: '🇮🇳' },
  te: { label: 'Telugu',  nativeLabel: 'తెలుగు',   flag: '🇮🇳' },
  ta: { label: 'Tamil',   nativeLabel: 'தமிழ்',    flag: '🇮🇳' },
};

// ── Safe localStorage helpers ──────────────────────────────────
function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // storage full — ignore
  }
}

// ── Flatten { nav: { home: 'Home' } } → { 'nav.home': 'Home' } ─
function flatten(obj, prefix = '') {
  return Object.entries(obj).reduce((acc, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(acc, flatten(v, key));
    } else {
      acc[key] = v;
    }
    return acc;
  }, {});
}

// ── Rebuild nested object from flat keys ──────────────────────
function unflatten(flat) {
  const out = {};
  for (const [key, val] of Object.entries(flat)) {
    const parts = key.split('.');
    let cur = out;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]]) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }
  return out;
}

// ── Translate batch via Gemini ─────────────────────────────────
async function translateBatch(texts, targetLang, apiKey) {
  const langName = SUPPORTED_LANGUAGES[targetLang]?.label || targetLang;
  const prompt = `Translate these UI strings to ${langName}.
Rules:
- Keep {{placeholders}} exactly as-is
- Keep emojis exactly as-is
- Keep ₹ symbol as-is
- Return ONLY a valid JSON array, same order, no markdown, no extra text

${JSON.stringify(texts)}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.1 },
      }),
    }
  );

  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);

  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
  const clean = raw.replace(/```json|```/gi, '').trim();
  return JSON.parse(clean);
}

// ── Main export ───────────────────────────────────────────────
export async function ensureTranslations(enStrings, targetLang, apiKey) {
  // English — return as-is
  if (targetLang === 'en') return enStrings;

  // No API key — silently fall back to English
  if (!apiKey) return enStrings;

  const cache = readCache();
  const cached = cache[targetLang] || {};
  const flat = flatten(enStrings);

  // Find keys not yet translated
  const missing = Object.entries(flat)
    .filter(([k, v]) => typeof v === 'string' && !cached[k])
    .reduce((acc, [k, v]) => { acc[k] = v; return acc; }, {});

  // Everything already cached
  if (Object.keys(missing).length === 0) {
    return unflatten({ ...flat, ...cached });
  }

  // Translate in batches of 40
  const keys   = Object.keys(missing);
  const values = Object.values(missing);
  const newTrans = {};

  for (let i = 0; i < keys.length; i += 40) {
    const bKeys = keys.slice(i, i + 40);
    const bVals = values.slice(i, i + 40);
    try {
      const result = await translateBatch(bVals, targetLang, apiKey);
      bKeys.forEach((k, idx) => {
        newTrans[k] = result[idx] ?? bVals[idx];
      });
    } catch (err) {
      console.warn('[i18n] Batch failed, using English fallback:', err.message);
      bKeys.forEach((k, idx) => { newTrans[k] = bVals[idx]; });
    }
  }

  // Save to cache
  writeCache({ ...cache, [targetLang]: { ...cached, ...newTrans } });

  return unflatten({ ...flat, ...cached, ...newTrans });
}

export function clearTranslationCache() {
  try { localStorage.removeItem(CACHE_KEY); } catch {}
}
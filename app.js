'use strict';
// ---------- state ----------
const KEY = 'eng.v1', GK = 'eng.gkey', AK = 'eng.akey', AR = 'eng.aregion';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const APP_VER = '73';
const defaults = () => ({ words: [], sents: [], days: {}, weak: {}, bank: {}, plan: {}, conv: {}, rv: {}, gram: {}, gx: {}, dayT: {}, wk: {}, wkH: {}, lis: {}, wr: {}, wrDraft: {}, wrDr: null, tab: 'day' });
let S; try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = defaults(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const gkey = () => localStorage.getItem(GK) || '';
const akey = () => localStorage.getItem(AK) || '';
const aregion = () => localStorage.getItem(AR) || '';
const L = s => `<bdi dir="ltr" class="en">${esc(s)}</bdi>`;
let ui = { set: null, sname: '', bt: 'greet', bl: 'all', cvl: 'all', cl: null, bn: false, lt: 'all', brg: 'all', fresh: null, busy: '', msg: '', story: null, cur: null, review: null, filter: '', open: null, last: null, wkopen: false, lisId: null, lis: null, wrv: null, wrLast: null, wrLastFree: null, wrOne: null };

// ---------- Gemini text ----------
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const GWAIT = [0, 800, 2000, 4000];
async function gfetch(url, opts) {
  let last = 0;
  for (let i = 0; i < GWAIT.length; i++) {
    if (GWAIT[i]) await new Promise(res => setTimeout(res, GWAIT[i]));
    let r;
    try { r = await fetch(url, opts); } catch (e) { if (i >= 1) throw new Error('NET'); continue; }
    if (r.status === 500 || r.status === 502 || r.status === 503 || r.status === 504) { last = r.status; continue; }
    return r;
  }
  throw new Error(last ? 'BUSY' : 'NET');
}
async function gemini(prompt, system, audio) {
  const key = gkey(); if (!key) throw new Error('NOKEY');
  const body = { contents: [{ role: 'user', parts: [{ text: prompt }].concat(audio ? [{ inline_data: { mime_type: 'audio/wav', data: audio } }] : []) }], generationConfig: { responseMimeType: 'application/json', temperature: 0.7 } };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  let lastErr;
  for (const m of MODELS) {
    let r;
    try { r = await gfetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) }); } catch (e) { if (e.message === 'BUSY') throw e; lastErr = e; continue; }
    if (r.status === 404) { lastErr = new Error('MODEL'); continue; }
    if (r.status === 400 || r.status === 403) { const j = await r.json().catch(() => ({})); throw new Error(/API key|API_KEY|permission/i.test(JSON.stringify(j)) ? 'BADKEY' : 'BAD:' + ((j.error && j.error.message) || r.status)); }
    if (r.status === 429) throw new Error('QUOTA');
    if (!r.ok) { lastErr = new Error('HTTP' + r.status); continue; }
    const j = await r.json();
    const txt = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).filter(p => !p.thought && p.text).map(p => p.text).join('');
    const clean = txt.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    try { return JSON.parse(clean); } catch (e) { throw new Error('EMPTY'); }
  }
  throw lastErr || new Error('MODEL');
}
function aiErr(e) {
  const m = String(e.message || e);
  try { console.warn('[ai]', m); } catch (x) {}
  const t = { NOKEY: 'حط مفتاح Gemini الأول من تبويب الإعدادات.', BADKEY: 'المفتاح مش مقبول. انسخه كامل من Google AI Studio.', QUOTA: 'خلصت حصتك المجانية من جوجل. مش هترجع في ثواني، استنى شوية أو ارجع بكرة وجرب.', BUSY: 'جوجل مشغول دلوقتي وجربت أكتر من مرة. استنى دقيقة وجرب تاني.', NET: 'مفيش نت أو الخدمة مش مفتوحة من شبكتك.', MODEL: 'الموديل مش متاح بالمفتاح ده حاليا.', EMPTY: 'الرد جه غير مفهوم. جرب تاني.', NOAZ: 'حط مفتاح Azure والمنطقة الأول من الإعدادات.', BADAZ: 'مفتاح Azure أو المنطقة غلط.', NOMIC: 'المتصفح مش واخد إذن الميكروفون. اسمح له من إعدادات الموقع.', NOSPEECH: 'مسمعتش صوت واضح. قرّب من الميكروفون وجرب تاني.' }[m];
  if (t) return t;
  if (m.indexOf('HTTP') === 0) return 'جوجل مردتش صح دلوقتي. استنى دقيقة وجرب تاني.';
  if (m.indexOf('BAD:') === 0) return 'جوجل رفضت الطلب. اتأكد إن المفتاح صح وإن الموديل متاح، وجرب تاني.';
  return 'حصلت مشكلة. استنى دقيقة وجرب تاني.';
}
// ---------- Gemini: سكريبت كامل من فيديو يوتيوب ----------
const YT_PROMPT = 'Watch this video and write down everything that is said, in order. Split the speech into short sentences: one sentence per item, each a complete thought as spoken, about 5 to 15 words. Do not merge two sentences, do not summarise, do not skip anything. For every sentence give these fields: "en" = the exact English words that are spoken, no translation, no rewriting; "a" and "b" = the start and end time in seconds from the beginning of the video as numbers with decimals (for example 12.4), b bigger than a, covering only that sentence; "ph" = the sentence written in plain English letters the way it really sounds when spoken fast, like a pronunciation guide a learner can read out loud, so reductions, linking and swallowed sounds are written as they sound, not letter by letter, and the words that run together are joined with a hyphen. Example: "What are you doing" gives "wuddaya doin". "say" = the same spoken form written in Arabic letters exactly the way an Egyptian would read it out loud, example "واتـشا دُوين". "stress" = the one English word in the sentence that carries the main stress. "blend" = the group of English words that run together and how they sound, like "what are you → واتشا", or "" if nothing blends. Ignore music, silence and anything that is not speech. If the video is longer than 12 minutes, transcribe only the first 12 minutes. Reply ONLY with JSON in exactly this shape: {"sentences":[{"en":"the sentence","a":12.4,"b":16.1,"ph":"wuddaya doin","say":"واتـشا دُوين","stress":"doing","blend":"what are you → واتشا"}]}';
function ytSec(v) {
  if (typeof v === 'number') return v;
  const s = String(v == null ? '' : v).trim(); if (!s) return NaN;
  if (/^\d+(\.\d+)?$/.test(s)) return +s;
  const p = s.split(':').map(x => parseFloat(x));
  if (!p.length || p.some(x => !isFinite(x))) return NaN;
  return p.reduce((t, x) => t * 60 + x, 0);
}
function ytSegs(d) {
  const arr = Array.isArray(d) ? d : ((d && (d.sentences || d.segments || d.lines)) || []);
  const out = [];
  (Array.isArray(arr) ? arr : []).forEach(x => {
    if (!x) return;
    const en = String(x.en || x.text || x.s || '').replace(/\s+/g, ' ').trim();
    const a = ytSec(x.a != null ? x.a : x.start), b = ytSec(x.b != null ? x.b : x.end);
    if (!en || !isFinite(a) || !isFinite(b) || a < 0) return;
    if (b <= a || b - a > 45) return;
    const ph = String(x.ph || x.phon || x.phonetic || '').replace(/\s+/g, ' ').trim();
    const say = String(x.say || x.spoken || x.ar_say || '').replace(/\s+/g, ' ').trim();
    const stress = String(x.stress || x.stressed || '').replace(/\s+/g, ' ').trim();
    const blend = String(x.blend || x.links || '').replace(/\s+/g, ' ').trim();
    out.push({ a: Math.round(a * 10) / 10, b: Math.round(b * 10) / 10, en: en, ph: ph, say: say, stress: stress, blend: blend });
  });
  out.sort((p, q) => p.a - q.a);
  const t0 = Date.now().toString(36);
  return out.map((s, i) => ({ id: 't' + t0 + i, a: s.a, b: s.b, en: s.en, ph: s.ph, say: s.say, stress: s.stress, blend: s.blend, ar: '', tip: '' }));
}
async function gemYT(url) {
  const key = gkey(); if (!key) throw new Error('NOKEY');
  let lastErr = new Error('MODEL');
  const again = () => { const s = String(lastErr.message); return s.indexOf('CUT:') === 0 || s === 'EMPTY' || s === 'NOSENT'; };
  for (const cap of [0, 300]) {
    for (const m of MODELS) {
      const parts = [{ file_data: { file_uri: url } }];
      if (cap) parts[0].video_metadata = { start_offset: '0s', end_offset: cap + 's' };
      parts.push({ text: YT_PROMPT });
      const body = { contents: [{ role: 'user', parts: parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.1 } };
      let r;
      try { r = await gfetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) }); }
      catch (e) { lastErr = e; break; }
      if (r.status === 404) { lastErr = new Error('MODEL'); continue; }
      const j = await r.json().catch(() => ({}));
      if (r.status === 400 || r.status === 403) {
        const msg = String((j.error && j.error.message) || ('HTTP' + r.status)).replace(/\s+/g, ' ');
        if (/api key|API_KEY|permission/i.test(msg)) throw new Error('BADKEY');
        lastErr = new Error('BAD:' + msg.slice(0, 160)); break;
      }
      if (r.status === 429) throw new Error('QUOTA');
      if (!r.ok) { lastErr = new Error('HTTP' + r.status); continue; }
      const cand = (j.candidates || [])[0];
      if (!cand) { const pf = j.promptFeedback || {}; lastErr = new Error(pf.blockReason ? 'REF:' + pf.blockReason : 'EMPTY'); break; }
      const txt = ((cand.content && cand.content.parts) || []).filter(p => !p.thought && p.text).map(p => p.text).join('');
      const clean = String(txt).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
      let data = null;
      try { data = JSON.parse(clean); } catch (e) { data = null; }
      if (!data) { lastErr = new Error('CUT:' + (cand.finishReason || '?')); break; }
      const segs = ytSegs(data);
      if (!segs.length) { lastErr = new Error('NOSENT'); break; }
      return { segs: segs, model: m, capped: !!cap };
    }
    if (!cap && !again()) break;
  }
  throw lastErr;
}
function hlStress(en, w) {
  const t = esc(en); if (!w) return t;
  const e = esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    const re = new RegExp('(^|[^A-Za-z\'])(' + e + ')(?=[^A-Za-z\']|$)', 'i');
    return t.replace(re, (m, p1, p2) => p1 + '<span style="color:var(--warn);font-weight:800;display:inline">' + p2 + '</span>');
  } catch (x) { return t; }
}
function phHTML(s, big) {
  if (!s.ph) return '';
  return '<div dir="ltr" style="color:var(--ac2);font-weight:700;font-size:' + (big ? 17 : 14) + 'px;margin:4px 0 1px">' + esc(s.ph) + '</div>';
}
function sayHTML(s, big) {
  if (!s.say) return '';
  return '<div dir="rtl" style="color:var(--warn);font-weight:600;font-size:' + (big ? 15 : 13) + 'px;margin:0 0 4px;opacity:.92">' + esc(s.say) + '</div>';
}
function sayNote(s) {
  let o = '';
  if (s.stress) o += '<div class="mut">التركيز على: <span dir="ltr"><b style="color:var(--warn)">' + esc(s.stress) + '</b></span></div>';
  if (s.blend) o += '<div class="mut">بيلزقوا: <span dir="ltr">' + esc(s.blend) + '</span></div>';
  return o;
}
function txErr(e) {
  const m = String((e && e.message) || e);
  if (m === 'NOKEY') return 'مفيش مفتاح Gemini. حطه من تبويب الإعدادات الأول.';
  if (m === 'BADKEY') return 'المفتاح مش مقبول للفيديو. اتأكد إنه من Google AI Studio ومفعّل.';
  if (m === 'QUOTA') return 'خلصت الحصة المجانية دلوقتي. استنى شوية وجرب تاني.';
  if (m === 'NET') return 'مفيش نت، أو جوجل مش مفتوحة من الشبكة اللي إنت عليها.';
  if (m === 'MODEL') return 'الموديل مش متاح بالمفتاح ده.';
  if (m.indexOf('REF:') === 0) return 'جوجل رفضت الفيديو (' + m.slice(4) + '). جرّب فيديو تاني.';
  if (m.indexOf('CUT:') === 0) return 'الرد اتقطع قبل ما يخلص (' + m.slice(4) + '). جرّب فيديو أقصر أو أول ١٢ دقيقة بس.';
  if (m === 'NOSENT') return 'رد بس مفيش جمل فيها توقيت. جرّب فيديو تاني.';
  if (m === 'EMPTY') return 'الرد جه فاضي. جرّب تاني.';
  if (m === 'BUSY') return 'جوجل مشغول دلوقتي وجربت أكتر من مرة. استنى دقيقة وجرب تاني.';
  if (m.indexOf('HTTP') === 0) return 'جوجل مردتش صح دلوقتي. استنى دقيقة وجرب تاني.';
  if (m.indexOf('BAD:') === 0) return 'جوجل رفضت الطلب. اتأكد إن الفيديو عام وإن المفتاح صح، وجرب تاني.';
  return 'حصلت مشكلة. استنى دقيقة وجرب تاني.';
}
const SYS = 'You are an English coach for an Egyptian Arabic speaker who wants natural, everyday American English for daily life (home, family, friends, shopping, food, travel, health, hobbies, social situations). Use natural American English. Explanations in simple Egyptian Arabic. Reply ONLY with JSON.';
const WORD_SHAPE = '{"w":"word or phrase","kind":"word|phrasal|idiom|phrase","pos":"part of speech","ar":"short Egyptian Arabic meaning","ex":["2 natural everyday American example sentences"],"work":"one sentence in Egyptian Arabic: when and where in daily life you would say it (add a work note only if it is naturally a work word)","reg":"formal|neutral|casual|slang","colloc":["2-4 common word combinations"],"ask":"one example of how to say it in a real everyday situation"}';
const TOPICS = ['family and home', 'friends and social plans', 'shopping and prices', 'food, cooking and restaurants', 'travel and transport', 'health and the doctor', 'weather and seasons', 'hobbies and free time', 'phone, apps and the internet', 'neighbors and the city', 'feelings and opinions', 'school and learning'];
const kindOf = w => ['word', 'phrasal', 'idiom', 'phrase'].includes(w.kind) ? w.kind : (/\s/.test(String(w.w || '').trim()) ? 'phrase' : 'word');
const KIND_AR = { word: 'كلمة', phrasal: 'Phrasal verb', idiom: 'تعبير', phrase: 'عبارة' };
const isPhr = w => kindOf(w) !== 'word';

// ---------- Gemini TTS ----------
const TTS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
const TTS_VOICES = [['Sulafat', 'دافي'], ['Achird', 'ودود'], ['Puck', 'شبابي'], ['Charon', 'هادي'], ['Orus', 'رصين']];
const TTS_STYLE = 'Warm, natural, relaxed American English, conversational and unhurried, like a friendly young man introducing himself on his first day at work. Not a narrator, no announcer tone, slight smile in the voice.';
const ttsVoice = () => (TTS_VOICES.some(v => v[0] === S.ttsVoice) ? S.ttsVoice : 'Sulafat');
const ttsKey = t => ttsVoice() + '|' + t;
const ttsNameAr = () => (TTS_VOICES.filter(v => v[0] === ttsVoice())[0] || ['', ''])[1];
let ttsPath = '';
const ttsSetPath = p => { ttsPath = p; if (S.ttsPath !== p) { S.ttsPath = p; try { save(); } catch (e) { } } };
const ttsPathAr = () => ({ style: 'Gemini مع ستايل طبيعي', plain: 'Gemini من غير ستايل', browser: 'صوت المتصفح' }[ttsPath]) || (gkey() ? 'لسه ما اتجربش' : 'صوت المتصفح (مفيش مفتاح)');
const ttsSampleTxt = () => { const c = lisIdx()[0]; return (c && c.s && c.s.length > 1) ? (c.s[0][0] + ' ' + c.s[1][0]) : 'Hi, I am Omar. Today is my first day here. I work in a small shop near my house.'; };
const audioCache = new Map(); let player = null;
function pcmToWav(pcm, rate) {
  const b = new ArrayBuffer(44 + pcm.byteLength), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.byteLength, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.byteLength, true);
  new Uint8Array(b, 44).set(new Uint8Array(pcm)); return b;
}
function ttsBlob(data, mimeType) {
  const bin = atob(data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  if (u.length > 4 && String.fromCharCode(u[0], u[1], u[2], u[3]) === 'RIFF') return URL.createObjectURL(new Blob([u], { type: 'audio/wav' }));
  const rm = /rate=(\d+)/.exec(mimeType || ''); const rate = rm ? +rm[1] : 24000;
  return URL.createObjectURL(new Blob([pcmToWav(u.buffer, rate)], { type: 'audio/wav' }));
}
function ttsErr(r, j) {
  const s = JSON.stringify(j || {});
  if (r.status === 429 || /quota|RESOURCE_EXHAUSTED/i.test(s)) return 'QUOTA';
  if (r.status === 400 && /API key not valid|API_KEY_INVALID|invalid api key/i.test(s)) return 'BADKEY';
  return 'MODEL';
}
async function ttsIA(text, key, m) {
  const body = {
    model: m,
    input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: TTS_STYLE }] }] }],
    response_format: { type: 'audio' },
    generation_config: { speech_config: [{ voice: ttsVoice() }] }
  };
  const r = await gfetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(ttsErr(r, j)); }
  const j = await r.json();
  let part = null;
  (j.steps || []).forEach(s => { ((s && s.content) || []).forEach(c => { if (c && c.data && String(c.type || 'audio').indexOf('audio') >= 0) part = c; }); });
  if (!part && j.output_audio && j.output_audio.data) part = j.output_audio;
  if (!part) throw new Error('EMPTY');
  ttsSetPath('style');
  return ttsBlob(part.data, part.mime_type || part.mimeType);
}
async function ttsGC(text, key, m) {
  const body = { contents: [{ parts: [{ text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ttsVoice() } } } } };
  const r = await gfetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(ttsErr(r, j)); }
  const j = await r.json();
  const part = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).find(p => p.inlineData);
  if (!part) throw new Error('EMPTY');
  ttsSetPath('plain');
  return ttsBlob(part.inlineData.data, part.inlineData.mimeType);
}
async function geminiTTS(text) {
  const key = gkey(); if (!key) throw new Error('NOKEY');
  const stop = m => m === 'BUSY' || m === 'QUOTA' || m === 'BADKEY';
  let lastErr;
  for (const m of TTS) {
    try { return await ttsIA(text, key, m); } catch (e) { if (stop(e.message)) throw e; lastErr = e; }
    try { return await ttsGC(text, key, m); } catch (e) { if (stop(e.message)) throw e; lastErr = e; }
  }
  throw lastErr || new Error('MODEL');
}
function browserSpeak(text) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
  const v = speechSynthesis.getVoices().find(x => x.lang === 'en-US'); if (v) u.voice = v; speechSynthesis.speak(u); return true;
}
async function speak(text, noteId) {
  const note = noteId ? $('#' + noteId) : null; const say = t => { if (note) note.textContent = t; };
  if (player) { try { player.pause(); } catch (e) { } }
  if (!gkey()) { if (!browserSpeak(text)) say('مفيش صوت متاح.'); else say('صوت المتصفح (حط مفتاح Gemini لصوت أحسن).'); return; }
  say('بجهز الصوت...');
  try {
    const ck = ttsKey(text); let url = audioCache.get(ck); if (!url) { url = await geminiTTS(text); audioCache.set(ck, url); }
    player = new Audio(url); await player.play(); say('');
  } catch (e) { if (browserSpeak(text)) say('صوت Gemini مش شغال (' + aiErr(e) + ') فشغلت صوت المتصفح.'); else say(aiErr(e)); }
}

// ---------- recording + Azure pronunciation assessment ----------
let rec = null;
async function startRec() {
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { throw new Error('NOMIC'); }
  const mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)); let mr; try { mr = mt ? new MediaRecorder(stream, { mimeType: mt }) : new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(t => t.stop()); throw new Error('BAD:المتصفح مش بيدعم التسجيل. جرب كروم.'); } const chunks = [];
  mr.ondataavailable = e => chunks.push(e.data);
  rec = { mr, chunks, stream, started: Date.now() };
  mr.start();
}
function stopRec() {
  return new Promise(res => {
    const r = rec; rec = null;
    r.mr.onstop = () => { r.stream.getTracks().forEach(t => t.stop()); res(new Blob(r.chunks, { type: r.mr.mimeType })); };
    r.mr.stop();
  });
}
async function toWav16(blob) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let buf; try { buf = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (e) { throw new Error('NOSPEECH'); } ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000), src = off.createBufferSource();
  src.buffer = buf; src.connect(off.destination); src.start();
  const out = await off.startRendering(), f = out.getChannelData(0), pcm = new Int16Array(f.length);
  let peak = 0; for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff; peak = Math.max(peak, Math.abs(s)); }
  return { wav: pcmToWav(pcm.buffer, 16000), sec: buf.duration, peak };
}
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
async function assessGemini(wav, ref) {
  const sys = 'You are a kind, honest English pronunciation coach for an Egyptian Arabic speaker who who wants clear everyday American English. You hear a recording of the learner reading a sentence. First transcribe EXACTLY what you hear, literally, even if it differs from the target sentence. Do not auto-correct. Then compare with the target. Common Egyptian-speaker issues: th (as t/s/z/d), v (as f/b), p (as b), short/long vowels, final consonants, word stress. Never invent problems you cannot hear. If the audio is silent or unclear, set level to "unclear". Write all tips in Egyptian Arabic colloquial; keep English words in English. Return only JSON.';
  const q = 'Target ' + (ref.trim().split(/\s+/).length === 1 ? 'WORD (single word; judge only this word)' : 'sentence') + ': "' + ref + '"\nReturn JSON: {"heard": string (literal transcript), "correct": true if a native American listener would clearly understand it as the target (boolean), "level": "great"|"good"|"needs_work"|"unclear", "missed": [words from target not said or clearly wrong], "focus": [{"word": string, "sound": string like "th" or "v" or "" , "tip": short Egyptian Arabic tip on how to make the sound}], "summary": one short Egyptian Arabic sentence}. At most 4 focus items.';
  const r = await gemini(q, sys, b64(wav)); r.single = ref.trim().split(/\s+/).length === 1; return r;
}
function renderGem(j) {
  let lv = { great: ['good', 'ممتاز تقريبا'], good: ['good', 'كويس'], needs_work: ['mid', 'محتاج شغل'], unclear: ['bad', 'مش واضح'] }[j.level] || ['mid', 'تقدير'];
  if (j.single && typeof j.correct === 'boolean') lv[0] = j.correct ? 'good' : 'bad', lv[1] = j.correct ? 'نطقتها صح' : 'محتاجة تصليح';
  const foc = (Array.isArray(j.focus) ? j.focus : []).slice(0, 4);
  foc.forEach(f => { const p = String(f.sound || '').toLowerCase().trim(); if (p && p.length <= 3) { const x = S.weak[p] || { n: 0 }; x.n++; S.weak[p] = x; } });
  save();
  return `<div class="assess"><div class="scores"><div class="sc ${lv[0]}" style="grid-column:1/-1"><b style="font-size:20px">${lv[1]}</b><small>تقدير تقريبي مش درجة رسمية</small></div></div>
  <div class="note"><b>اللي سمعته منك:</b><br><span dir="ltr">${esc(j.heard || '')}</span></div>
  ${foc.length ? '<div class="note"><b>ركز على:</b><br>' + foc.map(f => `<span dir="ltr">${esc(f.word)}</span>${f.sound ? ' (صوت ' + L(f.sound) + ')' : ''}: ${esc(f.tip || '')}`).join('<br>') + '</div>' : ''}
  ${j.summary ? '<div class="mut">' + esc(j.summary) + '</div>' : ''}
  <div class="mut">ده تقدير من Gemini بيسمع تسجيلك، ممكن يغلط أو يفوّت. مش بديل لمدرس أو لتقييم رسمي. التسجيل بيتبعت لجوجل.</div></div>`;
}
async function assess(blob, ref) {
  const { wav, sec, peak } = await toWav16(blob);
  if (peak < 0.02 || sec < 0.7) throw new Error('NOSPEECH');
  if (sec > 180) throw new Error('BAD:التسجيل أطول من ٣ دقايق. سجل جزء أقصر.');
  if (!(akey() && aregion()) || sec > 29) { if (!gkey()) throw new Error('NOKEY'); return { gem: await assessGemini(wav, ref) }; }
  const cfg = btoa(JSON.stringify({ ReferenceText: ref, GradingSystem: 'HundredMark', Granularity: 'Phoneme', Dimension: 'Comprehensive', EnableMiscue: 'True' }));
  let r; try { r = await fetch('https://' + aregion().trim() + '.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': akey().trim(), 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', 'Pronunciation-Assessment': cfg, Accept: 'application/json' }, body: wav }); } catch (e) { throw new Error('NET'); }
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error('BADAZ');
  if (r.status === 429) throw new Error('QUOTA');
  if (!r.ok) throw new Error('HTTP' + r.status);
  const j = await r.json();
  const nb = j.NBest && j.NBest[0]; if (!nb || j.RecognitionStatus !== 'Success') throw new Error('NOSPEECH');
  return nb;
}
function scoreCls(n) { return n >= 80 ? 'good' : n >= 60 ? 'mid' : 'bad'; }
function renderAssess(nb) {
  const pa = nb.PronunciationAssessment || nb;
  const A = Math.round(pa.AccuracyScore), F = Math.round(pa.FluencyScore), C = Math.round(pa.CompletenessScore), P = Math.round(pa.PronScore);
  const words = (nb.Words || []).map(w => { const a = w.PronunciationAssessment || {}; const sc = Math.round(a.AccuracyScore || 0); const bad = (w.Phonemes || []).filter(p => p.PronunciationAssessment && p.PronunciationAssessment.AccuracyScore < 60).map(p => p.Phoneme); const err = a.ErrorType && a.ErrorType !== 'None' ? a.ErrorType : ''; return { w: w.Word, sc, bad, err }; });
  words.forEach(w => w.bad.forEach(p => { const x = S.weak[p] || { n: 0 }; x.n++; S.weak[p] = x; }));
  save();
  const worst = words.filter(w => w.sc < 70 || w.err).sort((a, b) => a.sc - b.sc).slice(0, 4);
  return `<div class="assess"><div class="scores"><div class="sc ${scoreCls(P)}"><b>${P}</b><small>الإجمالي</small></div><div class="sc ${scoreCls(A)}"><b>${A}</b><small>النطق</small></div><div class="sc ${scoreCls(F)}"><b>${F}</b><small>الطلاقة</small></div><div class="sc ${scoreCls(C)}"><b>${C}</b><small>الاكتمال</small></div></div>
  <div class="wl" dir="ltr">${words.map(w => `<span class="w ${w.err === 'Omission' ? 'bad' : scoreCls(w.sc)}">${esc(w.w)}</span>`).join(' ')}</div>
  ${worst.length ? '<div class="note"><b>ركز على:</b><br>' + worst.map(w => `${L(w.w)} (${w.err === 'Omission' ? 'مسمعتهاش' : w.sc + '%'})${w.bad.length ? ' صوت: ' + L(w.bad.join(' ، ')) : ''}`).join('<br>') + '</div>' : '<div class="note">نطقك واضح على الجملة دي.</div>'}
  <div class="mut">التقييم من Azure على النطق الأمريكي. الأخضر 80+، الأصفر 60 لـ79، الأحمر أقل.</div></div>`;
}
function recBlock(id, ref) {
  return `<div class="recbox" data-ref="${esc(ref)}"><div class="row2"><button class="btn sec small" data-act="say" data-t="${esc(ref)}">🔊 اسمع</button><button class="btn small recbtn" data-act="rec" data-t="${esc(ref)}">🎙 سجل</button></div><div class="mut say"></div><div class="res"></div></div>`;
}
async function onRec(btn) {
  const box = btn.closest('.recbox'), ref = btn.dataset.t, say = box.querySelector('.say'), res = box.querySelector('.res');
  if (!rec) {
    try { await startRec(); } catch (e) { say.textContent = aiErr(e); return; }
    btn.textContent = '⏹ وقف'; btn.classList.add('live'); say.textContent = 'بسجل... اقرا الجملة وبعدين دوس وقف.'; return;
  }
  btn.disabled = true; btn.textContent = '...'; say.textContent = 'بحلل نطقك...';
  try { const blob = await stopRec(); const nb = await assess(blob, ref); res.innerHTML = nb.gem ? renderGem(nb.gem) : renderAssess(nb); say.textContent = ''; } catch (e) { say.textContent = aiErr(e); }
  btn.disabled = false; btn.classList.remove('live'); btn.textContent = '🎙 سجل تاني';
}

// ---------- data helpers ----------
const SRS = [0, 1, 3, 7, 14, 30];
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function addWord(o) {
  const k = String(o.w || '').trim(); if (!k) return null;
  const ex = S.words.find(x => x.w.toLowerCase() === k.toLowerCase()); if (ex) return ex;
  const w = Object.assign({ id: uid(), w: k, added: today(), box: 0, due: today(), ex: [], colloc: [] }, o, { w: k });
  S.words.push(w); const d = S.days[today()] || (S.days[today()] = { words: [], sents: [] }); d.words.push(w.id); return w;
}
function addSent(t, ar) { t = String(t || '').trim(); if (!t || S.sents.find(x => x.t === t)) return null; const s = { id: uid(), t, ar: ar || '', added: today() }; S.sents.push(s); (S.days[today()] || (S.days[today()] = { words: [], sents: [] })).sents.push(s.id); return s; }
const todayWords = () => ((S.days[today()] || {}).words || []).map(id => S.words.find(w => w.id === id)).filter(Boolean);
const todaySents = () => ((S.days[today()] || {}).sents || []).map(id => S.sents.find(w => w.id === id)).filter(Boolean);
const due = () => S.words.filter(w => w.due <= today());
const streak = () => { let n = 0; for (let i = 0; ; i++) { const d = S.days[addDays(-i)]; if (d && (d.words.length || d.sents.length)) n++; else if (i === 0) continue; else break; } return n; };
if (S.tab === 'plan' || S.tab === 'today' || S.tab === 'story') S.tab = 'day';

// ---------- review engine: كلمات وعبارات وجمل وقواعد كلهم بيتراجعوا بنفس النظام ----------
const RBOX = [0, 1, 3, 7, 14, 30, 60, 120];
const rvAll = () => (S.rv = S.rv || {});
const rvGet = k => rvAll()[k] || null;
function rvAdd(k, due, box) { const A = rvAll(); if (!A[k]) A[k] = { b: box || 0, d: due || today(), s: 0, ok: 0, no: 0, l: '' }; return A[k]; }
function dayRec() { const d = today(); const r = S.days[d] || (S.days[d] = { words: [], sents: [] }); r.did = r.did || {}; return r; }
function rvLog(g) { const D = dayRec().did; const v = D.rev = D.rev || { ok: 0, hard: 0, no: 0 }; v[g === 2 ? 'ok' : g === 1 ? 'hard' : 'no']++; }
function rvGrade(k, g) {
  const r = rvAdd(k, today(), 0); r.s = (r.s || 0) + 1; r.l = today();
  if (g === 0) { r.no = (r.no || 0) + 1; r.b = 0; r.d = today(); }
  else if (g === 1) { r.d = addDays(1); }
  else { r.ok = (r.ok || 0) + 1; r.b = Math.min(RBOX.length - 1, (r.b || 0) + 1); r.d = addDays(RBOX[r.b] || 1); }
  rvLog(g); save();
}
function rvSync() {
  const A = rvAll();
  S.words.forEach(w => { if (!A['w:' + w.id]) A['w:' + w.id] = { b: w.box || 0, d: w.due || today(), s: 0, ok: 0, no: 0, l: '' }; });
  S.sents.forEach(s => { if (!A['s:' + s.id]) A['s:' + s.id] = { b: 0, d: s.added || today(), s: 0, ok: 0, no: 0, l: '' }; });
  Object.keys(S.bank || {}).forEach(id => { if (!A['b:' + id]) A['b:' + id] = { b: 0, d: S.bank[id] || today(), s: 0, ok: 0, no: 0, l: '' }; });
  Object.keys(S.gram || {}).forEach(id => { if (!A['g:' + id]) A['g:' + id] = { b: 1, d: S.gram[id] || today(), s: 0, ok: 0, no: 0, l: '' }; });
}
function rvDue() {
  rvSync();
  const t = today(), A = rvAll(), out = [];
  Object.keys(A).forEach(k => { const e = A[k]; if (e && e.d && e.d <= t && !isWorkKey(k)) out.push(k); });
  out.sort((a, b) => ((A[a].b || 0) - (A[b].b || 0)) || String(A[a].d).localeCompare(String(A[b].d)));
  return out;
}
const rvTopicOf = k => k.slice(2).replace(/-\d+$/, '');

// ---------- مفيش محتوى شغل هنا: الشغل مكانه تطبيق خدمة العملاء ----------
const WORK_TOPICS = ['job','wk','warehouse','small','small2','cust','shift','overtime','delivery2','newjob','commute','safe','phone2','money3','d_work','d_boss','d_delivery','d_interview2','followup','interview'];
const WORK_RE = /\b(shifts?|boss|warehouse|overtime|supervisor|colleagues?|coworkers?|customers?|manager|invoices?|employees?|resume|call cent(er|re)|clock in|day off|stock room)\b/i;
// أمثلة المراجعة تبقى من الحياة عمومًا: أي مثال عن الشغل أو الكول سنتر بيتشال
const EXWORK_RE = /\b(customers?|clients?|call cent(er|re)|callers?|manager|boss|supervisor|colleagues?|coworkers?|employees?|employer|refunds?|complaints?|escalat\w*|tickets?|invoices?|polic(y|ies)|warranty|order number|job interview|at work|my work|the company|the office|shift|warehouse|store manager|accounts?|department|representative|agents?|support|deadline|meeting|reports?|project|office|the system|transfer you)\b/i;
const exClean = w => (w && w.ex ? w.ex : []).filter(e => !EXWORK_RE.test(String(e)));
function wEx(w) { return exClean(w).slice(0, 2); }
let exFixDone = false;
function exFix() {
  if (exFixDone || !window.THEMES) return;
  exFixDone = true;
  const map = {};
  (window.THEMES || []).forEach(t => (t.w || []).forEach(x => { if (x && x[0]) map[String(x[0]).toLowerCase().trim()] = x; }));
  let n = 0;
  (S.words || []).forEach(w => {
    const t = map[String(w.w || '').toLowerCase().trim()];
    if (!t) return;
    const bad = !(w.ex || []).length || (w.ex || []).some(e => EXWORK_RE.test(String(e))) || (w.wsit && EXWORK_RE.test(String(w.wsit)));
    if (!bad) return;
    const exs = (t[2] || []).slice(0, 6), ars = (t[6] || []).slice(0, 6);
    if (!exs.length) return;
    w.ex = exs; w.wsit = t[5] || w.wsit;
    if (t[3]) w.good = t[3].slice(); if (t[4]) w.bad = t[4].slice();
    const arx = {}; exs.forEach((e, i) => { if (ars[i]) arx[e] = ars[i]; });
    w.arx = Object.assign({}, w.arx || {}, arx);
    delete w.work; n++;
  });
  if (n) { try { save(); } catch (e) { } }
}
async function wGenEx(w) {
  const sys = 'You write simple natural American English examples for an Egyptian learner. Everyday life only: home, family, friends, food, shopping, travel, health, hobbies, weekend plans. Never call-center, customer service, job interviews, bosses or office scenes. Egyptian Arabic meanings must be colloquial Egyptian, not literal translation. Reply only with JSON.';
  const q = 'Word or phrase: "' + w.w + '"\nWrite 6 different short everyday sentences (4 to 9 words each) that use it naturally in different real-life situations, and for each one its Egyptian Arabic meaning. Also give "wsit": one short Egyptian Arabic line about where people say it.\nReply JSON: {"examples":[{"en":"sentence","ar":"المعنى بالمصري"}],"wsit":"..."}';
  const j = await gemini(q, sys);
  const arr = (j.examples || []).filter(x => x && x.en);
  if (!arr.length) throw new Error('EMPTY');
  w.ex = arr.map(x => String(x.en).trim());
  const arx = {}; arr.forEach(x => { if (x.ar) arx[String(x.en).trim()] = String(x.ar).trim(); });
  w.arx = Object.assign({}, w.arx || {}, arx);
  if (j.wsit) w.wsit = j.wsit;
  delete w.work; save();
}
function isWorkKey(k) {
  if (!k) return false;
  if (k[0] === 'b') return WORK_TOPICS.indexOf(rvTopicOf(k)) > -1;
  if (k[0] === 'w') { const w = S.words.find(x => x.id === k.slice(2)); if (!w) return false; return WORK_RE.test(String(w.w || '') + ' ' + (w.ex || []).join(' ') + ' ' + String(w.wsit || '')); }
  if (k[0] === 's') { const x = S.sents.find(y => y.id === k.slice(2)); if (!x) return false; return WORK_RE.test(String(x.t || '')); }
  return false;
}
function rvItem(k) {
  if (!k) return null;
  const t = k[0], id = k.slice(2);
  if (t === 'w') { const w = S.words.find(x => x.id === id); return w ? { t: 'w', k: k, w: w } : null; }
  if (t === 's') { const s = S.sents.find(x => x.id === id); return s ? { t: 's', k: k, s: s } : null; }
  if (t === 'b') { const tp = rvTopicOf(k), n = +id.slice(tp.length + 1), row = (window.BANKD[tp] || [])[n - 1]; return row ? { t: 'b', k: k, en: row[0], ar: row[1], tp: tp } : null; }
  if (t === 'g') { const g = (window.GRAM || []).find(x => x.id === id); return g ? { t: 'g', k: k, g: g } : null; }
  return null;
}
const RV_TN = { w: 'كلمة أو عبارة', s: 'جملة', b: 'جملة', g: 'قاعدة' };
async function rvStart() {
  const q = rvDue(), tps = [];
  q.forEach(k => { if (k[0] === 'b') { const tp = rvTopicOf(k); if (!window.BANKD[tp] && tps.indexOf(tp) < 0) tps.push(tp); } });
  if (tps.length) await bLoad(tps);
  ui.rvq = q.slice(0, 15); ui.rvi = 0; ui.rvshow = false; ui.rvstat = { ok: 0, hard: 0, no: 0 };
  render(); window.scrollTo(0, 0);
}
const rvMastered = () => { const A = rvAll(); return Object.keys(A).filter(k => (A[k].b || 0) >= 4).length; };
function rvStatLine() {
  const A = rvAll(), ks = Object.keys(A);
  const now = rvDue().length;
  const soon = ks.filter(k => { const e = A[k]; return e.d > today() && e.d <= addDays(2); }).length;
  return { all: ks.length, now: now, soon: soon, mast: rvMastered() };
}
function vRev() {
  const st = rvStatLine();
  if (ui.rvq && ui.rvq.length && ui.rvi < ui.rvq.length) return vRevCard();
  if (ui.rvq && ui.rvi >= ui.rvq.length) {
    const s = ui.rvstat || { ok: 0, hard: 0, no: 0 }, n = s.ok + s.hard + s.no;
    ui.rvq = null;
    return '<div class="card"><h2>خلصت المراجعة ✓</h2><div class="stats"><div><b>' + n + '</b><small>راجعتهم</small></div><div><b>' + s.ok + '</b><small>فاكرها</small></div><div><b>' + s.hard + '</b><small>صعبة</small></div><div><b>' + s.no + '</b><small>نسيتها</small></div></div>'
      + '<div class="note ok">اللي قلت عليه «نسيتها» رجع تاني في المراجعة، واللي فاكرها هيبعد أكتر. النظام بيوسّع المسافات لوحده.</div>'
      + '<div class="mut">المستحق تاني: ' + rvDue().length + ' · بكرة وبعده: ' + rvStatLine().soon + '</div></div>'
      + '<div class="card"><h2>حالتك</h2><div class="mut">كل اللي في المراجعة: ' + st.all + ' عنصر · متقن: ' + st.mast + '</div><button class="btn sec" data-act="rvgo">شوف اللي مستحق تاني</button></div>';
  }
  const c = { w: 0, s: 0, b: 0, g: 0 };
  rvDue().forEach(k => { c[k[0]] = (c[k[0]] || 0) + 1; });
  if (!st.now) return '<div class="card"><h2>المراجعة</h2><div class="mut">مفيش حاجة مستحقة دلوقتي. كله راجع في ميعاده.</div><div class="stats"><div><b>' + st.all + '</b><small>في المراجعة</small></div><div><b>' + st.soon + '</b><small>قريب</small></div><div><b>' + st.mast + '</b><small>متقن</small></div></div><div class="note">أول ما توصل ميعاد أي عنصر هيتحط هنا لوحده. تقدر تراجع بدري في أي وقت.</div><button class="btn sec" data-act="rvearly">راجع بدري</button></div>';
  return '<div class="card"><h2>المراجعة</h2><div class="mut">كلمات وعبارات وجمل وقواعد — كلهم في طابور واحد. بتتراجع قبل ما تنسى، واللي بتنساه بيرجع أسرع.</div>'
    + '<div class="stats"><div><b>' + st.now + '</b><small>مستحق النهاردة</small></div><div><b>' + st.all + '</b><small>الكل</small></div><div><b>' + st.soon + '</b><small>قريب</small></div><div><b>' + st.mast + '</b><small>متقن</small></div></div>'
    + '<div class="chipsx">' + [['w', 'كلمة'], ['s', 'جملة مكتبة'], ['b', 'جملة جاهزة'], ['g', 'قاعدة']].filter(x => c[x[0]]).map(x => '<span>' + x[1] + ' × ' + c[x[0]] + '</span>').join('') + '</div>'
    + '<button class="btn" data-act="rvstart">ابدأ المراجعة (' + Math.min(30, st.now) + ')</button>'
    + '<div class="mut" style="margin-top:8px">الجلسة بحد أقصى ٣٠ عنصر عشان تخلصها. الباقي بيكمل بعدها.</div></div>';
}
function vRevCard() {
  const k = ui.rvq[ui.rvi], it = rvItem(k), e = rvGet(k) || { b: 0 };
  if (!it) { ui.rvi++; return vRev(); }
  const n = ui.rvq.length, left = n - ui.rvi;
  const rev = (it.t === 's' || it.t === 'b') && (e.b || 0) >= 2 && ui.rvi % 3 === 2;
  let front = '', back = '', say = '';
  if (it.t === 'w') {
    front = L(it.w.w); say = it.w.w;
    const exs = wEx(it.w);
    back = '<div class="ar">' + esc(it.w.ar || '') + '</div>' + (it.w.wsit && !EXWORK_RE.test(String(it.w.wsit)) ? '<div class="wsit">بتتقال فين: ' + esc(it.w.wsit) + '</div>' : '')
      + exs.map(x => '<div class="ex">' + L(x) + '</div>' + (exAr(it.w, x) ? '<div class="ar exar">' + esc(exAr(it.w, x)) + '</div>' : '')).join('')
      + (it.w.work && !EXWORK_RE.test(String(it.w.work)) ? '<div class="note">💡 ' + esc(it.w.work) + '</div>' : '')
      + (exs.length ? '' : '<div class="note">مفيش أمثلة من الحياة للكلمة دي. <button class="btn sec small" data-act="wgenex" data-id="' + it.w.id + '">جيب أمثلة من الحياة</button></div>');
  } else if (it.t === 's') {
    if (rev) { front = '<div class="ar" style="font-size:19px">' + esc(it.s.ar || '') + '</div>'; back = '<div class="big">' + L(it.s.t) + '</div>'; say = it.s.t; }
    else { front = L(it.s.t); back = '<div class="ar">' + esc(it.s.ar || '') + '</div>'; say = it.s.t; }
  } else if (it.t === 'b') {
    const tp = bFind(it.tp);
    if (rev) { front = '<div class="ar" style="font-size:19px">' + esc(it.ar) + '</div>'; back = '<div class="big">' + L(it.en) + '</div>'; say = it.en; }
    else { front = L(it.en); back = '<div class="ar">' + esc(it.ar) + '</div>' + (tp ? '<div class="mut">موضوع: ' + esc(tp.n) + '</div>' : ''); say = it.en; }
  } else {
    front = '<div style="font-size:19px;font-weight:700">' + esc(it.g.n) + '</div>';
    const b0 = (it.g.r || [])[0] || {};
    back = '<div class="ar">' + esc(b0.h || '') + '</div><div class="ex">' + esc(b0.x || '') + '</div>' + ((b0.ex || []).slice(0, 2).map(x => '<div class="ex">' + L(x[0]) + '</div><div class="ar">' + esc(x[1] || '') + '</div>').join(''));
  }
  const bar = Math.round((n - left) * 100 / n);
  return '<div class="card"><h2>مراجعة · ' + RV_TN[it.t] + '</h2><div class="prog"><div style="width:' + bar + '%"></div></div><div class="mut">' + (n - left) + ' من ' + n + ' · فاضل ' + left + '</div></div>'
    + '<div class="card"><div class="rv"><div class="mut">' + (rev ? 'قولها بالإنجليزي' : 'إيه معناها وإزاي تستخدمها؟') + '</div><div class="big">' + front + '</div>'
    + (say ? '<button class="btn sec small" data-act="say" data-t="' + esc(say) + '">🔊 اسمع</button><div class="mut say"></div>' : '')
    + (ui.rvshow ? '<div style="text-align:start;margin-top:10px">' + back + '</div><div class="row2" style="display:flex;gap:8px;margin-top:12px"><button class="btn del" data-act="rvg" data-v="0">نسيتها</button><button class="btn sec" data-act="rvg" data-v="1">صعبة</button><button class="btn" data-act="rvg" data-v="2">فاكرها</button></div>'
      : '<button class="btn" data-act="rvshow">اظهر الإجابة</button>') + '</div></div>';
}

// ---------- خطة اليوم: بلان واحد بالترتيب ----------
function dayT() {
  const d = S.dayT = S.dayT || {};
  return { bank: d.bank || 15, rev: d.rev || 30, wr: d.wr !== 0, story: d.story !== 0, clip: d.clip !== 0, gram: d.gram !== 0, conv: d.conv !== 0, lis: d.lis !== 0 };
}
function daySnap() { const r = dayRec(); if (r.due0 == null) { r.due0 = rvDue().length; save(); } return r; }
function dayStats() {
  const r = daySnap(), D = r.did || {};
  const rev = D.rev || { ok: 0, hard: 0, no: 0 };
  const revN = (rev.ok || 0) + (rev.hard || 0) + (rev.no || 0);
  return {
    newItems: todayWords().length + todaySents().length,
    readToday: Object.keys((S.read && S.read.done) || {}).filter(k => S.read.done[k] === today()).length,
    newDone: todayWords().filter(w => (w.box || 0) > 0 || (S.bank && S.bank[w.id])).length + todaySents().filter(x => S.bank && S.bank[x.id]).length,
    newTgt: todayWords().length + todaySents().length,
    bankToday: Object.keys(S.bank || {}).filter(k => S.bank[k] === today()).length,
    revN: revN, due0: r.due0 || 0, dueNow: rvDue().length,
    convToday: Object.keys(S.conv || {}).filter(k => S.conv[k] === today()).length,
    clipToday: Object.keys(S.clipDone || {}).filter(k => S.clipDone[k] === today()).length,
    gramToday: Object.keys(S.gram || {}).filter(k => S.gram[k] === today()).length,
    story: D.story ? 1 : 0, lisToday: (D.lis || 0), streak: streak()
  };
}
function daySteps() {
  const s = dayStats(), t = dayT(), out = [], rd = isRevDay();
  if (!rd) out.push({ k: 'new', n: 'جديد النهاردة', d: '٣ كلمات + عبارتين + ٥ جمل من موضوع اليوم', got: Math.min(s.newDone, s.newTgt || 10), tgt: s.newTgt || 10 });
  const rvT = rd ? (s.due0 || 0) : Math.min(s.due0 || 0, 15);
  out.push({ k: 'rev', n: rd ? 'مراجعة الأسبوع' : 'مراجعة المستحق', d: !s.due0 ? 'مفيش مستحق — لو حبيت راجع بدري' : rd ? ('يوم المراجعة الخفيف: المستحق كله (' + s.due0 + ') من غير جديد') : (s.due0 > 15 ? 'المستحق ' + s.due0 + ' — هدف النهاردة ١٥ كارت بس' : 'المستحق النهاردة ' + s.due0 + ' عنصر'), got: Math.min(s.revN, rvT), tgt: rvT });
  if (!rd && t.lis) out.push({ k: 'lis', n: 'مقطع استماع', d: 'اسمع من غير نص، وبعدين جاوب', got: Math.min(s.lisToday, 1), tgt: 1 });
  if (!rd && t.bank) out.push({ k: 'bank', n: 'جمل جديدة من المكتبة', d: 'علّم على جمل حفظتها من خطوتك', got: Math.min(s.bankToday, t.bank), tgt: t.bank });
  if (!rd && t.wr) out.push({ k: 'wr', n: 'كتابة', d: 'اكتب ٣ إلى ٥ جمل بالإنجليزي وخلّي التصحيح يقولك الغلط', got: Math.min(wrTodayN(), 1), tgt: 1 });
  if (!rd && t.gram) out.push({ k: 'gram', n: 'قاعدة الأسبوع', d: 'اقرا القاعدة وافهم أمثلتها', got: Math.min(s.gramToday, 1), tgt: 1 });
  if (!rd && t.conv) out.push({ k: 'conv', n: 'حوار الأسبوع', d: 'اقرا الحوار كامل بصوت عالي', got: Math.min(s.convToday, 1), tgt: 1 });
  if (t.story) out.push({ k: 'story', n: 'قصة من كلماتك', d: 'اسمع كل جزء وقلّده', got: s.story, tgt: 1 });
  if (t.clip && clAll().length) out.push({ k: 'clip', n: 'مقطع واحد', d: 'مقطع من فيلم أو مسلسل: اسمع وقلّد', got: Math.min(s.clipToday, 1), tgt: 1 });
  out.forEach(x => { x.done = x.tgt === 0 ? true : x.got >= x.tgt; });
  return out;
}
const dayPct = () => { const L2 = daySteps().filter(x => x.tgt > 0); const d = L2.filter(x => x.done).length; return { d: d, n: L2.length, pc: L2.length ? Math.round(d * 100 / L2.length) : 0 }; };
function dayNext() { const L2 = daySteps(); return (L2.find(x => !x.done) || L2[L2.length - 1] || {}).k || 'new'; }

// ---------- الخطة الأسبوعية: الأسبوع بيتقسم لأجزاء، والشكل اليومي ثابت ----------
const WKD = ['السبت', 'الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];
const WKS = ['سبت', 'حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة'];
const dYmd = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
const dAddD = (d, n) => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return dYmd(x); };
const dowOf = d => new Date(d + 'T00:00:00').getDay();
const wkSat = d => dAddD(d, -((dowOf(d) + 1) % 7));
const wkIdx = (w, d) => Math.round((new Date(d + 'T00:00:00') - new Date(w.s + 'T00:00:00')) / 86400000);
function wkStats(w) {
  const out = { days: [], rev: 0, bank: 0, act: 0 };
  const BK = Object.keys(S.bank || {}), GR = Object.keys(S.gram || {}), CV = Object.keys(S.conv || {}), CL = Object.keys(S.clipDone || {});
  for (let i = 0; i < 7; i++) {
    const d = dAddD(w.s, i), r = S.days[d] || {}, did = r.did || {};
    const nw = (r.words || []).length + (r.sents || []).length;
    const v = did.rev ? ((did.rev.ok || 0) + (did.rev.hard || 0) + (did.rev.no || 0)) : 0;
    const b = BK.filter(k => S.bank[k] === d).length;
    const g = GR.filter(k => S.gram[k] === d).length;
    const c = CV.filter(k => S.conv[k] === d).length;
    const cl = CL.filter(k => S.clipDone[k] === d).length;
    const st = did.story ? 1 : 0;
    const ls = did.lis ? 1 : 0;
    const tot = nw + v + b + g + c + cl + st + ls;
    out.rev += v; out.bank += b;
    if (tot) out.act++;
    out.days.push({ d: d, nw: nw, v: v, b: b, g: g, c: c, cl: cl, st: st, ls: ls, tot: tot });
  }
  return out;
}
function wkArchive(w) {
  const st = wkStats(w);
  S.wkH = S.wkH || {};
  S.wkH[w.s] = { n: w.n || 1, th: w.th || '', gr: w.gr || '', cv: w.cv || '', act: st.act, rev: st.rev, bank: st.bank };
  const ks = Object.keys(S.wkH).sort();
  while (ks.length > 12) delete S.wkH[ks.shift()];
}
function wkGet() {
  S.wk = S.wk || {};
  const w = S.wk, s0 = wkSat(today());
  if (!w.s) { w.s = s0; w.n = 1; w.goal = { rev: 120, bank: 120 }; w.used = { th: [], gr: [], cv: [] }; save(); }
  else if (w.s !== s0) {
    if (w.s > s0) w.s = s0;
    let guard = 0;
    while (w.s < s0 && guard++ < 60) { wkArchive(w); w.s = dAddD(w.s, 7); w.n = (w.n || 1) + 1; }
    if (w.s !== s0) w.s = s0;
    w.th = ''; w.gr = ''; w.cv = '';
    w.goal = w.goal || { rev: 120, bank: 120 };
    w.used = w.used || { th: [], gr: [], cv: [] };
    save();
  }
  return w;
}
function wkFill(w) {
  let ch = false;
  if (!w.goal) { w.goal = { rev: 120, bank: 120 }; ch = true; }
  if (!w.used) { w.used = { th: [], gr: [], cv: [] }; ch = true; }
  const u = w.used;
  if (!w.th) {
    const cur = (S.plan && S.plan.cur) || 0;
    const ids = (((PLAN[cur] || {}).ids) || []).concat(bIdx().map(t => t.id));
    let pick = '', i, t;
    for (i = 0; i < ids.length; i++) { t = bFind(ids[i]); if (!t) continue; if (u.th.indexOf(ids[i]) >= 0) continue; if (bTopicDone(ids[i]) >= t.c) continue; pick = ids[i]; break; }
    if (!pick) {
      u.th = [];
      for (i = 0; i < bIdx().length; i++) { if (bTopicDone(bIdx()[i].id) < bIdx()[i].c) { pick = bIdx()[i].id; break; } }
    }
    if (!pick && bIdx().length) pick = bIdx()[0].id;
    if (pick) { w.th = pick; if (u.th.indexOf(pick) < 0) u.th.push(pick); ch = true; }
  }
  if (!w.gr && window.GRAM && gIdx().length) {
    let g = null, i;
    for (i = 0; i < gIdx().length; i++) { if (!gDone(gIdx()[i].id) && u.gr.indexOf(gIdx()[i].id) < 0) { g = gIdx()[i]; break; } }
    if (!g) { for (i = 0; i < gIdx().length; i++) { if (!gDone(gIdx()[i].id)) { g = gIdx()[i]; break; } } }
    if (!g) g = gIdx()[0];
    if (g) { w.gr = g.id; if (u.gr.indexOf(g.id) < 0) u.gr.push(g.id); ch = true; }
  }
  if (!w.cv && cIdx().length) {
    let c = null, i;
    for (i = 0; i < cIdx().length; i++) { if (!cDone(cIdx()[i].id) && u.cv.indexOf(cIdx()[i].id) < 0) { c = cIdx()[i]; break; } }
    if (!c) { for (i = 0; i < cIdx().length; i++) { if (!cDone(cIdx()[i].id)) { c = cIdx()[i]; break; } } }
    if (!c) c = cIdx()[0];
    if (c) { w.cv = c.id; if (u.cv.indexOf(c.id) < 0) u.cv.push(c.id); ch = true; }
  }
  if (ch) save();
  return w;
}
const isRevDay = () => wkIdx(wkGet(), today()) === 6;
function vWeek() {
  const w = wkFill(wkGet()), st = wkStats(w), g = w.goal || { rev: 120, bank: 120 };
  const di = Math.max(0, Math.min(6, wkIdx(w, today()))), end = dAddD(w.s, 6), rd = di === 6;
  if (!window.GRAM && !gTried) gLoad().then(ok => { if (ok) render(); });
  const dots = st.days.map((x, i) => '<div style="flex:1;text-align:center;padding:6px 0;border-radius:10px;background:' + (i === di ? 'rgba(45,212,167,.16)' : 'rgba(255,255,255,.04)') + ';border:1px solid ' + (i === di ? 'var(--ac)' : 'transparent') + '"><div style="font-size:10px;color:var(--mut)">' + WKS[i] + '</div><div style="font-size:13px;font-weight:700;color:' + (x.tot ? 'var(--ac)' : 'var(--mut)') + '">' + (x.tot ? '✓' : i === di ? '•' : '·') + '</div></div>').join('');
  const bar = (n, t, lab) => '<div class="mut">' + lab + ' · ' + n + ' من ' + t + '</div><div class="prog"><div style="width:' + (t ? Math.min(100, Math.round(n * 100 / t)) : 0) + '%"></div></div>';
  const thT = bFind(w.th), grT = (w.gr && window.GRAM) ? gFind(w.gr) : null, cvT = w.cv ? cIdx().filter(x => x.id === w.cv)[0] : null;
  const prow = (n, meta, act) => '<div class="pstep" data-act="' + act + '"><div class="pnum">›</div><div class="pbody"><div class="pname">' + esc(n) + '</div><div class="pmeta">' + esc(meta) + '</div></div></div>';
  let h = '<div class="card"><h2>خطة الأسبوع ' + (w.n || 1) + '</h2><div class="mut">' + w.s + ' ← ' + end + ' · يوم ' + (di + 1) + ' من ٧ · ' + (rd ? 'النهاردة مراجعة خفيفة' : 'النهاردة يوم دراسة') + '</div><div style="display:flex;gap:4px;margin:10px 0">' + dots + '</div>'
    + bar(st.act, 6, 'أيام اشتغلت فيها') + bar(st.rev, g.rev, 'مراجعة') + bar(st.bank, g.bank, 'جمل من المكتبة')
    + '<div class="mut" style="margin-top:12px">الجزء بتاع الأسبوع ده — هو اللي بيتغير كل أسبوع، والشكل اليومي ثابت:</div>'
    + prow('موضوع الأسبوع: ' + (thT ? thT.n : 'بيتحمّل'), thT ? (bTopicDone(w.th) + ' من ' + thT.c + ' جملة') : '', 'wkt')
    + prow('قاعدة الأسبوع: ' + (grT ? grT.n : 'بيتحمّل'), gDone(w.gr) ? 'خلصتها ✓' : (grT ? 'شرح + أمثلة' : ''), 'wkg')
    + prow('حوار الأسبوع: ' + (cvT ? cvT.n : 'بيتحمّل'), cDone(w.cv) ? 'خلصته ✓' : (cvT ? cvT.c + ' تبادل' : ''), 'wkc')
    + '<button class="btn sec" data-act="wkopen">' + (ui.wkopen ? 'اقفل خطة الأسبوع' : 'خطة الأسبوع كاملة') + '</button></div>';
  if (!ui.wkopen) return h;
  const rows = st.days.map((x, i) => {
    const meta = i > di ? 'لسه' : (x.tot ? ('جديد ' + x.nw + ' · مراجعة ' + x.v + ' · جمل ' + x.b + (x.g ? ' · قاعدة' : '') + (x.c ? ' · حوار' : '') + (x.st ? ' · قصة' : '') + (x.cl ? ' · مقطع' : '') + (x.ls ? ' · استماع' : '')) : (i === di ? 'لسه مبدأتش النهاردة' : 'مفيش نشاط'));
    return '<div class="pstep ' + (x.tot ? 'done' : i === di ? 'now' : '') + '"><div class="pnum">' + (x.tot ? '✓' : (i + 1)) + '</div><div class="pbody"><div class="pname">' + WKD[i] + (i === 6 ? ' · مراجعة خفيفة' : ' · دراسة') + '</div><div class="pmeta">' + esc(meta) + '</div></div></div>';
  }).join('');
  const prevK = Object.keys(S.wkH || {}).sort().filter(k => k < w.s).pop();
  const pv = prevK ? S.wkH[prevK] : null;
  return h + '<div class="card"><h2>الأسبوع يوم بيوم</h2><div class="mut">الشكل ثابت كل يوم: جديد ← مراجعة ← قواعد ← حوار ← قصة ← مقطع. اللي بيتغير هو الجزء: موضوع الأسبوع وقاعدته وحواره. يوم الجمعة مراجعة خفيفة من غير جديد.</div>' + rows
    + (pv ? '<div class="note">الأسبوع ' + pv.n + ': ' + pv.act + ' أيام · ' + pv.rev + ' مراجعة · ' + pv.bank + ' جملة.</div>' : '') + '</div>'
    + '<div class="card"><h2>أهداف الأسبوع</h2><div class="mut">هدف المراجعة (عناصر في الأسبوع)</div><div class="seg">' + [90, 120, 150, 180].map(n => '<button data-act="wkgoal" data-id="rev:' + n + '" class="' + (g.rev === n ? 'on' : '') + '">' + n + '</button>').join('') + '</div>'
    + '<div class="mut" style="margin-top:8px">جمل من المكتبة (في الأسبوع)</div><div class="seg">' + [60, 120, 180, 240].map(n => '<button data-act="wkgoal" data-id="bank:' + n + '" class="' + (g.bank === n ? 'on' : '') + '">' + n + '</button>').join('') + '</div>'
    + '<div class="mut" style="margin-top:8px">الأسبوع بيبدأ السبت ويخلص الجمعة. كل ما أسبوع يخلص، التطبيق يفتح أسبوع جديد لوحده بموضوع وقاعدة وحوار جداد، ويسجّل اللي عملته في الأسبوع اللي فات.</div></div>';
}
function vDay() {
  const st = dayStats(), L2 = daySteps(), p = dayPct(), t = dayT();
  const cur = (S.plan && S.plan.cur) || 0, cs = PLAN[cur] || { n: '', d: '' };
  const nx = dayNext();
  const row = x => '<div class="pstep ' + (x.done ? 'done' : x.k === nx ? 'now' : '') + '" data-act="dgo" data-id="' + x.k + '"><div class="pnum">' + (x.done ? '✓' : (L2.indexOf(x) + 1)) + '</div><div class="pbody"><div class="pname">' + esc(x.n) + '</div><div class="pmeta">' + esc(x.d) + ' · ' + x.got + '/' + (x.tgt || '—') + '</div><div class="pbar"><div style="width:' + (x.tgt ? Math.min(100, Math.round(x.got * 100 / x.tgt)) : 100) + '%"></div></div></div></div>';
  return vWeek() + '<div class="card"><h2>الخطة التفصيلية</h2><div class="mut">' + today() + ' · ' + (p.d === p.n ? 'خلصت خطة النهاردة ✓' : 'فاضل ' + (p.n - p.d) + ' ' + (p.n - p.d === 1 ? 'خطوة' : 'خطوات')) + '</div>'
    + '<div class="prog"><div style="width:' + p.pc + '%"></div></div><div class="mut">' + p.d + ' من ' + p.n + ' خطوات (' + p.pc + '%)</div>'
    + '<div class="stats"><div><b>' + st.streak + '</b><small>يوم ورا بعض</small></div><div><b>' + st.dueNow + '</b><small>مستحق للمراجعة</small></div><div><b>' + st.newItems + '</b><small>جديد النهاردة</small></div></div>'
    + '<button class="btn" data-act="dstart">' + (p.d === p.n ? 'ابدأ مراجعة زيادة' : 'كمّل من الخطوة اللي بعدها ←') + '</button>'
    + (p.d === p.n ? '<div class="note ok">النهاردة كملت. أي حاجة زيادة بتحسب لك برضه.</div>' : '')
    + '<div class="mut" style="margin-top:8px">' + (isRevDay() ? 'النهاردة يوم مراجعة خفيف: مفيش جديد، راجع المستحق كله. لو فاضي خد قصة أو مقطع، وبكرة نبدأ أسبوع جديد.' : 'الترتيب مقصود: جديد ← مراجعة ← استماع ← جمل ← كتابة ← قواعد ← حوار ← قصة ← مقطع. لو مش فاضي لكل ده، اعمل أول خطوتين بس وهما الأهم.') + '</div></div>'
    + '<div class="card"><h2>خطوات النهاردة</h2>' + L2.map(row).join('') + '<div class="mut" style="margin-top:10px">دوس على أي خطوة تروح لها.</div></div>'
    + '<div class="card"><h2>خطتك الكبيرة</h2><div class="mut">إنت في الخطوة ' + (cur + 1) + ' من ' + PLAN.length + ': <b>' + esc(cs.n) + '</b></div><div class="mut">' + esc(cs.d || '') + '</div><button class="btn sec" data-act="pstep" data-id="' + cur + '">افتح الخطوة دي</button><button class="btn sec" data-act="dtab" data-id="prog">شوف تقدمك كله</button></div>'
    + '<div class="card"><h2>ظبط الخطة</h2><div class="mut">جمل جديدة في اليوم</div><div class="seg">' + [10, 15, 20, 30].map(n => '<button data-act="dtgt" data-id="' + n + '" class="' + (t.bank === n ? 'on' : '') + '">' + n + '</button>').join('') + '</div>'
    + '<div class="mut" style="margin-top:8px">الخطوات الاختيارية</div><div class="seg">' + [['lis', 'استماع'], ['wr', 'كتابة'], ['gram', 'قواعد'], ['conv', 'حوار'], ['story', 'قصة'], ['clip', 'مقطع']].map(x => '<button data-act="dtog" data-id="' + x[0] + '" class="' + (t[x[0]] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div>';
}
const DAY3 = { new: 12, rev: 15, lis: 3 };
let d3t = { k: '', end: 0, on: false, over: false };
setInterval(() => {
  if (!d3t.on) return;
  const left = d3t.end - Date.now(), el = document.getElementById('tRem');
  if (left <= 0) { d3t.on = false; d3t.over = true; render(); return; }
  if (el) { const m = Math.floor(left / 60000), sc = Math.floor((left % 60000) / 1000); el.textContent = m + ':' + (sc < 10 ? '0' : '') + sc; }
}, 1000);
function day3Steps() {
  const s = dayStats();
  const out = [
    { k: 'new', n: 'جديد', d: '٣ كلمات + عبارتين + ٥ جمل', got: Math.min(s.newDone, s.newTgt || 10), tgt: s.newTgt || 10, mins: DAY3.new },
    { k: 'rev', n: 'مراجعة', d: '١٥ كارت بس من المستحق', got: Math.min(s.revN, 15), tgt: Math.min(s.due0 || 0, 15), mins: DAY3.rev },
    { k: 'lis', n: 'استماع سريع', d: 'مقطع واحد من غير نص', got: Math.min(s.lisToday, 1), tgt: 1, mins: DAY3.lis }
  ];
  out.forEach(x => { x.done = x.tgt === 0 ? true : x.got >= x.tgt; });
  return out;
}
const d3next = () => { const L2 = day3Steps(); return (L2.find(x => !x.done) || L2[L2.length - 1] || {}).k || 'new'; };
function d3start(k) {
  const x = day3Steps().find(y => y.k === k) || { mins: 10 };
  d3t = { k: k, end: Date.now() + (x.mins || 10) * 60000, on: true, over: false };
  render();
  setTimeout(() => { dayGo(k); }, 60);
}
function d3strip() {
  if (!d3t.on) return '';
  const x = day3Steps().find(y => y.k === d3t.k) || {};
  return '<div class="card" style="position:sticky;top:6px;z-index:9;display:flex;align-items:center;justify-content:space-between;gap:10px"><div>⏱ <b id="tRem">…</b> · ' + esc(x.n || '') + '</div><button class="btn del small" data-act="d3stop">وقف</button></div>';
}
function d3row(x, i) {
  const run = d3t.on && d3t.k === x.k;
  return '<div class="pstep ' + (x.done ? 'done' : (run ? 'now' : '')) + '"><div class="pnum">' + (x.done ? '✓' : (i + 1)) + '</div><div class="pbody">'
    + '<div class="pname">' + esc(x.n) + ' <span style="color:var(--mut);font-weight:400">· ' + x.mins + ' دقايق</span></div>'
    + '<div class="pmeta">' + esc(x.d) + ' · ' + x.got + ' من ' + (x.tgt || '—') + '</div>'
    + '<div class="pbar"><div style="width:' + (x.tgt ? Math.min(100, Math.round(x.got * 100 / x.tgt)) : 100) + '%"></div></div>'
    + '<button class="btn ' + (x.done ? 'sec ' : '') + 'small" data-act="d3go" data-id="' + x.k + '" style="margin-top:6px">' + (run ? 'شغال دلوقتي' : x.done ? 'افتح تاني' : 'ابدأ') + '</button>'
    + '</div></div>';
}
function vDay3() {
  const L2 = day3Steps(), doneN = L2.filter(x => x.done).length, all = doneN === L2.length;
  const mins = L2.reduce((a, x) => a + x.mins, 0);
  return '<div class="card"><h2>خطة النهاردة</h2>'
    + '<div class="mut">' + (all ? 'خلصت النهاردة ✓' : L2.length + ' خطوات · حوالي ' + mins + ' دقيقة') + ' · ' + doneN + ' من ' + L2.length + ' خلصوا</div>'
    + '<div class="prog"><div style="width:' + Math.round(doneN * 100 / L2.length) + '%"></div></div>'
    + '<div class="mut">مستواك: <b>' + cefrLv() + '</b> · الجديد بيتجاب من مستواك · <button class="btn sec small" data-act="dtab" data-id="cefr">المنهج</button></div>'
    + (all ? '<div class="note ok">خلصت النهاردة ✓ اللي جاي اختياري. لو عندك وقت زيادة افتحه تحت.</div>'
          : '<button class="btn" data-act="d3go" data-id="' + d3next() + '">ابدأ الخطوة اللي بعدها ←</button>')
    + (d3t.over ? '<div class="mut">خلص وقت الخطوة. اللي عملته محسوب، والباقي بكرة.</div>' : '')
    + '</div>'
    + '<div class="card"><h2>الخطوات</h2>' + L2.map(d3row).join('') + '<div class="mut" style="margin-top:10px">كل خطوة بمؤقتها. لو الوقت خلص، اللي عملته محسوب وكمّل عادي.</div></div>';
}
function vDayExtraRead() {
  const s = dayStats(), done = s.readToday > 0;
  return '<div class="card"><h2>لو عندك وقت زيادة</h2><div class="mut">حاجات اختيارية بره الـ٣٠ دقيقة. مش جزء من خطة النهاردة.</div>'
    + '<div class="pstep ' + (done ? 'done' : '') + '"><div class="pnum">' + (done ? '✓' : '📖') + '</div><div class="pbody"><div class="pname">قراية · ٨ دقايق</div><div class="pmeta">نص قصير + أسئلة فهم' + (done ? ' · خلصت نص النهاردة' : '') + '</div>'
    + '<button class="btn sec small" data-act="d3go" data-id="read" style="margin-top:6px">' + (done ? 'افتح تاني' : 'اقرا نص') + '</button></div></div></div>';
}
function vDayAll() {
  let h = vDay3() + '<button class="btn sec" data-act="dextra">' + (ui.extra ? '↑ اقفل الزيادة' : '＋ لو عندك وقت زيادة') + '</button>';
  if (ui.extra) h += vDayExtraRead() + vDay() + vToday() + vStory();
  return h;
}

// ---------- القواعد: شرح بالمصري + أمثلة + تمرين من جمل التطبيق ----------
const gIdx = () => window.GRAM || [];
let gTried = false;
function gLoad() {
  if (window.GRAM) return Promise.resolve(true);
  if (gTried) return Promise.resolve(false);
  gTried = true;
  return new Promise(res => { const s = document.createElement('script'); s.src = 'gram/index.js?v=1'; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });
}
const gFind = id => gIdx().find(x => x.id === id);
const gDone = id => (S.gram || {})[id];
const gTopicCount = g => (g.t || []).reduce((a, id) => { const t = bFind(id); return a + (t ? t.c : 0); }, 0);
const gTopicDoneN = g => (g.t || []).reduce((a, id) => a + bTopicDone(id), 0);
function vGram() {
  if (!window.GRAM) { gLoad().then(ok => { if (ok) render(); }); return '<div class="card"><div class="mut">بحمّل القواعد...</div></div>'; }
  if (ui.gid) return vGramOne(ui.gid);
  const all = gIdx(), dn = all.filter(g => gDone(g.id)).length;
  const pc = all.length ? Math.round(dn * 100 / all.length) : 0;
  const PHG = ['أساسيات', 'متوسط', 'متقدم'];
  let h = '', ph = -1;
  all.forEach((g, i) => {
    if (g.ph !== ph) { ph = g.ph; h += '<div class="phase">' + PHG[ph] + '</div>'; }
    const d1 = gDone(g.id), tot = gTopicCount(g), dnn = gTopicDoneN(g);
    h += '<div class="pstep ' + (d1 ? 'done' : '') + '" data-act="gopen" data-id="' + g.id + '"><div class="pnum">' + (d1 ? '✓' : (i + 1)) + '</div><div class="pbody"><div class="pname">' + esc(g.n) + '</div><div class="pmeta">' + esc(g.d || '') + (tot ? ' · ' + dnn + '/' + tot + ' جملة للتمرين' : '') + '</div></div></div>';
  });
  return '<div class="card"><h2>القواعد</h2><div class="mut">كل قاعدة مشروحة بالمصري، بأمثلة من الحياة اليومية، ووراها جمل جاهزة في التطبيق تتمرن عليها. القواعد مربوطة بجمل موجودة عندك أصلاً، مش حاجة لوحدها.</div><div class="prog"><div style="width:' + pc + '%"></div></div><div class="mut">فهمت ' + dn + ' من ' + all.length + ' قاعدة (' + pc + '%)</div><button class="btn" data-act="gnext">' + (dn ? 'كمّل في القاعدة اللي بعدها' : 'ابدأ من أول قاعدة') + '</button></div>'
    + '<div class="card"><h2>القواعد (' + all.length + ')</h2>' + (h || '<div class="mut">مفيش قواعد لسه.</div>') + '</div>';
}
function vGramOne(id) {
  const g = gFind(id);
  if (!g) { ui.gid = null; return vGram(); }
  const d1 = gDone(id), tot = gTopicCount(g), dnn = gTopicDoneN(g);
  const extra = (S.gx || {})[id] || [];
  const blk = (b, i) => '<div class="card"><h2>' + esc(b.h) + '</h2><div class="ex">' + esc(b.x) + '</div>'
    + (b.ex || []).map(x => '<div class="sent"><div class="ex">' + L(x[0]) + '</div><div class="ar">' + esc(x[1] || '') + '</div><button class="btn sec small sayb" data-act="say" data-t="' + esc(x[0]) + '">🔊 اسمع</button></div>').join('')
    + (b.m && b.m.length ? '<div class="note"><b>غلطة شائعة:</b> <span dir="ltr">' + esc(b.m[0]) + '</span> ✕ → <span dir="ltr">' + esc(b.m[1]) + '</span> ✓' + (b.m[2] ? '<div class="mut">' + esc(b.m[2]) + '</div>' : '') + '</div>' : '')
    + '</div>';
  return '<div class="card"><div class="row2" style="display:flex;gap:8px"><button class="btn sec small" data-act="gback">→ كل القواعد</button></div><h2>' + esc(g.n) + '</h2><div class="mut">' + esc(g.d || '') + '</div>'
    + '<button class="btn ' + (d1 ? 'sec' : '') + '" data-act="gdone" data-id="' + id + '">' + (d1 ? '✓ فهمتها' : 'علّم إني فهمت القاعدة') + '</button>'
    + (tot ? '<button class="btn sec" data-act="gpractice" data-id="' + id + '">تمرين: ' + tot + ' جملة (' + dnn + ' خلصتهم)</button>' : '')
    + (gkey() ? '<button class="btn sec" data-act="gmore" data-id="' + id + '">أمثلة تانية من جيمناي</button>' : '')
    + '<div class="mut" id="gmsg"></div></div>'
    + (g.r || []).map(blk).join('')
    + (extra.length ? '<div class="card"><h2>أمثلة زيادة</h2>' + extra.map(x => '<div class="sent"><div class="ex">' + L(x.en) + '</div><div class="ar">' + esc(x.ar || '') + '</div></div>').join('') + '</div>' : '');
}
async function gMore(id) {
  const g = gFind(id), el = document.getElementById('gmsg');
  if (el) el.textContent = 'بجيب أمثلة...';
  try {
    const r = await gemini('Grammar lesson for an Egyptian Arabic learner: "' + g.n + '" (' + (g.d || '') + '). Write 3 short, natural, everyday American English example sentences that show this rule clearly. Daily life only (home, family, shopping, food, travel, health, friends). For each: "en" = the sentence, "ar" = its Egyptian Arabic meaning. Reply with JSON {"ex":[{"en":"","ar":""}]}', SYS);
    const ex = (r.ex || []).filter(x => x && x.en);
    if (!ex.length) throw new Error('EMPTY');
    S.gx = S.gx || {}; S.gx[id] = ex; save(); render();
  } catch (e) { if (el) el.textContent = aiErr(e); }
}

// ---------- تقدمي: نظرة واحدة على اللي بتتعلمه ----------
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const maxDate = o => { let m = ''; Object.keys(o || {}).forEach(k => { const v = o[k]; if (isDate(v) && v > m) m = v; }); return m; };
function lastDid() {
  const lisMax = (() => { let m = ''; Object.keys(S.lis || {}).forEach(k => { const v = (S.lis[k] || {}).d; if (isDate(v) && v > m) m = v; }); return m; })();
  const r = { conv: maxDate(S.conv), clip: maxDate(S.clipDone), gram: maxDate(S.gram), story: '', rev: '', lis: lisMax };
  Object.keys(S.days || {}).forEach(d => { const x = S.days[d]; if (!x || !x.did) return; if (x.did.story && d > r.story) r.story = d; if (x.did.lis && d > r.lis) r.lis = d; const v = x.did.rev; if (v && ((v.ok || 0) + (v.hard || 0) + (v.no || 0)) > 0 && d > r.rev) r.rev = d; });
  return r;
}
const daysAgo = d => { if (!d) return null; const t = new Date(today() + 'T00:00:00'), x = new Date(d + 'T00:00:00'); return Math.round((t - x) / 86400000); };
function weekBars() {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(-i), r = S.days[d] || {}, did = r.did || {};
    const v = did.rev ? ((did.rev.ok || 0) + (did.rev.hard || 0) + (did.rev.no || 0)) : 0;
    const n = (r.words || []).length + (r.sents || []).length;
    const b = Object.keys(S.bank || {}).filter(k => S.bank[k] === d).length;
    out.push({ d: d, n: n + b, rev: v, tot: n + b + v });
  }
  return out;
}
function weakItems() {
  const A = rvAll(), out = [];
  Object.keys(A).forEach(k => { const e = A[k]; if ((e.no || 0) > 0) out.push({ k: k, no: e.no, b: e.b || 0 }); });
  out.sort((a, b) => (b.no - a.no) || (a.b - b.b));
  return out.slice(0, 6);
}
function weakTopics() {
  const out = [];
  bIdx().forEach(t => { const d = bTopicDone(t.id); if (d > 0 && d < t.c) out.push({ id: t.id, n: t.n, d: d, c: t.c, pc: Math.round(d * 100 / t.c) }); });
  out.sort((a, b) => a.pc - b.pc);
  return out.slice(0, 5);
}
function vLisCard() {
  if (!window.LIS) { if (!lisTried) lisLoad().then(ok => { if (ok) render(); }); return '<div class="card"><h2>الاستماع</h2><div class="mut">بحمّل...</div></div>'; }
  const all = lisIdx(), dn = all.filter(c => lisRec(c.id)).length;
  const bl = all.filter(c => { const r = lisRec(c.id); return r && r.blind; }).length;
  const recs = all.map(c => lisRec(c.id)).filter(r => r && r.tot);
  const avg = recs.length ? Math.round(recs.reduce((a, r) => a + r.sc * 100 / r.tot, 0) / recs.length) : 0;
  const pc = all.length ? Math.round(dn * 100 / all.length) : 0;
  return '<div class="card"><h2>الاستماع</h2><div class="stats"><div><b>' + dn + '/' + all.length + '</b><small>مقاطع خلصتها</small></div><div><b>' + bl + '</b><small>سمعتها من غير نص</small></div><div><b>' + (recs.length ? avg + '%' : '—') + '</b><small>متوسط الفهم</small></div></div><div class="prog"><div style="width:' + pc + '%"></div></div><button class="btn sec" data-act="dtab" data-id="lis">افتح مكتبة الاستماع</button></div>';
}
// ---------- المنهج: مستويات + اختبار تحديد المستوى ----------
const cefrLv = () => (window.CEFR && window.CEFR.indexOf(S.cefr && S.cefr.lv) >= 0 ? S.cefr.lv : 'A1');
const cefrSet = lv => { S.cefr = Object.assign({}, S.cefr || {}, { lv: lv, at: today() }); save(); };
function cefrMyItems(lv) {
  const w = S.words.filter(x => cefrWord(x.w) === lv).length;
  const sn = S.sents.filter(x => cefrSent([x.t, x.ar, 0]) === lv).length;
  return w + sn;
}
let cefrBankBusy = false;
function cefrBankAll() {
  if (cefrBankBusy) return;
  const ids = bIdx().map(t => t.id).filter(id => !(window.BANKD || {})[id]);
  if (!ids.length) return;
  cefrBankBusy = true;
  (async () => {
    try {
      for (let i = 0; i < ids.length; i += 6) {
        await bLoad(ids.slice(i, i + 6));
        await new Promise(r => setTimeout(r, 80));
        if (ui.place) break;
      }
    } catch (e) { }
    cefrBankBusy = false;
    if (S.tab === 'cefr') render();
  })();
}
function cefrBankLoaded() {
  const out = {}; (window.CEFR || []).forEach(l => out[l] = 0);
  Object.keys(window.BANKD || {}).forEach(t => (window.BANKD[t] || []).forEach(r => { const l = cefrSent(r); if (out[l] != null) out[l]++; }));
  return out;
}
function cefrCounts(lv) {
  const g = window.GRAM || [], l = window.LIS || [];
  return { g: g.filter((x, i) => cefrGram(x, i, g) === lv).length, l: l.filter(x => cefrLis(x) === lv).length };
}
function placeScore() {
  const per = {}; window.CEFR.forEach(l => per[l] = { ok: 0, n: 0 });
  window.CEFR_PLACE.forEach((q, i) => { per[q.lv].n++; if (ui.place.ans[i] === q.a) per[q.lv].ok++; });
  let lv = 'A1';
  window.CEFR.forEach(L => { if (per[L].ok >= 3) lv = L; else if (L !== 'A1') return; });
  let done = 'A1';
  for (const L of window.CEFR) { if (per[L].ok >= 3) done = L; else break; }
  return { per: per, lv: done };
}
function vPlace() {
  const P = ui.place, q = window.CEFR_PLACE[P.i], n = window.CEFR_PLACE.length;
  if (!q) {
    const r = placeScore();
    if (!P.saved) { cefrSet(r.lv); P.saved = 1; }
    const rows = window.CEFR.map(L => '<div class="mut">' + L + ' — ' + esc(window.CEFR_AR[L]) + ': ' + r.per[L].ok + ' من ' + r.per[L].n + '</div>').join('');
    return '<div class="card"><h2>نتيجة اختبار المستوى</h2><div class="note ok">مستواك: <b>' + r.lv + ' — ' + esc(window.CEFR_AR[r.lv]) + '</b></div>'
      + '<div class="mut">' + esc(window.CEFR_H[r.lv] || '') + '</div>' + rows
      + '<button class="btn" data-act="cplace">خلّي خطتي على المستوى ده</button><button class="btn sec small" data-act="cplaceagain">اعمل الاختبار تاني</button></div>';
  }
  const opts = q.o.map((o, k) => '<button class="btn sec small" data-act="cans" data-v="' + k + '" style="margin-top:6px">' + esc(o) + '</button>').join('');
  return '<div class="card"><h2>اختبار تحديد المستوى</h2><div class="prog"><div style="width:' + Math.round(P.i * 100 / n) + '%"></div></div><div class="mut">سؤال ' + (P.i + 1) + ' من ' + n + ' · ' + esc(q.lv) + ' · ' + esc(q.sk) + '</div>'
    + '<div class="ex" dir="ltr" style="margin-top:10px">' + esc(q.q) + '</div>' + opts
    + '<button class="btn sec small" data-act="cquit" style="margin-top:10px">وقف الاختبار</button></div>';
}

// ---------- القراية: نصوص طويلة + أسئلة فهم ----------
const readTried = true;
const readLoad = () => Promise.resolve(!!window.READ);
const readIdx = () => window.READ || [];
const readFind = id => readIdx().filter(x => x.id === id)[0];
function readState() { S.read = S.read || {}; S.read.done = S.read.done || {}; S.read.ans = S.read.ans || {}; return S.read; }
function readNear() {
  const i = cefrIdx(cefrLv());
  const all = readIdx();
  const near = all.filter(r => Math.abs(cefrIdx(r.lv) - i) <= 1);
  return (near.length ? near : all).slice().sort((a, b) => Math.abs(cefrIdx(a.lv) - i) - Math.abs(cefrIdx(b.lv) - i));
}
function vRead() {
  if (ui.rd && readFind(ui.rd)) return vReadOne();
  if (!window.READ) { if (!readTried) readLoad().then(ok => { if (ok) render(); }); return '<div class="card"><div class="mut">بحمّل النصوص…</div></div>'; }
  const L2 = readNear(), st = readState();
  const doneN = L2.filter(r => st.done[r.id]).length;
  const rows = L2.map(r => {
    const words = String(r.text).split(/\s+/).length;
    const ans = st.ans[r.id] || {}, ok = r.q.filter((q, i) => ans[i] === q.a).length;
    const fin = r.q.every((q, i) => ans[i] != null);
    return '<div class="it" data-act="rdopen" data-id="' + r.id + '"><div class="wh"><div><b>' + esc(r.t) + '</b></div><span class="chip">' + r.lv + '</span></div>'
      + '<div class="mut">' + words + ' كلمة · حوالي ' + r.min + ' دقايق قراية' + (fin ? ' · ' + ok + ' من ' + r.q.length + ' في الأسئلة' : '') + (st.done[r.id] ? ' · خلصته ✓' : '') + '</div></div>';
  }).join('');
  return '<div class="card"><h2>القراية</h2><div class="mut">نصوص حقيقية بمستواك، مش جمل. اقرا النص كامل الأول من غير ما توقف، وبعدين جاوب أسئلة الفهم. الكلمات الصعبة تحت النص بمعناها بالمصري.</div>'
    + '<div class="stats"><div><b>' + L2.length + '</b><small>نص لمستواك</small></div><div><b>' + doneN + '</b><small>خلصتهم</small></div></div>'
    + '<button class="btn" data-act="rdrand">اقرا نص عشوائي</button></div>'
    + '<div class="card"><h2>النصوص (' + L2.length + ')</h2>' + (rows || '<div class="mut">مفيش نصوص لسه.</div>') + '</div>';
}
function vReadOne() {
  const r = readFind(ui.rd);
  if (!r) { ui.rd = null; return vRead(); }
  const st = readState(), ans = st.ans[r.id] || {};
  const words = String(r.text).split(/\s+/).length;
  const paras = String(r.text).split(/\n+/).map(t => '<p class="rdp">' + esc(t) + '</p>').join('');
  const gl = (r.gl || []).map(g => '<div class="rdg"><b dir="ltr">' + esc(g[0]) + '</b><span>' + esc(g[1]) + '</span></div>').join('');
  const answered = r.q.filter((q, i) => ans[i] != null).length;
  const okN = r.q.filter((q, i) => ans[i] === q.a).length;
  const qs = r.q.map((q, i) => {
    const picked = ans[i];
    const opts = q.o.map((o, k) => {
      let cls = 'btn sec small';
      if (picked != null) { if (k === q.a) cls = 'btn small'; else if (k === picked) cls = 'btn del small'; }
      return '<button class="' + cls + '" data-act="rdans" data-v="' + i + ':' + k + '" style="margin-top:6px;text-align:left;direction:ltr">' + esc(o) + '</button>';
    }).join('');
    return '<div class="card"><div class="mut">سؤال ' + (i + 1) + ' من ' + r.q.length + '</div><div style="margin:6px 0" dir="ltr">' + esc(q.q) + '</div>' + opts + '</div>';
  }).join('');
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="rdback">→ كل النصوص</button></div><h2>' + esc(r.t) + '</h2>'
    + '<div class="mut"><span class="chip">' + r.lv + '</span> ' + words + ' كلمة · حوالي ' + r.min + ' دقايق</div>'
    + '<div class="mut" style="margin-top:8px">اقرا من غير ما توقف. بعدين انزل للأسئلة.</div></div>'
    + '<div class="card rdcard"><div class="rdtext">' + paras + '</div></div>'
    + (gl ? '<div class="card"><h2>كلمات صعبة</h2>' + gl + '</div>' : '')
    + '<div class="card"><h2>الفهم</h2><div class="mut">' + (answered ? answered + ' من ' + r.q.length + ' اتجاوبوا · ' + okN + ' صح' : 'لسه ما جاوبتش') + '</div>'
    + (answered === r.q.length ? '<div class="note ok">نتيجتك: ' + okN + ' من ' + r.q.length + (okN >= r.q.length - 1 ? ' — فهمك للنص كويس' : ' — اقرا النص تاني للأجزاء اللي غلطت فيها') + '</div>' : '')
    + '<button class="btn ' + (st.done[r.id] ? 'sec ' : '') + '" data-act="rddone" data-id="' + r.id + '">' + (st.done[r.id] ? '✓ خلصت النص ده' : 'علّم إني خلصت النص') + '</button></div>'
    + qs;
}
// ---------- اختبار الانتقال بين المستويات ----------
function cefrPassed() { S.cefr = S.cefr || {}; S.cefr.passed = S.cefr.passed || {}; return S.cefr.passed; }
function cefrStat(L) {
  const cur = cefrIdx(cefrLv()), i = cefrIdx(L), p = cefrPassed();
  if (i < cur || p[L]) return 'done';
  if (i === cur) return 'here';
  if (i === cur + 1 && p[cefrLv()]) return 'open';
  return 'lock';
}
const EXIT_N = 3;
function exitPool(lv) {
  const all = [], i = cefrIdx(lv);
  Object.keys(window.BANKD || {}).forEach(t => (window.BANKD[t] || []).forEach(r => { if (r && r[1]) all.push(r); }));
  const near = r => Math.abs(cefrIdx(window.cefrSent(r)) - i);
  let sents = all.filter(r => near(r) === 0);
  if (sents.length < EXIT_N * 2) sents = all.filter(r => near(r) <= 1);
  if (sents.length < EXIT_N * 2) sents = all.filter(r => near(r) <= 2);
  const W = (window.DAILYW || []).filter(w => w && w[0] && w[1]);
  let words = W.filter(w => cefrWord(w[0]) === lv);
  if (words.length < EXIT_N) words = W.filter(w => Math.abs(cefrIdx(cefrWord(w[0])) - i) <= 1);
  if (words.length < EXIT_N) words = W.filter(w => Math.abs(cefrIdx(cefrWord(w[0])) - i) <= 2);
  return { sents: sents, words: words };
}
async function exitEnsure(lv) {
  const need = EXIT_N * 4;
  const have = () => exitPool(lv).sents.length;
  if (have() >= need && (exitPool(lv).words.length >= EXIT_N)) return;
  const ids = bIdx().map(t => t.id).filter(id => !(window.BANKD || {})[id]);
  for (let i = 0; i < ids.length; i += 6) {
    await bLoad(ids.slice(i, i + 6));
    if (ui.exam) { ui.exam.prog = Math.round((i + 6) * 100 / Math.max(1, ids.length)); render(); }
    if (have() >= need && exitPool(lv).words.length >= EXIT_N) break;
  }
}
function exSay(t) {
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'en-US'; u.rate = 0.92;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { }
}
function exitBuild(lv) {
  const P = exitPool(lv), rnd = a => a.slice().sort(() => Math.random() - .5);
  const S6 = rnd(P.sents).slice(0, EXIT_N * 2);
  const G6 = rnd((window.CEFR_EXIT_G || {})[lv] || []).slice(0, EXIT_N);
  const W6 = rnd(P.words).slice(0, EXIT_N);
  const qs = [];
  S6.slice(0, EXIT_N).forEach(r => {
    const others = rnd(S6.filter(x => x[0] !== r[0])).slice(0, 3).map(x => x[0]);
    const opts = rnd([r[0]].concat(others));
    qs.push({ sec: 0, ask: 'اسمع الجملة، وبعدين اختار اللي سمعته', say: r[0], opts: opts, a: opts.indexOf(r[0]) });
  });
  S6.slice(EXIT_N, EXIT_N * 2).forEach(r => {
    const others = rnd(P.sents.filter(x => x[1] !== r[1])).slice(0, 3).map(x => x[1]);
    const opts = rnd([r[1]].concat(others));
    qs.push({ sec: 1, ask: 'معنى الجملة إيه؟', show: r[0], opts: opts, a: opts.indexOf(r[1]) });
  });
  G6.forEach(g => qs.push({ sec: 2, ask: 'اختار الصح', show: g.q, opts: g.o, a: g.a }));
  W6.forEach(w => {
    const others = rnd((window.DAILYW || []).filter(x => x[0] !== w[0] && cefrWord(x[0]) === lv)).slice(0, 3).map(x => x[0]);
    const opts = rnd([w[0]].concat(others));
    qs.push({ sec: 3, ask: 'إيه الكلمة الإنجليزية لـ «' + w[1] + '»؟', opts: opts, a: opts.indexOf(w[0]) });
  });
  return qs;
}
const EX_SEC = ['استماع', 'قراية', 'جرامر', 'مفردات'];
function exScore() {
  const E = ui.exam, qs = E.qs || [];
  const secs = [0, 1, 2, 3].map(s => {
    const idxs = qs.map((q, i) => q.sec === s ? i : -1).filter(i => i >= 0);
    const ok = idxs.filter(i => E.ans[i] === qs[i].a).length;
    return { s: s, n: idxs.length, ok: ok, pass: idxs.length ? ok >= Math.ceil(idxs.length * 0.66) : false };
  });
  const avail = secs.filter(x => x.n > 0);
  const passN = avail.filter(x => x.pass).length;
  const need = avail.length >= 4 ? 3 : Math.max(1, avail.length - 1);
  return { secs: secs, passN: passN, avail: avail.length, need: need, pass: passN >= need };
}
function vExam() {
  const E = ui.exam;
  if (!E) return vCefr();
  if (E.loading) return '<div class="card"><h2>اختبار انتقال ' + E.lv + '</h2><div class="mut">بحمّل الأسئلة من مكتبتك… ' + (E.prog || 0) + '%</div><div class="prog"><div style="width:' + (E.prog || 0) + '%"></div></div></div>';
  const qs = E.qs || [];
  if (!qs.length) return '<div class="card"><h2>اختبار انتقال ' + E.lv + '</h2><div class="note">مفيش محتوى كفاية على المستوى ده عشان نعمل اختبار. حمّل المكتبة الأول.</div><button class="btn" data-act="cexam" data-v="' + E.lv + '">حاول تاني</button><button class="btn sec small" data-act="cxquit">رجوع للمنهج</button></div>';
  if (E.i >= qs.length) {
    const R = exScore(), lvI = cefrIdx(E.lv), nx = window.CEFR[lvI + 1];
    if (R.pass && !cefrPassed()[E.lv]) { cefrPassed()[E.lv] = today(); save(); }
    const rows = R.secs.map(x => '<div class="pstep ' + (x.pass ? 'done' : '') + '"><div class="pnum">' + (x.pass ? '✓' : '✗') + '</div><div class="pbody"><div class="pname">' + EX_SEC[x.s] + '</div><div class="pmeta">' + x.ok + ' من ' + x.n + ' صح</div><div class="pbar"><div style="width:' + (x.n ? Math.round(x.ok * 100 / x.n) : 0) + '%"></div></div></div></div>').join('');
    return '<div class="card"><h2>نتيجة اختبار ' + E.lv + '</h2>'
      + '<div class="note ' + (R.pass ? 'ok' : '') + '">' + (R.pass ? 'عدّيت معيار الخروج ✓ — ' + R.passN + ' من ' + R.avail + ' مهارات' : 'لسه — عدّيت ' + R.passN + ' من ' + R.avail + '، والمطلوب ' + R.need) + '</div>'
      + rows
      + '<div class="mut" style="margin-top:10px">معيار الخروج في المنهج: متنتقلش غير لما تعدّي ٣ من ٤ مهارات (ولو مهارة مش متاحة في مستواك، المطلوب بيقل بواحد).</div>'
      + (R.pass && nx ? '<button class="btn" data-act="cset" data-v="' + nx + '">انقلي على ' + nx + '</button>' : '')
      + '<button class="btn sec small" data-act="cexam" data-v="' + E.lv + '">أعد الاختبار</button><button class="btn sec small" data-act="cxquit">رجوع للمنهج</button></div>'
      + '<div class="card"><h2>معيار خروج ' + E.lv + '</h2>' + ((window.CEFR_CRIT || {})[E.lv] || []).map(t => '<div class="mut">• ' + esc(t) + '</div>').join('') + '<div class="mut" style="margin-top:8px">الاختبار بيغطي ٤ مهارات آليًا (استماع، قراية، جرامر، مفردات). الكتابة والكلام بيتقاسوا في تبويب الكتابة وتطبيق الكلام.</div></div>';
  }
  const q = qs[E.i];
  const opts = q.opts.map((o, k) => '<button class="btn sec small" data-act="cxans" data-v="' + k + '" style="margin-top:6px;' + (q.sec === 0 ? 'text-align:left;direction:ltr' : '') + '">' + esc(o) + '</button>').join('');
  return '<div class="card"><h2>اختبار انتقال ' + E.lv + '</h2><div class="prog"><div style="width:' + Math.round(E.i * 100 / qs.length) + '%"></div></div>'
    + '<div class="mut">سؤال ' + (E.i + 1) + ' من ' + qs.length + ' · ' + EX_SEC[q.sec] + '</div>'
    + '<div class="mut" style="margin-top:8px">' + esc(q.ask) + '</div>'
    + (q.say ? '<button class="btn small" data-act="exsay" data-v="' + esc(q.say) + '" style="margin-top:8px">🔊 اسمع</button>' : '')
    + (q.show ? '<div class="ex" dir="ltr" style="margin-top:10px">' + esc(q.show) + '</div>' : '')
    + '<div style="margin-top:10px">' + opts + '</div>'
    + '<button class="btn sec small" data-act="cxquit" style="margin-top:12px">وقف الاختبار</button></div>';
}
function vCefr() {
  if (!window.CEFR) return '<div class="card"><div class="mut">بحمّل المنهج...</div></div>';
  if (!window.GRAM && !gTried) gLoad().then(ok => { if (ok) render(); });
  if (!window.LIS && !lisTried) lisLoad().then(ok => { if (ok) render(); });
  cefrBankAll();
  if (ui.place) return vPlace();
  const lv = cefrLv(), cur = cefrIdx(lv), bl = cefrBankLoaded();
  const blTot = Object.keys(bl).reduce((a, k) => a + bl[k], 0);
  const bankAll = bTotal();
  const has = S.cefr && S.cefr.lv;
  let h = '<div class="card"><h2>المنهج</h2><div class="mut">ست مستويات من A1 لـC2. كل مستوى فيه وقته وهدفه، والتطبيق بياخد من مستواك بس.</div>'
    + '<div class="stats"><div><b>' + lv + '</b><small>مستواك</small></div><div><b>' + esc(window.CEFR_AR[lv]) + '</b><small>الاسم</small></div><div><b>' + cefrMyItems(lv) + '</b><small>عنصر عندك في المستوى</small></div></div>'
    + (has ? '' : '<div class="note">لسه ما عملتش اختبار المستوى. خمس دقايق ويقولك تبدأ منين.</div>')
    + '<button class="btn" data-act="cplace">' + (has ? 'عيد اختبار المستوى' : 'اعمل اختبار المستوى (٥ دقايق)') + '</button>'
    + '<div class="mut">جمل المكتبة: ' + blTot + ' محمّلة من ' + bankAll + (cefrBankBusy ? ' · بيكمل تحميل' : '') + '</div></div>';
  h += window.CEFR.map((L, i) => {
    const c = cefrCounts(L), mine = cefrMyItems(L), here = i === cur;
    const st = cefrStat(L), prev = window.CEFR[i - 1];
    const badge = st === 'done' ? '<span class="chip" style="border-color:var(--ac);color:var(--ac)">خلصته ✓</span>' : st === 'here' ? '<span class="chip">إنت هنا</span>' : st === 'open' ? '<span class="chip" style="border-color:var(--ac)">متاح — عدّيت اللي قبله</span>' : '<span class="chip">مقفول</span>';
    const actRow = st === 'lock'
      ? '<div class="mut" style="margin-top:8px">مقفول — لازم تعدّي اختبار ' + prev + ' الأول.</div>'
      : '<button class="btn ' + (here ? '' : 'sec ') + 'small" data-act="cexam" data-v="' + L + '" style="margin-top:8px">اختبار انتقال ' + L + (cefrPassed()[L] ? ' (عدّيته)' : '') + '</button>'
        + (here ? '' : '<button class="btn sec small" data-act="cset" data-v="' + L + '" style="margin-top:6px">خلّي مستواي ' + L + '</button>');
    return '<div class="card" style="' + (here ? 'border-color:var(--ac)' : '') + '"><h2>' + L + ' — ' + esc(window.CEFR_AR[L]) + (here ? ' · إنت هنا' : '') + ' ' + badge + '</h2>'
      + '<div class="mut">' + esc(window.CEFR_H[L] || '') + '</div>'
      + '<div class="mut">المتاح في التطبيق: ' + c.g + ' قاعدة · ' + c.l + ' مقطع استماع' + (bl[L] ? ' · ' + bl[L] + ' جملة' : '') + '</div>'
      + '<div class="mut">عندك: ' + mine + ' عنصر</div>'
      + actRow
      + '</div>';
  }).join('');
  h += '<div class="card"><h2>المستوى بيتحدد إزاي</h2><div class="mut">مفيش وسم يدوي. كل عنصر بياخد مستواه بقاعدة واحدة: صعوبته المحفوظة في التطبيق (٠/١/٢) + طول الجملة، متوسط طول الكلمات، ووجود تراكيب زي الربط والمبني للمجهول والمضارع التام والشرط. القاعدة دي شغالة على ٦ آلاف جملة وكل الكلمات والقواعد والحوارات والمقاطع.</div>'
    + '<div class="mut">المستوى الحقيقي بيتأكد بحاجتين: اختبار تحديد المستوى، وأدائك في المراجعة.</div></div>';
  return h;
}
function vProg() {
  const W = S.words.filter(w => !isPhr(w)).length, P = S.words.filter(isPhr).length, SN = S.sents.length;
  const tot = bTotal(), dn = bDone(), pc = tot ? Math.round(dn * 100 / tot) : 0;
  const rvs = rvStatLine();
  const wb = weekBars(), mx = Math.max(1, ...wb.map(x => x.tot));
  const bars = wb.map(x => '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px"><div style="font-size:10px;color:var(--mut)">' + (x.tot || '') + '</div><div title="' + x.d + '" style="width:100%;max-width:34px;height:' + Math.max(4, Math.round(x.tot * 60 / mx)) + 'px;border-radius:6px;background:linear-gradient(180deg,var(--ac),var(--ac2));opacity:' + (x.tot ? 1 : .18) + '"></div><div style="font-size:10px;color:var(--mut)">' + x.d.slice(8) + '</div></div>').join('');
  const L2 = lastDid();
  const F = [['rev', 'المراجعة', L2.rev], ['lis', 'الاستماع', L2.lis], ['conv', 'الحوارات', L2.conv], ['story', 'القصة', L2.story], ['clip', 'المقاطع', L2.clip], ['gram', 'القواعد', L2.gram]];
  const missed = F.filter(x => { const a = daysAgo(x[2]); return a === null || a > 7; });
  const wi = weakItems(), wt = weakTopics();
  const gramLeft = gIdx().length ? gIdx().filter(g => !gDone(g.id)).length : -1;
  let rec = 'ابدأ بخطة النهاردة: جديد، وبعده مراجعة.';
  if (rvs.now > 20) rec = 'عندك ' + rvs.now + ' عنصر مستحق للمراجعة. ابدأ بيهم قبل أي جديد.';
  else if (wi.length && wi[0].no >= 3) rec = 'في عناصر بتنساها كتير. راجعها الأول من تبويب المراجعة.';
  else if (wt.length && wt[0].pc < 40) rec = 'موضوع «' + wt[0].n + '» لسه في أوله (' + wt[0].pc + '%). كمّل فيه شوية.';
  else if (missed.length) rec = 'بقالك فترة معملتش: ' + missed.map(x => x[1]).join('، ') + '. جرّب واحدة النهاردة.';
  else if (gramLeft > 0) rec = 'فاضل ' + gramLeft + ' قاعدة مشروحة لسه مفتحتهاش. واحدة كل يوم كفاية.';
  return '<div class="card"><h2>تقدمي</h2><div class="stats"><div><b>' + W + '</b><small>كلمة</small></div><div><b>' + P + '</b><small>عبارة</small></div><div><b>' + SN + '</b><small>جملة في مكتبتك</small></div><div><b>' + streak() + '</b><small>يوم ورا بعض</small></div></div>'
    + '<div class="mut" style="margin-top:10px">جمل التطبيق: ' + dn + ' من ' + tot + ' (' + pc + '%)</div><div class="prog"><div style="width:' + pc + '%"></div></div>'
    + '<div class="mut">المراجعة: ' + rvs.all + ' عنصر · مستحق ' + rvs.now + ' · متقن ' + rvs.mast + '</div></div>'
    + '<div class="card"><h2>آخر ٧ أيام</h2><div style="display:flex;gap:6px;align-items:flex-end;height:110px;margin-top:8px">' + bars + '</div><div class="mut">الطول = عدد الحاجات اللي اشتغلت عليها (جديد + مراجعة).</div></div>'
    + vLisCard() + '<div class="card"><h2>الأولوية دلوقتي</h2><div class="note">' + esc(rec) + '</div></div>'
    + (wi.length ? '<div class="card"><h2>بتنساهم كتير</h2><div class="mut">أكتر حاجات قلت عليها «نسيتها». راجعهم من تبويب المراجعة.</div>' + wi.map(x => { const it = rvItem(x.k); const tx = !it ? '' : it.t === 'w' ? it.w.w : it.t === 's' ? it.s.t : it.t === 'b' ? it.en : it.g.n; return '<div class="pstep"><div class="pnum">' + x.no + '</div><div class="pbody"><div class="pname" dir="auto">' + (tx ? L(tx) : '—') + '</div><div class="pmeta">' + (RV_TN[(x.k || 'w')[0]] || '') + ' · قلت «نسيتها» ' + x.no + ' مرة</div></div></div>'; }).join('') + '</div>' : '')
    + (wt.length ? '<div class="card"><h2>مواضيع محتاجة تركيز</h2>' + wt.map(x => '<div class="pstep" data-act="bt" data-id="' + x.id + '"><div class="pnum">' + x.pc + '%</div><div class="pbody"><div class="pname">' + esc(x.n) + '</div><div class="pmeta">' + x.d + ' من ' + x.c + ' جملة</div><div class="pbar"><div style="width:' + x.pc + '%"></div></div></div></div>').join('') + '</div>' : '')
    + (missed.length ? '<div class="card"><h2>مش بتعمله</h2><div class="mut">حاجات في التطبيق بقالك أكتر من أسبوع ما استخدمتهاش:</div><div class="chipsx">' + missed.map(x => '<span>' + x[1] + (x[2] ? ' · آخر مرة ' + daysAgo(x[2]) + ' يوم' : ' · لسه ما جربتهاش') + '</span>').join('') + '</div></div>' : '')
    + (gramLeft > 0 ? '<div class="card"><h2>القواعد</h2><div class="mut">فاضل ' + gramLeft + ' قاعدة من ' + gIdx().length + '.</div><button class="btn sec" data-act="gnext">افتح القاعدة اللي بعدها</button></div>' : '')
    + vPlan();
}

// ---------- مكتبة الاستماع: تسمع الأول من غير نص، وبعدين الأسئلة والنص ----------
const lisIdx = () => window.LIS || [];
let lisTried = false;
function lisLoad() {
  if (window.LIS) return Promise.resolve(true);
  if (lisTried) return Promise.resolve(false);
  lisTried = true;
  return new Promise(res => { const s = document.createElement('script'); s.src = 'lis.js?v=2'; s.onload = () => res(!!window.LIS); s.onerror = () => res(false); document.head.appendChild(s); });
}
const lisFind = id => lisIdx().filter(x => x.id === id)[0];
const lisSecs = c => Math.round(((c && c.s) || []).reduce((a, x) => a + String(x[0]).split(/\s+/).filter(Boolean).length, 0) / 2.6);
const lisDur = c => { const t = lisSecs(c); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const lisRec = id => (S.lis || {})[id] || null;
const LIS_LV = ['سهل', 'متوسط', 'متقدم', 'صعب'];
const lisPct = r => (r && r.tot) ? Math.round(r.sc * 100 / r.tot) : 0;
const lisRate = () => S.lisRate || 1;
function lisNext() {
  const all = lisIdx(); if (!all.length) return null;
  let best = 0;
  all.forEach(c => { const r = lisRec(c.id); if (r && r.tot && r.sc * 100 / r.tot >= 60) best = Math.max(best, c.lv); });
  const un = all.filter(c => !lisRec(c.id));
  if (!un.length) { const w = all.filter(c => { const r = lisRec(c.id); return r && r.sc < r.tot; }); return w[0] || all[0]; }
  return un.filter(c => c.lv <= best + 1)[0] || un[0];
}
let lisAudio = null, lisTok = 0;
function lisStop() {
  lisTok++;
  if (lisAudio) { try { lisAudio.pause(); } catch (e) { } lisAudio = null; }
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
  if (ui.lis) ui.lis.playing = false;
}
function lisSpeakTxt(txt, rate) {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res(false);
    try {
      const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; u.rate = rate || 1;
      const vs = speechSynthesis.getVoices().filter(x => x.lang && x.lang.toLowerCase().indexOf('en') === 0);
      const v = vs.find(x => /natural|neural|enhanced|premium/i.test(x.name)) || vs.find(x => /Google US English/i.test(x.name)) || vs[0]; if (v) u.voice = v;
      let fin = false; const end = ok => { if (!fin) { fin = true; res(ok); } };
      u.onend = () => end(true); u.onerror = () => end(false);
      speechSynthesis.speak(u);
      setTimeout(() => end(true), Math.max(5000, String(txt).length * 130));
    } catch (e) { res(false); }
  });
}
function lisSay(text) {
  return new Promise(res => {
    const txt = String(text || ''); if (!txt) return res(false);
    const rate = lisRate();
    if (!gkey()) { ttsSetPath('browser'); return lisSpeakTxt(txt, rate).then(res); }
    const play = u => { try { lisAudio = new Audio(u); lisAudio.playbackRate = rate; lisAudio.onended = () => res(true); lisAudio.onerror = () => res(false); lisAudio.play().catch(() => res(false)); } catch (e) { res(false); } };
    const ck = ttsKey(txt), cached = audioCache.get(ck);
    if (cached) return play(cached);
    geminiTTS(txt).then(u => { audioCache.set(ck, u); play(u); }).catch(() => { ttsSetPath('browser'); lisSpeakTxt(txt, rate).then(res); });
  });
}
function lisSample() {
  const txt = ttsSampleTxt();
  lisStop();
  const say = m => { ui.ttsMsg = m; render(); };
  ui.ttsMsg = '';
  if (!gkey()) { ttsSetPath('browser'); say('من غير مفتاح Gemini الصوت بيبقى صوت المتصفح.'); lisSpeakTxt(txt, lisRate()); return; }
  say('بيجهز العينة...');
  geminiTTS(txt).then(u => {
    say('العينة اشتغلت بـ ' + ttsPathAr() + ' · الصوت: ' + ttsNameAr());
    const a = new Audio(u); lisAudio = a; a.playbackRate = lisRate();
    a.play().catch(() => say('الصوت مش راضي يشتغل. جرب تاني.'));
  }).catch(e => { ttsSetPath('browser'); say(aiErr(e) + ' فشغلت صوت المتصفح.'); lisSpeakTxt(txt, lisRate()); });
}
function ttsCard() {
  const on = ttsVoice();
  return '<div class="card"><h2>صوت المكتبة</h2>'
    + '<div class="mut">اختار الصوت مرة واحدة، وكل المقاطع هتتقرا بيه. دوس على أي صوت تسمع عينة على طول (نفس جملة أول مقطع).</div>'
    + '<div class="seg">' + TTS_VOICES.map(v => '<button data-act="lisvoice" data-v="' + v[0] + '" class="' + (on === v[0] ? 'on' : '') + '">' + v[1] + '</button>').join('') + '</div>'
    + '<button class="btn sec small" data-act="listts" style="margin-top:8px">🎧 اسمع عينة الصوت</button>'
    + '<div class="mut" style="margin-top:6px">' + esc(ui.ttsMsg || ('الصوت الحالي بيتولد بـ: ' + ttsPathAr())) + '</div></div>';
}
async function lisPlay(from) {
  const c = lisFind(ui.lisId); if (!c) return;
  lisStop();
  const st = ui.lis || (ui.lis = {}), tok = ++lisTok;
  st.playing = true; st.i = from || 0; st.t0 = Date.now(); st.err = ''; st.whole = false;
  render();
  const whole = c.s.map(x => x[0]).join(' ');
  if (!from && whole.length <= 1500) {
    st.whole = true; render();
    const okW = await lisSay(whole);
    if (tok !== lisTok || ui.lis !== st) return;
    if (okW) {
      st.playing = false; st.whole = false; st.i = c.s.length;
      st.plays = (st.plays || 0) + 1;
      st.sec = (st.sec || 0) + Math.max(1, Math.round((Date.now() - st.t0) / 1000));
      st.done = true; render(); return;
    }
    st.whole = false;
  }
  for (let k = st.i; k < c.s.length; k++) {
    if (tok !== lisTok || ui.lis !== st) return;
    st.i = k; render();
    const ok = await lisSay(c.s[k][0]);
    if (tok !== lisTok || ui.lis !== st) return;
    if (!ok) { st.playing = false; st.err = 'الصوت مش راضي يشتغل. دوس تاني، ولو كرر اتأكد إن صوت الموبايل مفتوح.'; render(); return; }
  }
  st.playing = false; st.i = c.s.length;
  st.plays = (st.plays || 0) + 1;
  st.sec = (st.sec || 0) + Math.max(1, Math.round((Date.now() - st.t0) / 1000));
  st.done = true;
  render();
}
function lisOpen(id) {
  const c = lisFind(id); if (!c) return false;
  lisStop();
  const r = lisRec(id);
  ui.lis = { id: id, i: 0, playing: false, done: false, plays: 0, sec: 0, revealed: !!(r && r.blind === false), ans: {}, finished: false, err: '' };
  ui.lisId = id; S.tab = 'lis'; save(); render(); window.scrollTo(0, 0); return true;
}
function lisFinish() {
  const c = lisFind(ui.lisId), st = ui.lis; if (!c || !st) return;
  const prev = lisRec(c.id);
  let sc = 0; c.q.forEach((q, i) => { if (st.ans[i] === q.a) sc++; });
  S.lis = S.lis || {};
  S.lis[c.id] = { d: today(), p: st.plays || 0, sec: Math.round(st.sec || 0), sc: sc, tot: c.q.length, blind: !st.revealed };
  if (!prev || prev.d !== today()) { const d = dayRec(); d.did = d.did || {}; d.did.lis = (d.did.lis || 0) + 1; }
  save();
  st.finished = true; st.revealed = true;
  render();
}
function vLis() {
  if (!window.LIS) { lisLoad().then(ok => { if (ok) render(); }); return '<div class="card"><div class="mut">بحمّل مكتبة الاستماع...</div></div>'; }
  if (ui.lisId) return vLisOne(ui.lisId);
  const all = lisIdx();
  const doneN = all.filter(c => lisRec(c.id)).length;
  const blindN = all.filter(c => { const r = lisRec(c.id); return r && r.blind; }).length;
  const nx = lisNext();
  const pc = all.length ? Math.round(doneN * 100 / all.length) : 0;
  let h = '';
  for (let lv = 0; lv < 4; lv++) {
    const list = all.filter(c => c.lv === lv); if (!list.length) continue;
    const dn = list.filter(c => lisRec(c.id)).length;
    h += '<div class="phase">' + LIS_LV[lv] + ' (' + dn + ' من ' + list.length + ')</div>';
    list.forEach((c, i) => {
      const r = lisRec(c.id);
      const meta = c.s.length + ' جملة · ≈ ' + lisDur(c) + ' · ' + c.q.length + ' أسئلة' + (r ? ' · جاوبت ' + r.sc + '/' + r.tot + (r.blind ? ' · سمعت من غير نص' : ' · بعد ما فتحت النص') : '');
      h += '<div class="pstep ' + (r ? 'done' : '') + '" data-act="lisopen" data-id="' + c.id + '"><div class="pnum">' + (r ? '✓' : (i + 1)) + '</div><div class="pbody"><div class="pname">' + esc(c.n) + '</div><div class="pmeta">' + esc(meta) + '</div></div></div>';
    });
  }
  return ttsCard() + '<div class="card"><h2>مكتبة الاستماع</h2><div class="mut">مقاطع من مواضيع التطبيق، من سهل لصعب. الطريقة: تسمع المقطع كامل <b>من غير ما تشوف النص</b>، وبعدين الأسئلة بتفتح، وبعد ما تجاوب النص بيظهر مع الترجمة والتسجيل.</div>'
    + '<div class="prog"><div style="width:' + pc + '%"></div></div><div class="mut">خلصت ' + doneN + ' من ' + all.length + ' · سمعت ' + blindN + ' منهم من غير نص</div>'
    + (nx ? '<button class="btn" data-act="lisopen" data-id="' + nx.id + '">' + (doneN ? 'كمّل: ' : 'ابدأ: ') + esc(nx.n) + ' (' + LIS_LV[nx.lv] + ') ←</button>' : '')
    + '<div class="mut" style="margin-top:8px">الصوت بيشتغل بمفتاح Gemini، ولو المفتاح مش موجود بيشتغل بصوت المتصفح — الاتنين مجانيين.</div></div>'
    + '<div class="card"><h2>المقاطع (' + all.length + ')</h2>' + h + '</div>';
}
function vLisOne(id) {
  const c = lisFind(id);
  if (!c) { ui.lisId = null; return vLis(); }
  const st = (ui.lis && ui.lis.id === id) ? ui.lis : (ui.lis = { id: id, i: 0, playing: false, done: false, plays: 0, sec: 0, revealed: false, ans: {}, finished: false, err: '' });
  const rec = lisRec(id), tp = bFind(c.tp), n = c.s.length, tot = c.q.length;
  let sc = 0; c.q.forEach((q, i) => { if (st.ans[i] === q.a) sc++; });
  const answeredN = Object.keys(st.ans).length;
  const open = st.done || !!rec;
  const showText = st.revealed || st.finished || (rec && rec.blind === false);
  const prog = st.playing ? (st.whole ? 'بيقرا المقطع كله ورا بعضه' : ('بيقرا الجملة ' + Math.min(st.i + 1, n) + ' من ' + n)) : (st.done ? ('سمعت المقطع كامل' + (st.plays > 1 ? ' · ' + st.plays + ' مرات' : '')) : (st.i > 0 ? 'وقفت عند الجملة ' + Math.min(st.i + 1, n) : 'لسه ما سمعتوش'));
  let h = '<div class="card"><div class="row2"><button class="btn sec small" data-act="lisback">→ كل المقاطع</button></div><h2>' + esc(c.n) + '</h2>'
    + '<div class="mut">' + LIS_LV[c.lv] + ' · ' + n + ' جملة · ≈ ' + lisDur(c) + ' · ' + tot + ' أسئلة' + (tp ? ' · موضوع: ' + esc(tp.n) : '') + '</div>'
    + '<div class="mut">اسمع من غير نص. الأسئلة بتفتح بعد ما تسمع المقطع كامل مرة.</div></div>';
  h += '<div class="card"><h2>الاستماع</h2><div class="prog"><div style="width:' + Math.round(Math.min(st.i, n) * 100 / n) + '%"></div></div><div class="mut">' + esc(prog) + '</div>'
    + (st.playing ? '<button class="btn del" data-act="lisstop">⏸ وقف</button>' : '<button class="btn" data-act="lisplay">▶ ' + (st.done ? 'اسمع تاني من الأول' : 'اسمع المقطع') + '</button>')
    + (st.i > 0 && !st.playing ? '<button class="btn sec" data-act="lisplay" data-v="' + Math.max(0, st.i - 1) + '">من الجملة اللي وقفت عندها</button>' : '')
    + '<div class="mut" style="margin-top:8px">السرعة</div><div class="seg">' + [1, 0.85, 0.75].map(r => '<button data-act="lisrate" data-v="' + r + '" class="' + (lisRate() === r ? 'on' : '') + '">' + r + 'x</button>').join('') + '</div>'
    + '<div class="mut" style="margin-top:8px">الصوت: ' + esc(ttsNameAr()) + ' — تغييره من تبويب الاستماع أو الإعدادات</div>'
    + '<button class="btn sec small" data-act="listts" style="margin-top:8px">🎧 اسمع عينة الصوت</button>'
    + (ui.ttsMsg ? '<div class="mut" style="margin-top:6px">' + esc(ui.ttsMsg) + '</div>' : '')
    + (st.err ? '<div class="note">' + esc(st.err) + '</div>' : '') + '</div>'
    + '<div class="card"><h2>سجل المقطع كله</h2><div class="mut">بعد ما تسمع المقطع مرة أو مرتين، سجل نفسك وانت بتقراه كله ورا بعضه. التسجيل بقى طويل (لغاية ٣ دقايق) والتقييم بيقيس النطق والطلاقة على المقطع كامل.</div>' + recBlock('', c.s.map(x => x[0]).join(' ')) + '</div>';
  h += '<div class="card"><h2>أسئلة الفهم</h2>'
    + (!open ? '<div class="note">الأسئلة بتفتح بعد ما تسمع المقطع كامل. دوس «اسمع المقطع» فوق.</div>' : c.q.map((q, i) => {
      const a = st.ans[i];
      const opts = q.o.map((o, k) => {
        const stl = a == null ? '' : (k === q.a ? ' style="border-color:var(--ac);color:var(--ac)"' : (k === a ? ' style="border-color:var(--bad);color:var(--bad)"' : ''));
        const mark = a == null ? '' : (k === q.a ? ' ✓' : (k === a ? ' ✕' : ''));
        return '<button class="btn sec small" data-act="lisans" data-i="' + i + '" data-v="' + k + '"' + stl + '>' + esc(o) + mark + '</button>';
      }).join('');
      return '<div style="margin-top:12px"><div class="ex">' + (i + 1) + '. ' + esc(q.q) + '</div><div class="mut">' + esc(q.h || '') + '</div><div style="display:grid;gap:6px;margin-top:8px">' + opts + '</div></div>';
    }).join('')
    + (open && st.finished ? '<div class="note ok">نتيجتك: ' + sc + ' من ' + tot + (sc * 100 / tot >= 60 ? ' — تمام، فهمت المقطع.' : ' — اسمع تاني وجاوب من جديد.') + '</div><button class="btn sec" data-act="lisretry">أعد الأسئلة</button>' : '')
    + (open && !st.finished && answeredN === tot ? '<button class="btn" data-act="lisdone">خلاص، شوف النتيجة</button>' : '')
    + '</div>');
  h += showText
    ? '<div class="card"><h2>النص</h2><div class="mut">دلوقتي اقرا، اسمع أي جملة لوحدها، وسجل نفسك عليها.</div>'
      + c.s.map(x => '<div class="sent"><div class="ex">' + L(x[0]) + '</div><div class="ar">' + esc(x[1]) + '</div>' + recBlock('', x[0]) + '</div>').join('') + '</div>'
    : '<div class="card"><button class="btn sec" data-act="lisrev">شوف النص</button><div class="mut">لو فتحت النص قبل ما تجاوب، المحاولة بتتسجل «بعد ما شفت النص» مش «سمعت من غير نص».</div></div>';
  if (rec) h += '<div class="card"><h2>حالتك على المقطع</h2><div class="stats"><div><b>' + rec.sc + '/' + rec.tot + '</b><small>آخر نتيجة</small></div><div><b>' + (rec.p || 0) + '</b><small>مرة سمعته كامل</small></div><div><b>' + (rec.blind ? '✓' : '—') + '</b><small>من غير نص</small></div></div><div class="mut">آخر مرة: ' + rec.d + '</div></div>';
  return h;
}

// ---------- views ----------
const TABS = [['day', 'النهاردة'], ['cefr', 'المنهج'], ['rev', 'مراجعة'], ['wr', 'كتابة'], ['read', 'قراية'], ['lis', 'استماع'], ['bank', 'جمل'], ['gram', 'قواعد'], ['conv', 'حوارات'], ['clips', 'مقاطع'], ['lib', 'مكتبة'], ['prog', 'تقدمي'], ['me', 'إعدادات']];
function nav() { $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${n}</button>`).join(''); }
function wordCard(w, full) {
  return `<div class="wcard"><div class="wh"><div>${L(w.w)} <span class="kd">${KIND_AR[kindOf(w)]}</span>${kindOf(w) === 'word' ? ` <span class="mut">${esc(w.pos || '')}</span>` : ''}</div><div class="ar">${esc(w.ar || (w.enriched === false ? 'لسه من غير شرح' : ''))}</div></div>
  ${full ? `<div class="wb">${(w.wsit || wSit(w.w)) ? `<div class="wsit">بتتقال فين: ${esc(w.wsit || wSit(w.w))}</div>` : ''}${(w.ex || []).filter(e => !EXWORK_RE.test(String(e)) && !(w.tx && Object.values(w.tx).indexOf(e) > -1)).map(e => `<div class="ex">${L(e)}</div>${exAr(w, e) ? `<div class="ar exar">${esc(exAr(w, e))}</div>${recBlock('', e)}` : ''}`).join('')}${w.ask ? `<div class="mut">إزاي تقولها:</div><div class="ex">${L(w.ask)}</div>` : ''}${w.work ? `<div class="note">💡 ${esc(w.work)}${w.reg ? ' (' + esc({ formal: 'رسمي', neutral: 'عادي', casual: 'غير رسمي', slang: 'عامية' }[w.reg] || w.reg) + ')' : ''}</div>` : ''}${(w.colloc || []).length ? `<div class="mut">بتيجي مع:</div><div class="chipsx">${w.colloc.map(c => `<span>${L(c)}</span>`).join('')}</div>` : ''}${w.tx ? `<div class="mut">إزاي بتتقال في كل حالة:</div><div class="txs">${[['الماضي', w.tx.pa], ['المضارع', w.tx.pr], ['المستقبل', w.tx.fu], ['سؤال', w.tx.qu], ['نفي', w.tx.ne], ['تعجب', w.tx.ex]].filter(x => x[1]).map(x => { const sv = (w.sx && w.sx[x[1]]) || exSit(x[1]); return `<div class="tx"><div class="txh"><span class="tt">${x[0]}</span>${sv ? `<span class="sit">${esc(sv)}</span>` : ''}</div><div class="ex">${L(x[1])}</div>${exAr(w, x[1]) ? `<div class="ar exar">${esc(exAr(w, x[1]))}</div>` : ''}${recBlock('', x[1])}</div>`; }).join('')}</div>` : ''}${((w.good || []).length || (w.bad || []).length) ? `<div class="mut">بتنفع مع مين:</div><div class="chipsx">${(w.good || []).map(c => `<span class="okc">✓ ${esc(c)}</span>`).join('')}${(w.bad || []).map(c => `<span class="noc">✕ ${esc(c)}</span>`).join('')}</div>` : ''}${recBlock('', w.w)}<button class="btn del small" data-act="delw" data-id="${w.id}">امسح</button></div>` : ''}</div>`;
}
function sentCard(s, del) {
  return `<div class="sent"><div class="ex">${L(s.t)}</div><div class="ar">${esc(s.ar)}</div>${recBlock('', s.t)}${del ? `<button class="btn del small" data-act="dels" data-id="${s.id}">امسح</button>` : ''}</div>`;
}
function vToday() {
  const tw = todayWords(), ts = todaySents(), dn = due().length;
  const twW = tw.filter(w => !isPhr(w)), twP = tw.filter(isPhr);
  const f = ui.fresh;
  const dT = S.days[today()] || {};
  const curTh = themeOk(themeById(dT.theme)) ? themeById(dT.theme) : dayTheme();
  const TL = themeList();
  const thRow = TL.length ? `<div class="mut">موضوع النهاردة: <b>${esc(curTh ? curTh.n : '')}</b>${dT.theme ? ' · انت اللي اخترته' : ' · بيتغير لوحده كل يوم'}</div><div class="seg thseg"><button data-act="th" data-id="" class="${dT.theme ? '' : 'on'}">تلقائي</button>${TL.map(t => `<button data-act="th" data-id="${t.id}" class="${dT.theme === t.id ? 'on' : ''}">${esc(t.n)}</button>`).join('')}</div>` : '';
  return `<div class="card"><h2>النهاردة</h2><div class="stats"><div><b>${S.words.filter(w => !isPhr(w)).length}</b><small>كلمة</small></div><div><b>${S.words.filter(isPhr).length}</b><small>عبارة</small></div><div><b>${S.sents.length}</b><small>جملة</small></div><div><b>${dn}</b><small>للمراجعة</small></div><div><b>${streak()}</b><small>يوم ورا بعض</small></div></div></div>
  <div class="card"><h2>كلمات وعبارات وجمل اليوم</h2><div class="mut">كل يوم بالظبط: 3 كلمات + عبارتين + 5 جمل = 10 عناصر جديدة، وكل يوم موضوع واحد من مواضيع الحياة اليومية. بيتغيروا كل يوم، ومش هيكرر اللي عندك في المكتبة، ومش محتاج أي مفتاح.</div>${thRow}<button class="btn" data-act="gen" ${ui.busy ? 'disabled' : ''}>${ui.busy === 'gen' ? 'بجهز...' : 'هات كلمات وجمل النهاردة'}</button><div class="note" id="genMsg" ${ui.msg ? '' : 'hidden'}>${esc(ui.msg)}</div>
  ${f ? `<div class="note ok">✓ اتحفظ في المكتبة: ${f.w} كلمة، ${f.p} عبارة، ${f.s} جملة.<div class="row2"><button class="btn sec small" data-act="tolib" data-id="all">افتح المكتبة</button></div></div>` : ''}</div>
  ${twW.length ? `<div class="card"><h2>كلمات اليوم (${twW.length})</h2><div class="mut">✓ محفوظة في المكتبة › كلمات</div>${twW.map(w => `<div class="it" data-act="open" data-id="${w.id}">${ui.open === w.id ? wordCard(w, true) : wordCard(w, false)}</div>`).join('')}</div>` : ''}
  ${twP.length ? `<div class="card"><h2>عبارات اليوم (${twP.length})</h2><div class="mut">✓ محفوظة في المكتبة › عبارات و phrasal verbs</div>${twP.map(w => `<div class="it" data-act="open" data-id="${w.id}">${ui.open === w.id ? wordCard(w, true) : wordCard(w, false)}</div>`).join('')}</div>` : ''}
  ${ts.length ? `<div class="card"><h2>جمل اليوم (${ts.length})</h2><div class="mut">✓ محفوظة في المكتبة › جمل · علّم على اللي حفظتها</div>${ts.map(s => sentCard(s, false) + `<button class="btn sec small" data-act="smark" data-id="${s.id}" style="margin:-6px 0 12px">${S.bank && S.bank[s.id] ? '✓ حفظتها' : 'علّم إني حفظتها'}</button>`).join('')}<button class="btn sec small" data-act="tolib" data-id="sents">شوف كل الجمل في المكتبة</button></div>` : ''}
  <div class="card"><h2>ضيف كلمة أو عبارة أو جملة</h2><form id="addForm"><input name="w" placeholder="كلمة أو عبارة أو جملة بالإنجليزي" dir="ltr" autocomplete="off"><button class="btn sec">ضيف وهات الشرح</button></form><div class="mut" id="addMsg"></div></div>`;
}
function vLib() {
  const q = ui.filter.toLowerCase(), m = x => !q || x.toLowerCase().includes(q);
  const W = S.words.filter(w => !isPhr(w) && m(w.w + ' ' + (w.ar || ''))).slice().reverse();
  const P = S.words.filter(w => isPhr(w) && m(w.w + ' ' + (w.ar || ''))).slice().reverse();
  const T = S.sents.filter(s => m(s.t + ' ' + (s.ar || ''))).slice().reverse();
  const raw = S.words.filter(w => !w.ar).length;
  const cnt = { all: S.words.length + S.sents.length, words: S.words.filter(w => !isPhr(w)).length, phr: S.words.filter(isPhr).length, sents: S.sents.length };
  const lt = ui.lt || 'all';
  const wl = l => l.length ? l.map(w => `<div class="it" data-act="open" data-id="${w.id}">${ui.open === w.id ? wordCard(w, true) : wordCard(w, false)}${w.added === today() ? '<span class="nw">جديد النهاردة</span>' : ''}</div>`).join('') : '<div class="mut">مفيش حاجة هنا لسه.</div>';
  return `<div class="card"><h2>المكتبة</h2><div class="seg" id="ltSeg">${[['all', 'الكل'], ['words', 'كلمات'], ['phr', 'عبارات'], ['sents', 'جمل']].map(([k, n]) => `<button data-act="lt" data-id="${k}" class="${lt === k ? 'on' : ''}">${n}<small>${cnt[k]}</small></button>`).join('')}</div><input id="q" placeholder="دور في المكتبة" value="${esc(ui.filter)}">${raw ? `<div class="note">${raw} عنصر من غير شرح. <button class="btn small" data-act="enrich">اشرحهم</button><div id="enMsg" class="mut"></div></div>` : ''}</div>
  ${lt === 'all' || lt === 'words' ? `<div class="card" id="lw"><h2>الكلمات (${W.length})</h2>${wl(W)}</div>` : ''}
  ${lt === 'all' || lt === 'phr' ? `<div class="card" id="lp"><h2>العبارات و Phrasal verbs (${P.length})</h2>${wl(P)}</div>` : ''}
  ${lt === 'all' || lt === 'sents' ? `<div class="card" id="ls"><h2>الجمل (${T.length})</h2>${T.length ? T.map(s => sentCard(s, true) + (s.added === today() ? '<span class="nw">جديد النهاردة</span>' : '')).join('') : '<div class="mut">مفيش جمل لسه. جمل اليوم بتتحفظ هنا تلقائي.</div>'}</div>` : ''}`;
}
function vStory() {
  const tw = todayWords().length;
  const st = ui.story;
  return `<div class="card"><h2>قصة من كلماتك</h2><div class="seg" id="srcSeg">${[['today', 'كلمات النهاردة', tw], ['recent', 'آخر 15 كلمة', Math.min(15, S.words.length)], ['all', 'المكتبة كلها', S.words.length]].map(([k, n, c]) => `<button data-src="${k}" class="${(ui.src || 'today') === k ? 'on' : ''}">${n}<small>${c}</small></button>`).join('')}</div>
  <button class="btn" data-act="story" ${ui.busy ? 'disabled' : ''}>${ui.busy === 'story' ? 'بكتب القصة...' : 'اكتب قصة'}</button><div class="note" id="stMsg" ${ui.msg && ui.msgFor === 'story' ? '' : 'hidden'}>${esc(ui.msgFor === 'story' ? ui.msg : '')}</div></div>
  ${st ? `<div class="card"><h2>${L(st.title || 'Story')}</h2><div class="mut">القصة ${st.segs.length} أجزاء. لكل جزء: اسمعه كله، وبعدين سجل نفسك وانت بتقلده (شادو). تحت كل جزء الجمل بالمعنى.</div></div>${st.segs.map((g, k) => { const txt = g.s.map(x => x.t).join(' '); return `<div class="card"><h2>الجزء ${k + 1} من ${st.segs.length}</h2><div class="ex st" dir="ltr">${hl(txt, st.used)}</div>${recBlock('', txt)}<details><summary class="mut">المعنى بالمصري</summary>${g.s.map(x => `<div class="sent"><div class="ex st">${hl(x.t, st.used)}</div><div class="ar">${esc(x.ar || '')}</div></div>`).join('')}</details></div>`; }).join('')}` : ''}`;
}
function hl(t, used) {
  let h = esc(t); (used || []).forEach(u => { const re = new RegExp('\\b(' + String(u).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); h = h.replace(re, '<b>$1</b>'); }); return `<bdi dir="ltr" class="en">${h}</bdi>`;
}
async function appUpdate() {
  try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) { }
  try { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())); } catch (e) { }
  location.reload();
}
function vMe() {
  const weak = Object.entries(S.weak).sort((a, b) => b[1].n - a[1].n).slice(0, 8);
  return ttsCard() + `<div class="card"><h2>مفتاح Gemini</h2><div class="mut">للكلمات والقصص والصوت. محفوظ على موبايلك بس. اكتبه هنا في التطبيق، مش في الشات.</div>
  <form id="gForm"><input name="k" type="password" placeholder="${gkey() ? '✓ محفوظ' : 'الصق المفتاح'}" autocomplete="off" dir="ltr"><button class="btn">${gkey() ? 'غيّر المفتاح' : 'احفظ'}</button></form><div class="row2">${gkey() ? '<button class="btn sec small" id="gTest">جرب المفتاح</button><button class="btn del" id="gDel">امسح</button>' : ''}</div><div class="mut" id="gMsg"></div></div>
  <div class="card"><h2>مفتاح Azure (اختياري)</h2><div class="mut">تقييم النطق بيشتغل بمفتاح Gemini لوحده. لو عندك Azure Speech حطه هنا وهيدي درجات تفصيلية. المفتاح والمنطقة (زي westeurope). محفوظين على موبايلك بس.</div>
  <form id="aForm"><input name="r" placeholder="المنطقة مثلا westeurope" value="${esc(aregion())}" dir="ltr" autocomplete="off"><input name="k" type="password" placeholder="${akey() ? '✓ محفوظ' : 'الصق مفتاح Azure'}" autocomplete="off" dir="ltr" style="margin-top:8px"><button class="btn">احفظ</button></form><div class="row2">${akey() ? '<button class="btn sec small" id="aTest">جرب Azure</button><button class="btn del" id="aDel">امسح</button>' : ''}</div><div class="mut" id="aMsg"></div></div>
  <div class="card"><h2>استيراد كلماتك القديمة</h2><div class="mut">الصق كلمات أو جمل، واحدة في كل سطر. هتضاف للمكتبة وتقدر تشرحها بعدين من تبويب المكتبة. لو الجملة فيها أكتر من 3 كلمات بتتحسب جملة.</div><textarea id="imp" rows="6" dir="ltr" placeholder="reliable&#10;I understand your frustration"></textarea><button class="btn sec" id="impBtn">استورد</button><div class="mut" id="impMsg"></div></div>
  <div class="card"><h2>نسخة التطبيق</h2><div class="mut">النسخة اللي شغالة عندك دلوقتي: <b>${APP_VER}</b>. لو حاسس إن حاجة نزلت ومش ظاهرة، دوس تحديث.</div><button class="btn sec" data-act="upd">حدّث التطبيق</button></div>
  ${weak.length ? `<div class="card"><h2>الأصوات اللي بتغلط فيها</h2><div class="mut">من تسجيلاتك، الأكتر تكرارا:</div><div class="chipsx">${weak.map(([p, x]) => `<span>${L(p)} × ${x.n}</span>`).join('')}</div></div>` : ''}
  <div class="card"><h2>نسخة احتياطية</h2><div class="row2"><button class="btn sec small" id="bk">حمّل نسخة</button><label class="btn sec small" style="text-align:center">استرجع<input type="file" id="rs" accept=".json" hidden></label></div><div class="mut">خد نسخة كل فترة واحفظها في Google Drive.</div></div>`;
}

// ---------- sentence bank (static, bundled, loaded per topic) ----------
const LV = ['سهل', 'متوسط', 'متقدم', 'صعب'];
const BKV = ['سهل', 'متوسط', 'صعب'];
const BRG = ['عادي', 'رسمي ومهني', 'عامي'];
window.BANKD = window.BANKD || {};
const bIdx = () => window.BANKIDX || [];
const bTotal = () => bIdx().reduce((a, t) => a + t.c, 0);
const bDone = () => Object.keys(S.bank || {}).length;
const bTopicDone = id => Object.keys(S.bank || {}).filter(k => k.startsWith(id + '-')).length;
const bTried = new Set();
function bLoad(ids) {
  ids.forEach(i => bTried.add(i));
  return Promise.all(ids.filter(id => !window.BANKD[id]).map(id => new Promise(res => { const s = document.createElement('script'); const tp = bIdx().find(t => t.id === id); s.src = 'sents/' + id + '.js?v=' + (tp ? tp.c : 0); s.onload = s.onerror = () => res(); document.head.appendChild(s); })));
}
function bItems(id) { return (window.BANKD[id] || []).map((x, i) => ({ id: id + '-' + (i + 1), tp: id, en: x[0], ar: x[1], lv: x[2] || 0, reg: x[3] || 0 })); }
const bCurIds = () => (ui.set && ui.set.length ? ui.set : (ui.bt === 'all' ? bIdx().map(t => t.id) : [ui.bt]));
async function bShow() { const ids = bCurIds(); if (ids.some(i => !window.BANKD[i])) { ui.bload = true; render(); await bLoad(ids); ui.bload = false; } render(); }
function vBank() {
  const tot = bTotal(), dn = bDone(), pc = tot ? Math.round(dn * 100 / tot) : 0, done = id => S.bank && S.bank[id];
  const ids = bCurIds();
  let list = []; ids.forEach(i => { list = list.concat(bItems(i)); });
  list = list.filter(x => (ui.bl === 'all' || x.lv === +ui.bl) && (ui.brg === 'all' || x.reg === +ui.brg) && (!ui.bn || !done(x.id)));
  const total = list.length; list = list.slice(0, 60);
  const opt = t => `<option value="${t.id}" ${ui.bt === t.id ? 'selected' : ''}>${t.n} (${bTopicDone(t.id)}/${t.c})</option>`;
  const tb = t => `<button data-act="bt" data-id="${t.id}" class="${ui.bt === t.id ? 'on' : ''}">${t.n}<small>${bTopicDone(t.id)}/${t.c}</small></button>`;
  const life = bIdx().filter(t => !t.g), gram = bIdx().filter(t => t.g === 1), dlg = bIdx().filter(t => t.g === 2), slg = bIdx().filter(t => t.g === 3), frm = bIdx().filter(t => t.g === 4);
  return (ui.set && ui.set.length ? `<div class="card" style="border-color:#2dd4a755"><h2>${esc(ui.sname || 'خطوة')}</h2><div class="mut">${ui.set.length} موضوع · ${total} جملة في الخطوة. علّم على اللي حفظته، والخطة هتتقدم لوحدها.</div><div class="row2"><button class="btn sec small" data-act="pback">→ الخطة</button><button class="btn sec small" data-act="pall">كل المواضيع</button></div></div>` : '') + `<div class="card"><h2>${tot} جملة إنجليزي</h2><div class="mut">جمل جاهزة جوه التطبيق، من غير مفتاح. كل موضوع بيتحمل لما تفتحه وبعدها بيشتغل أوفلاين. اسمعها، سجل صوتك، وعلّم اللي حفظتها.</div>
  <div class="prog"><div style="width:${pc}%"></div></div><div class="mut">اتعلمت ${dn} من ${tot} (${pc}%)</div>
  <div class="mut" style="margin-top:8px">الموضوع</div><select id="bsel" class="sel"><option value="all" ${ui.bt === 'all' ? 'selected' : ''}>كل المواضيع (${dn}/${tot})</option><optgroup label="حياة يومية (${life.length})">${life.map(opt).join('')}</optgroup><optgroup label="قواعد وتراكيب (${gram.length})">${gram.map(opt).join('')}</optgroup><optgroup label="حوارات قصيرة (${dlg.length})">${dlg.map(opt).join('')}</optgroup><optgroup label="عامية وشارع (${slg.length})">${slg.map(opt).join('')}</optgroup><optgroup label="رسمي ومهني (${frm.length})">${frm.map(opt).join('')}</optgroup></select>
  <div class="mut" style="margin-top:8px">المستوى</div><div class="seg">${[['all', 'الكل']].concat(BKV.map((n, i) => [String(i), n])).map(([k, n]) => `<button data-act="bl" data-id="${k}" class="${String(ui.bl) === k ? 'on' : ''}">${n}</button>`).join('')}<button data-act="bn" class="${ui.bn ? 'on' : ''}">اللي لسه معلّمتهاش</button></div><div class="mut" style="margin-top:8px">نوع الكلام</div><div class="seg">${['all','0','1','2'].map((k, i) => `<button data-act="brg" data-id="${k}" class="${String(ui.brg) === k ? 'on' : ''}">${i ? BRG[i - 1] : 'الكل'}</button>`).join('')}</div></div>
  <div class="card"><h2>الجمل (${total})</h2>${ui.bload ? '<div class="mut">بحمّل الجمل...</div>' : list.length ? list.map(x => `<div class="bs ${done(x.id) ? 'dn' : ''}"><div class="bt">${L(x.en)}</div><div class="ar">${esc(x.ar)}</div><div class="mut">${BKV[x.lv]} · ${BRG[x.reg]}</div>${recBlock('', x.en)}<div class="row2"><button class="btn small ${done(x.id) ? '' : 'sec'}" data-act="bdone" data-id="${x.id}">${done(x.id) ? '✓ اتعلمتها' : 'علّم إني اتعلمتها'}</button><button class="btn sec small" data-act="bsave" data-id="${x.id}">＋ المكتبة</button></div></div>`).join('') + (total > 60 ? `<div class="mut">بيظهر أول 60. اختار مستوى أو فلتر تاني عشان تشوف الباقي.</div>` : '') : '<div class="mut">مفيش جمل بالاختيار ده.</div>'}</div>`;
}
// ---------- study plan (خطة) ----------
const PH = ['المرحلة 1: الكلام اليومي الأساسي', 'المرحلة 2: توسّع في الحياة', 'المرحلة 3: القواعد والتراكيب'];
const PLAN = [
  { ph: 0, n: 'التحية والتعارف', d: 'تقول إزيك، تعرّف نفسك، وتبدأ كلام مع حد جديد.', ids: ['greet', 'd_meet'] },
  { ph: 0, n: 'الوقت والأرقام والمواعيد', d: 'الساعة والتاريخ والأرقام، وتحدد ميعاد.', ids: ['time', 'g_num'] },
  { ph: 0, n: 'الأكل والمطاعم والكافيه', d: 'تطلب أكل، تحجز ترابيزة، وتطلب في الكافيه.', ids: ['food', 'rest', 'd_cafe'] },
  { ph: 0, n: 'الطبخ والسوق والأكل الصحي', d: 'تطبخ، تشتري خضار وفاكهة، وتاكل صحي.', ids: ['cook', 'market', 'food2', 'd_market'] },
  { ph: 0, n: 'التسوق والفلوس والبنك', d: 'تشتري، ترجّع حاجة، وتتعامل مع البنك.', ids: ['shop', 'shop2', 'd_shop', 'bank', 'd_bank'] },
  { ph: 0, n: 'البريد والمصالح والأوراق', d: 'تبعت طرد، وتخلّص ورقة حكومية.', ids: ['post', 'gov'] },
  { ph: 0, n: 'المساعدة والشكر والاعتذار', d: 'أهم جمل عشان تكون مؤدب وتفهم اللي حواليك.', ids: ['help', 'apol'] },
  { ph: 0, n: 'الاتجاهات والمواصلات', d: 'تسأل عن مكان، تركب تاكسي، وتسوق عربية.', ids: ['dir', 'drive', 'd_taxi'] },
  { ph: 0, n: 'السفر والمطار والفندق', d: 'تحجز وتسافر وتتعامل في المطار والفندق.', ids: ['travel', 'air', 'd_hotel'] },
  { ph: 0, n: 'الصحة والدكتور والصيدلية', d: 'تقول إيه للدكتور والصيدلي.', ids: ['health', 'pharm', 'd_doc'] },
  { ph: 0, n: 'الطوارئ والنوم والراحة', d: 'تتصرف في مشكلة، وتحكي عن التعب والنوم.', ids: ['emerg', 'sleep'] },
  { ph: 1, n: 'البيت والعيلة والعلاقات', d: 'كلام البيت والعيلة والجواز والتنضيف والغسيل.', ids: ['home', 'home2', 'laundry', 'love'] },
  { ph: 1, n: 'الجيران والمدينة والإيجار', d: 'الجيران، المدينة، والإيجار وصاحب البيت.', ids: ['city', 'rent', 'd_landlord'] },
  { ph: 1, n: 'المشاعر والأصحاب والوصف', d: 'توصف إحساسك وشخصيتك وتخرج مع صحابك.', ids: ['feel', 'friends', 'body'] },
  { ph: 1, n: 'الرأي والكلام العام', d: 'تقول رأيك، توافق وتختلف، وتتكلم في أي حاجة.', ids: ['opin', 'talk'] },
  { ph: 1, n: 'الشغل والمهن والمقابلة', d: 'الشغل والمهن ومقابلة الشغل.', ids: ['job', 'interview', 'd_work'] },
  { ph: 1, n: 'الدراسة والجامعة', d: 'المدرسة والدراسة والجامعة.', ids: ['school', 'edu2'] },
  { ph: 1, n: 'الموبايل والنت', d: 'الموبايل والإنترنت والأجهزة والمكالمات.', ids: ['phone', 'tech', 'd_phone'] },
  { ph: 1, n: 'الهوايات والرياضة والأفلام', d: 'وقت الفراغ، الرياضة، والأفلام والمزيكا.', ids: ['hobby', 'sport', 'movie'] },
  { ph: 1, n: 'الجو والطبيعة والعلوم', d: 'الجو، الحيوانات والطبيعة، والعلوم.', ids: ['weather', 'nature', 'sci'] },
  { ph: 1, n: 'الأخبار والتاريخ والقانون والهدوم', d: 'الأخبار والمجتمع، التاريخ، الأوراق القانونية، واللبس.', ids: ['news', 'hist', 'law', 'clothes'] },
  { ph: 1, n: 'الماضي والخطط', d: 'تحكي عن اللي فات وتخطط للي جاي.', ids: ['past', 'plan'] },
  { ph: 2, n: 'قواعد 1: الأزمنة الأساسية', d: 'المضارع والماضي والمستقبل.', ids: ['g_pres', 'g_past', 'g_fut'] },
  { ph: 2, n: 'قواعد 2: أدوات التعريف والكميات', d: 'a/an/the، والكميات، و both/either/neither.', ids: ['g_art', 'g_count', 'g_either'] },
  { ph: 2, n: 'قواعد 3: used to والظروف', d: 'كنت بتعمل إيه زمان، وتكرار الحدث.', ids: ['g_used', 'g_adv'] },
  { ph: 2, n: 'قواعد 4: الأفعال المساعدة والشرط', d: 'can و must و should، و if.', ids: ['g_modal', 'g_cond'] },
  { ph: 2, n: 'قواعد 5: الطلب المؤدب و so/such', d: 'الطلب بأدب، و so / such / too / enough.', ids: ['g_form', 'g_sosuch'] },
  { ph: 2, n: 'قواعد 6: الحاضر التام والمجهول', d: 'have done، و it was done.', ids: ['g_perf', 'g_pass'] },
  { ph: 2, n: 'قواعد 7: المقارنة والصفات وحروف الجر', d: 'المقارنة، صفات ed/ing، وحروف الجر.', ids: ['g_comp', 'g_adj', 'g_prep', 'g_prep2'] },
  { ph: 2, n: 'قواعد 8: الأسئلة والموصول', d: 'الأسئلة وذيل السؤال، والجمل الموصولة.', ids: ['g_ques', 'g_rel', 'g_rel2'] },
  { ph: 2, n: 'قواعد 9: الكلام المنقول', d: 'تنقل كلام حد تاني، والأسئلة غير المباشرة.', ids: ['g_rep', 'g_rq'] },
  { ph: 2, n: 'قواعد 10: الربط و ing والغرض', d: 'but / because / although، والفعل + ing، و so that.', ids: ['g_link', 'g_ger', 'g_purpose', 'g_timecl'] },
  { ph: 2, n: 'قواعد 11: التمني والتخمين والسبب', d: 'I wish، والاستنتاج، و have/get/make/let.', ids: ['g_wish', 'g_ded', 'g_caus', 'g_part'] },
  { ph: 2, n: 'قواعد 12: مقارنة الأزمنة والتأكيد', d: 'الفرق بين الأزمنة، والتراكيب المؤكدة.', ids: ['g_mix', 'g_inv'] },
  { ph: 2, n: 'قواعد 13: الأفعال المركبة', d: 'phrasal verbs أساسية ومتقدمة.', ids: ['g_pv', 'g_pv2'] },
  { ph: 2, n: 'قواعد 14: التعبيرات وكلام الناس', d: 'اصطلاحات، تلازمات لفظية، وكلام طبيعي.', ids: ['g_idiom', 'g_coll', 'g_disc'] }
];
const bFind = id => bIdx().find(t => t.id === id);
function pInfo(i) { const s = PLAN[i]; let tot = 0, dn = 0, miss = 0; s.ids.forEach(id => { const t = bFind(id); if (!t) { miss++; return; } tot += t.c; dn += Math.min(bTopicDone(id), t.c); }); return { tot, dn, miss, pc: tot ? Math.round(dn * 100 / tot) : 0 }; }
function pFront() { for (let i = 0; i < PLAN.length; i++) { const x = pInfo(i); if (x.tot && x.dn < x.tot) return i; } return PLAN.length - 1; }
function pOpen(i) { const s = PLAN[i]; if (!s) return; S.plan = S.plan || {}; S.plan.cur = i; S.plan.seen = 1; ui.set = s.ids.slice(); ui.sname = 'خطوة ' + (i + 1) + ' من ' + PLAN.length + ': ' + s.n; ui.bt = 'all'; ui.bl = 'all'; ui.bn = false; S.tab = 'bank'; save(); bShow(); window.scrollTo(0, 0); }
function vPlan() {
  S.plan = S.plan || {};
  const cur = pFront(); if (S.plan.cur !== cur) { S.plan.cur = cur; save(); }
  const tot = bTotal(), dn = bDone(), pc = tot ? Math.round(dn * 100 / tot) : 0;
  const x = pInfo(cur), s = PLAN[cur];
  const isDone = i => { const q = pInfo(i); return q.tot > 0 && q.dn >= q.tot; };
  const cFor = i => cIdx().filter(x => x.s === i).sort((a, b) => a.lv - b.lv)[0];
  let h = '', ph = -1;
  for (let i = 0; i < PLAN.length; i++) {
    if (PLAN[i].ph !== ph) { ph = PLAN[i].ph; h += '<div class="phase">' + PH[ph] + '</div>'; }
    const q = pInfo(i), dn1 = isDone(i), now = i === cur;
    h += '<div class="pstep ' + (dn1 ? 'done' : now ? 'now' : '') + '" data-act="pstep" data-id="' + i + '"><div class="pnum">' + (dn1 ? '✓' : i + 1) + '</div><div class="pbody"><div class="pname">' + esc(PLAN[i].n) + '</div><div class="pmeta">' + q.dn + '/' + q.tot + ' جملة' + (dn1 ? ' · خلصتها' : now ? ' · إنت هنا' : q.dn ? ' · بدأتها' : '') + (cFor(i) ? ' · فيه حوار' : '') + '</div><div class="pbar"><div style="width:' + q.pc + '%"></div></div></div></div>';
  }
  return '<div class="card"><h2>خطتك</h2><div class="mut">الخطة ترتيب مقترح للجمل: كل خطوة فيها مواضيع مترابطة. ذاكر جمل الخطوة، علّم على اللي حفظته، ولما تخلصها الخطة توديك للي بعدها لوحدها.</div>'
    + '<div class="prog"><div style="width:' + pc + '%"></div></div><div class="mut">اتعلمت ' + dn + ' من ' + tot + ' جملة (' + pc + '%)</div>'
    + '<div class="mut" style="margin-top:10px">إنت دلوقتي في الخطوة ' + (cur + 1) + ' من ' + PLAN.length + ': <b>' + esc(s.n) + '</b></div>'
    + '<div class="mut">' + esc(s.d) + '</div>'
    + '<div class="mut">فاضل في الخطوة دي ' + Math.max(0, x.tot - x.dn) + ' جملة.</div>'
    + '<button class="btn" data-act="pstep" data-id="' + cur + '">' + (dn ? 'كمّل من هنا' : 'ابدأ من هنا') + ' ←</button>'
    + (cFor(cur) ? '<button class="btn sec" data-act="cvopen" data-id="' + cFor(cur).id + '">حوار الخطوة: ' + esc(cFor(cur).n) + '</button>' : '')
    + (cur + 1 < PLAN.length ? '<button class="btn sec" data-act="pnext">الخطوة اللي بعدها</button>' : '')
    + '<div class="mut" style="margin-top:8px">الخطة اقتراح مش إلزام. تقدر تفتح أي موضوع من تبويب «جمل» في أي وقت، وتقدمك محفوظ على موبايلك.</div></div>'
    + '<div class="card"><h2>الخطوات (' + PLAN.length + ')</h2>' + h + '</div>';
}

// ---------- conversations (حوارات) ----------
const cIdx = () => window.CONVIDX || [];
const cTried = new Set();
const cDone = id => (S.conv || {})[id];
function cLoad(id) {
  if ((window.CONVD || {})[id]) return Promise.resolve(true);
  if (cTried.has(id)) return Promise.resolve(false);
  cTried.add(id);
  return new Promise(res => { const s = document.createElement('script'); s.src = 'conv/' + id + '.js'; s.onload = () => res(!!(window.CONVD || {})[id]); s.onerror = () => res(false); document.head.appendChild(s); });
}
function cOpen(id) { S.tab = 'conv'; ui.cv = id; save(); cLoad(id).then(render); render(); window.scrollTo(0, 0); }
function vConvOne(id) {
  const list = cIdx(), it = list.find(x => x.id === id), d = (window.CONVD || {})[id];
  if (!d) { cLoad(id).then(ok => { if (ok) render(); }); return '<div class="card"><div class="mut">بحمّل الحوار...</div></div>'; }
  const done = cDone(id), st = it && PLAN[it.s] ? PLAN[it.s].n : '';
  const turns = d.t.map(x => '<div class="turn ' + (x[0] === 'A' ? 'a' : 'b') + '"><div class="spk">' + esc(x[0] === 'A' ? d.a : d.b) + '</div><div class="en">' + L(x[1]) + '</div><div class="ar">' + esc(x[2]) + '</div><button class="btn sec small sayb" data-act="say" data-t="' + esc(x[1]) + '">🔊 اسمع</button></div>').join('');
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="cvback">→ كل الحوارات</button></div><h2>' + esc(d.n) + '</h2><div class="mut">' + (st ? 'خطوة: ' + esc(st) + ' · ' : '') + LV[d.lv] + ' · ' + d.t.length + ' تبادل بين ' + esc(d.a) + ' و' + esc(d.b) + '</div><div class="mut">دوس على «اسمع» تسمع الجملة. اقروا الحوار مع بعض أو مع نفسك بصوت عالي.</div><button class="btn ' + (done ? 'sec' : '') + '" data-act="cvdone" data-id="' + id + '">' + (done ? '✓ خلصت الحوار ده' : 'علّم إني خلصت الحوار') + '</button></div><div class="card ctw">' + turns + '</div>';
}
function vConv() {
  if (ui.cv) return vConvOne(ui.cv);
  const all = cIdx(), list = all.filter(x => ui.cvl === 'all' || x.lv === +ui.cvl);
  const doneN = all.filter(x => cDone(x.id)).length;
  const pc = all.length ? Math.round(doneN * 100 / all.length) : 0;
  const rows = list.map(x => {
    const st = PLAN[x.s] ? 'خطوة ' + (x.s + 1) + ': ' + PLAN[x.s].n : '';
    const dn = cDone(x.id);
    return '<div class="pstep ' + (dn ? 'done' : '') + '" data-act="cvopen" data-id="' + x.id + '"><div class="pnum">' + (dn ? '✓' : (x.s + 1)) + '</div><div class="pbody"><div class="pname">' + esc(x.n) + '</div><div class="pmeta">' + esc(st) + ' · ' + x.c + ' تبادل · ' + LV[x.lv] + '</div></div></div>';
  }).join('');
  return '<div class="card"><h2>حوارات كاملة</h2><div class="mut">حوار بين اتنين في كل موضوع: من أول «إزيك» لحد آخر الكلام. كل حوار مربوط بخطوة في الخطة، وبيتقّس من المبتدئ للمتقدم. اقروا بصوت عالي، واسمع أي جملة تحبها.</div><div class="prog"><div style="width:' + pc + '%"></div></div><div class="mut">خلصت ' + doneN + ' من ' + all.length + ' حوار</div></div><div class="card"><h2>الحوارات (' + list.length + ')</h2><div class="seg">' + [['all', 'الكل']].concat(LV.map((n, i) => [String(i), n])).map(([k, n]) => '<button data-act="cvl" data-id="' + k + '" class="' + (String(ui.cvl) === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' + (rows || '<div class="mut">مفيش حوارات لسه.</div>') + '</div>';
}

// ---------- clips: مقاطع من أفلام ومسلسلات ----------
const CLIPS = () => (window.CLIPS || []);
const clMine = () => (S.clips = S.clips || []);
const clAll = () => CLIPS().concat(clMine());
const clFind = id => clAll().filter(c => c.id === id)[0];
let ytPromise = null, ytP = null, ytTimer = null, ytVid = '', ytCurSeg = '', ytLastT = 0;
function vidOf(u) { const m = String(u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
function ensureYT() {
  if (window.YT && window.YT.Player) return Promise.resolve(true);
  if (ytPromise) return ytPromise;
  ytPromise = new Promise(res => {
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onload = () => { let n = 0; const t = setInterval(() => { n++; if (window.YT && window.YT.Player) { clearInterval(t); res(true); } else if (n > 40) { clearInterval(t); res(false); } }, 200); };
    s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  return ytPromise;
}
function ytMount(vid) {
  if (!vid) return;
  ensureYT().then(ok => {
    const box = document.getElementById('ytbox'); if (!box) return;
    if (!ok) { box.innerHTML = '<div class="mut" style="padding:14px">مشغل يوتيوب مش فاتح دلوقتي. اتأكد من النت وجرب تاني.</div>'; return; }
    let live = false;
    try { live = !!(ytP && ytVid === vid && ytP.getIframe && document.body.contains(ytP.getIframe())); } catch (e) { live = false; }
    if (live) return;
    const keep = ytVid === vid ? ytLastT : 0;
    if (ytP && ytP.destroy) { try { ytP.destroy(); } catch (e) {} }
    ytP = null; box.innerHTML = '';
    const inner = document.createElement('div'); inner.id = 'ytinner'; box.appendChild(inner);
    ytVid = vid; ytLastT = keep;
    ytP = new YT.Player('ytinner', { videoId: vid, playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: { onReady: ev => { try { if (keep > 1) ev.target.seekTo(keep, true); } catch (e) {} } } });
  });
}
function ytNow() { try { return (ytP && ytP.getCurrentTime) ? ytP.getCurrentTime() : 0; } catch (e) { return 0; } }
function ytPlay(a, b, segId) {
  if (!ytP || !ytP.seekTo) return false;
  ytCurSeg = segId || '';
  try {
    if (ytP.setPlaybackRate) { try { ytP.setPlaybackRate(S.clRate || 1); } catch (e) {} }
    ytP.seekTo(a, true); ytP.playVideo(); clearInterval(ytTimer); ytLastT = a;
    ytTimer = setInterval(() => { const t = ytNow(); ytLastT = t; if (t >= b) { clearInterval(ytTimer); try { ytP.pauseVideo(); } catch (e) {} clAfter(segId); } }, 250);
    return true;
  } catch (e) { return false; }
}
function clSeg(id) { const c = clFind(ui.cl); return ((c && c.segs) || []).filter(x => x.id === id)[0]; }
function clAfter(segId) {
  const c = clFind(ui.cl); if (!c) return;
  const segs = c.segs || [], i = segs.map(x => x.id).indexOf(segId);
  if (S.clLoop && i >= 0) { setTimeout(() => ytPlay(segs[i].a, segs[i].b, segId), 450); return; }
  if (S.clAuto === false) return;
  if (i >= 0 && i + 1 < segs.length) {
    const nx = segs[i + 1];
    setTimeout(() => {
      const el = document.getElementById('seg-' + nx.id);
      if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600); }
      ytPlay(nx.a, nx.b, nx.id);
    }, 600);
  }
}
function tsec(s) { const n = Math.max(0, Math.round(s)); return Math.floor(n / 60) + ':' + ('0' + (n % 60)).slice(-2); }
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = { '2': 'twenty', '3': 'thirty', '4': 'forty', '5': 'fifty', '6': 'sixty', '7': 'seventy', '8': 'eighty', '9': 'ninety' };
function numWords(w) { const n = +w; if (!isFinite(n) || n < 0 || n > 99) return w; if (n < 20) return ONES[n]; const t = Math.floor(n / 10), o = n % 10; return TENS[String(t)] + (o ? ' ' + ONES[o] : ''); }
function clNorm(s) {
  let x = String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'");
  x = x.replace(/\bi'm\b/g, 'i am').replace(/\bcan't\b/g, 'can not').replace(/\bdon't\b/g, 'do not').replace(/\bdidn't\b/g, 'did not').replace(/\bwon't\b/g, 'will not').replace(/\bit's\b/g, 'it is').replace(/\bthat's\b/g, 'that is').replace(/\bwhat's\b/g, 'what is').replace(/\bi've\b/g, 'i have').replace(/\bi'll\b/g, 'i will').replace(/\byou're\b/g, 'you are').replace(/\bwe're\b/g, 'we are').replace(/\bthey're\b/g, 'they are').replace(/\bhe's\b/g, 'he is').replace(/\bshe's\b/g, 'she is').replace(/\bisn't\b/g, 'is not').replace(/\baren't\b/g, 'are not').replace(/\bwasn't\b/g, 'was not');
  x = x.replace(/\b(\d{1,2})\b/g, numWords);
  return x.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function clWords(s) { return clNorm(s).split(' ').filter(Boolean); }
function clScore(target, heard) {
  const T = clWords(target), H = clWords(heard);
  const n = T.length, m = H.length;
  const dp = []; for (let i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = T[i] === H[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0; const hit = new Array(n).fill(false);
  while (i < n && j < m) { if (T[i] === H[j]) { hit[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  const ok = hit.filter(Boolean).length;
  const pct = Math.round(ok * 100 / Math.max(1, n));
  return { pct: pct, hit: hit, T: T, missing: T.filter((w, k) => !hit[k]) };
}
function clVerdict(p) { return p >= 90 ? ['good', 'زي الفيلم تقريبا'] : p >= 72 ? ['good', 'قريب أوي'] : p >= 45 ? ['mid', 'محتاج شغل'] : ['bad', 'لسه بعيد']; }
function clResultHTML(target, heard) {
  const r = clScore(target, heard), v = clVerdict(r.pct);
  const words = r.T.map((w, k) => r.hit[k] ? '<span class="okw">' + esc(w) + '</span>' : '<span class="missw">' + esc(w) + '</span>').join(' ');
  const crit = Array.isArray(r.crit) ? r.crit : [];
  const std = r.std || null;
  const lvTxt = r.lv ? ('معيار ' + r.lv) : 'معيار مستواك';
  return '<div class="assess"><div class="scores"><div class="sc ' + v[0] + '" style="grid-column:1/-1"><b style="font-size:20px">' + v[1] + ' · ' + r.pct + '%</b><small>مقارنة كلامك بالجملة، مش درجة رسمية</small></div></div>' +
    '<div class="note"><b>اللي سمعته منك:</b><br><span dir="ltr">' + esc(heard || '—') + '</span></div>' +
    '<div class="note"><b>الكلمات:</b><br><span dir="ltr">' + words + '</span><div class="mut">الأحمر = مش ظهر في كلامك</div></div>' +
    (r.missing.length ? '<div class="mut">جرّب تاني وركّز على: <span dir="ltr">' + esc(r.missing.slice(0, 6).join(' · ')) + '</span></div>' : '') + '</div>';
}
function clMicSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function clListen() {
  return new Promise((res, rej) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return rej(new Error('NOSR'));
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1; r.continuous = false;
    let done = false;
    r.onresult = e => { done = true; try { res(e.results[0][0].transcript); } catch (x) { rej(new Error('SRRES')); } };
    r.onerror = e => { if (!done) { done = true; rej(new Error('SR:' + ((e && e.error) || 'error'))); } };
    r.onend = () => { if (!done) { done = true; rej(new Error('SREND')); } };
    try { r.start(); } catch (x) { rej(new Error('SRSTART')); }
  });
}
function clErr(e) {
  const m = String((e && e.message) || '');
  if (m === 'NOSR') return 'المتصفح ده مش بيدعم التعرف على الكلام. استخدم «قيّم بالذكاء الاصطناعي» تحت، أو جرب كروم.';
  if (m === 'SRSTART') return 'الميكروفون مش راضي يفتح. دوس تاني، ولو كرر اسمح للميكروفون من إعدادات الموقع.';
  if (m.indexOf('SR:not-allowed') === 0 || m.indexOf('SR:service-not-allowed') === 0) return 'إذن الميكروفون مقفول. اسمح له من إعدادات الموقع في كروم.';
  if (m.indexOf('SR:no-speech') === 0) return 'مسمعتش كلام. قرّب من الميكروفون واتكلم بوضوح.';
  if (m.indexOf('SR:network') === 0) return 'التعرف على الكلام محتاج نت ومش لاقيه.';
  if (m.indexOf('SR:') === 0) return 'التعرف على الكلام وقف (' + m.slice(3) + '). جرب تاني.';
  return 'حصلت مشكلة. جرب تاني.';
}
function txInner(c) {
  if (ui.txbusy) return '<div class="mut">بحوّل الفيديو... ممكن ياخد من ٢٠ لـ ٦٠ ثانية. سيب الشاشة مفتوحة.</div>';
  const tx = ui.tx && ui.tx.vid === c.vid ? ui.tx : null;
  if (!tx) return '<button class="btn" data-act="cltx">🎬 جرّب التحويل</button><div class="mut">هيقرا الفيديو كله ويجيب كل الكلام مقسّم جمل، والتوقيت مع كل جملة.</div>';
  if (tx.err) return '<button class="btn" data-act="cltx">🔄 جرّب تاني</button><div class="note" style="margin-top:10px">' + esc(tx.err) + '</div>' + (/^(BAD:|CUT:|HTTP|REF:)/.test(tx.raw || '') ? '<div class="mut">الرد الأصلي: <span dir="ltr">' + esc(tx.raw.slice(0, 220)) + '</span></div>' : '');
  const segs = tx.segs || [];
  const dur = segs.length ? segs[segs.length - 1].b : 0;
  const list = segs.slice(0, 8).map((s, i) => '<div class="pstep" data-act="cltxplay" data-id="' + i + '"><div class="pnum">▶</div><div class="pbody"><div class="pname" dir="ltr">' + hlStress(s.en, s.stress) + '</div>' + phHTML(s, 0) + sayHTML(s, 0) + sayNote(s) + '<div class="pmeta">' + tsec(s.a) + ' → ' + tsec(s.b) + '</div></div></div>').join('');
  return '<div class="note"><b>وصل ' + segs.length + ' جملة</b> · آخر جملة بتخلص عند ' + tsec(dur) + ' · الموديل: <span dir="ltr">' + esc(tx.model || '') + '</span>' + (tx.capped ? ' · أول ٥ دقايق بس' : '') + '</div>' +
    '<div class="mut">دوس على أي جملة تسمعها من الفيديو. لو بدايتها جاية قبل أو بعد الصوت، التوقيت محتاج ظبط صغير (في أزرار ±1ث بعد ما تحفظ).</div>' + list +
    (segs.length > 8 ? '<div class="mut">...و' + (segs.length - 8) + ' جملة كمان.</div>' : '') +
    '<button class="btn" data-act="cltxsave">💾 احفظ الـ' + segs.length + ' جملة في المقطع</button>';
}
function vClips() {
  if (ui.cl) return vClipOne(ui.cl);
  const all = clAll();
  const rows = all.map(c => {
    const segs = c.segs || [];
    const dn = segs.filter(s => (S.clipDone || {})[s.id]).length;
    const oldCl = segs.length && !segs.some(s => s.ph || s.say);
    return '<div class="pstep" data-act="clopen" data-id="' + esc(c.id) + '"><div class="pnum">▶</div><div class="pbody"><div class="pname">' + esc(c.t || 'مقطع') + '</div><div class="pmeta">' + segs.length + ' جملة' + (segs.length ? ' · خلصت ' + dn : ' · لسه فاضي') + (oldCl ? ' · <span style="color:var(--warn)">جمل قديمة</span>' : '') + '</div></div></div>';
  }).join('');
  return '<div class="card"><h2>مقاطع من أفلام ومسلسلات</h2><div class="mut">ضيف لينك فيديو من يوتيوب، وبعدها من جوه المقطع دوس «جرّب التحويل»: يجيبلك كل اللي اتقال مقسّم جمل، ومع كل جملة توقيتها وشكلها لما بتتقال. أو حدد الجملة بإيدك بـ«من هنا» و«لحد هنا» واكتبها. بعدها تسمع وتقلّد وتسجل، والتطبيق يقارن كلامك بالجملة.</div>' +
    '<div class="note">الفيديو بيتشغّل من يوتيوب نفسه، فالتطبيق مش بيقص الفيديو. إنت اللي بتحدد البداية والنهاية.</div>' +
    '<div class="row2"><button class="btn sec small" data-act="clexp">⬇ صدّر مقاطعي (ملف)</button><button class="btn sec small" data-act="climp">⬆ استورد ملف</button></div><input type="file" id="clfile" accept=".json,application/json" style="display:none"><div class="mut" id="climpmsg"></div>' +
    '<form id="clForm"><div class="mut">لينك يوتيوب</div><input name="u" dir="ltr" placeholder="https://www.youtube.com/watch?v=..." autocomplete="off"><div class="mut">اسم المقطع (اختياري)</div><input name="t" placeholder="مثال: مشهد من فيلم" autocomplete="off"><button class="btn">＋ أضيف مقطع</button></form></div>' +
    '<div class="card"><h2>المقاطع (' + all.length + ')</h2>' + (rows || '<div class="mut">مفيش مقاطع لسه. الصق لينك فيديو يوتيوب في الخانة اللي فوق ودوس «＋ أضيف مقطع»، وبعدها من جوه المقطع دوس «جرّب التحويل» يجيبلك كل الكلام.</div>') + '</div>';
}
function vClipOne(id) {
  const c = clFind(id);
  if (!c) { ui.cl = null; return vClips(); }
  const segs = c.segs || [];
  const a = S.clipA || 0, b = S.clipB || 0;
  const segHTML = segs.map(s => {
    const dn = (S.clipDone || {})[s.id];
    return '<div class="card" id="seg-' + esc(s.id) + '"><div class="row2"><button class="btn small" data-act="clplay" data-id="' + esc(s.id) + '">▶ اسمع الجملة</button><button class="btn sec small" data-act="cldone" data-id="' + esc(s.id) + '">' + (dn ? '✓ خلصتها' : 'علّم إني خلصتها') + '</button></div>' +

      '<div class="ex" dir="ltr" style="font-size:19px;font-weight:700;margin:8px 0">' + hlStress(s.en, s.stress) + '</div>' + phHTML(s, 1) + sayHTML(s, 1) + sayNote(s) + '<div class="ar">' + esc(s.ar || '') + '</div>' +
      (s.tip ? '<div class="note">💡 ' + esc(s.tip) + '</div>' : '') +
      '<div class="mut">من ' + tsec(s.a) + ' لـ ' + tsec(s.b) + '</div>' +
      '<div class="clbox" data-id="' + esc(s.id) + '"><div class="row2"><button class="btn small" data-act="clrec" data-id="' + esc(s.id) + '">🎙 سجل وقيّم</button><button class="btn sec small" data-act="clgem" data-id="' + esc(s.id) + '">قيّم بالذكاء الاصطناعي</button></div><div class="mut clsay"></div><div class="clres"></div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px"><button class="btn sec small" style="width:100%;padding:10px 0;font-size:12px;border-radius:12px" data-act="clnudge" data-id="' + esc(s.id) + '" data-k="a" data-v="-1">بداية −1</button><button class="btn sec small" style="width:100%;padding:10px 0;font-size:12px;border-radius:12px" data-act="clnudge" data-id="' + esc(s.id) + '" data-k="a" data-v="1">بداية +1</button><button class="btn sec small" style="width:100%;padding:10px 0;font-size:12px;border-radius:12px" data-act="clnudge" data-id="' + esc(s.id) + '" data-k="b" data-v="-1">نهاية −1</button><button class="btn sec small" style="width:100%;padding:10px 0;font-size:12px;border-radius:12px" data-act="clnudge" data-id="' + esc(s.id) + '" data-k="b" data-v="1">نهاية +1</button></div>' +
      '<button class="btn small" style="width:100%;margin-top:8px;padding:11px" data-act="clnext" data-id="' + esc(s.id) + '">الجملة اللي بعدها ⏭</button>' +
      '<div style="text-align:center;margin-top:6px"><button class="btn del small" data-act="cldel" data-id="' + esc(s.id) + '">امسح الجملة</button></div></div>';
  }).join('');
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="clback">→ كل المقاطع</button></div><h2>' + esc(c.t || 'مقطع') + '</h2><div class="mut">' + (c.note ? esc(c.note) : 'شغّل الفيديو، وبعدين حدد بداية ونهاية الجملة.') + '</div>' + (segs.length ? '' : '<div class="note">المقطع لسه فاضي. انزل تحت ودوس «🎬 جرّب التحويل» وهيجبلك كل اللي اتقال مقسّم جمل، بوقت البداية والنهاية لكل جملة.</div>') + ((segs.length && !segs.some(s => s.ph || s.say)) ? '<div class="note">الجمل دي قديمة، مش فيها شكل الكلام.<div style="margin-top:8px"><button class="btn small" style="width:100%;padding:11px" data-act="cltxfix">🔄 حدّث الجمل من الفيديو</button></div><div class="mut" id="clfixmsg"></div></div>' : '') +
    '<div class="ytw"><div id="ytbox"></div></div>' +
    '<div class="mut" id="ytstate">بحمّل المشغل...</div>' +
    '<div class="row2"><button class="btn small" data-act="clmark" data-k="a">من هنا (بداية)</button><button class="btn small" data-act="clmark" data-k="b">لحد هنا (نهاية)</button></div>' +
    '<div class="mut">البداية: <b id="clA">' + tsec(a) + '</b> · النهاية: <b id="clB">' + tsec(b) + '</b>' + (b > a ? ' · المدة ' + Math.round(b - a) + ' ثانية' : '') + '</div>' +
    '<div class="mut">سرعة التشغيل</div><div class="seg">' + [1, 0.85, 0.75].map(r => '<button data-act="clrate" data-v="' + r + '" class="' + ((S.clRate || 1) === r ? 'on' : '') + '">' + r + 'x</button>').join('') + '</div>' +
    '<div class="seg"><button data-act="clloop" class="' + (S.clLoop ? 'on' : '') + '">🔁 كرر الجملة</button><button data-act="clauto" class="' + (S.clAuto === false ? '' : 'on') + '">⏭ اللي بعدها تلقائي</button></div>' +
    '<div class="mut">الجملة بالإنجليزي</div><input id="clen" dir="ltr" placeholder="الجملة زي ما اتقالت" value="' + esc(S.clipEn || '') + '" autocomplete="off">' +
    '<div class="mut">معناها بالمصري</div><input id="clar" placeholder="المعنى" value="' + esc(S.clipAr || '') + '" autocomplete="off">' +
    '<div class="mut">ملاحظة نطق (اختياري)</div><input id="cltip" placeholder="مثال: خلي بالك من th" value="' + esc(S.clipTip || '') + '" autocomplete="off">' +
    '<button class="btn" data-act="clsave" data-id="' + esc(c.id) + '">💾 احفظ الجملة في المقطع</button><div class="mut" id="clmsg"></div></div>' +
    '<div class="card"><h2>السكريبت الكامل من يوتيوب</h2><div class="mut">بدل ما تكتب الجمل بإيدك: دوس الزرار، والتطبيق يطلب من Gemini يسمع الفيديو ويكتب كل اللي اتقال مقسّم جمل، ومع كل جملة وقتها، وشكلها لما بتتقال بسرعة (بالحروف الإنجليزية وبعدها بالعربي)، والكلمة اللي عليها التركيز، والكلمات اللي بتلزق في بعضها.</div><div id="cltxbox">' + txInner(c) + '</div></div>' +
    '<div class="card"><h2>جمل المقطع (' + segs.length + ')</h2><div class="mut">لكل جملة: اسمعها، قلّدها، سجل، وشوف النتيجة.</div></div>' + segHTML;
}

// ---------- الكتابة: تمارين إنتاج إنجليزي + تصحيح ----------
const WRLV = ['مبتدئ', 'متوسط', 'متقدم'];
const WRTASK = [
  { id: 'me', lv: 0, n: 'عرّفني بنفسك', en: 'Write 3 to 5 sentences about yourself: your name, where you live, who you live with, and one thing you like doing.', ar: 'اكتب عن نفسك: اسمك، ساكن فين، عايش مع مين، وحاجة بتحب تعملها.', min: 25, hint: ['My name is …', 'I live in …', 'I live with my …', 'I like …'] },
  { id: 'day', lv: 0, n: 'يومك العادي', en: 'Write 4 to 6 sentences about a normal day: what you do when you wake up, what you eat, and what you do at night.', ar: 'احكي يوم عادي من أول ما تصحى لحد ما تنام.', min: 30, hint: ['I wake up at …', 'First, I …', 'Then I …', 'At night I …'] },
  { id: 'home', lv: 0, n: 'بيتك', en: 'Describe your home in 4 sentences: how many rooms, what is in your room, and what you like or do not like about it.', ar: 'اوصف بيتك: كام أوضة، إيه اللي في أوضتك، وإيه اللي بتحبه أو مش بتحبه فيه.', min: 30, hint: ['My home has …', 'In my room there is …', 'I like it because …'] },
  { id: 'food', lv: 0, n: 'أكلتك المفضلة', en: 'Write about your favorite food: what it is, who cooks it, when you eat it, and why you like it.', ar: 'اكتب عن أكلك المفضل: إيه هو، مين بيعمله، بتاكله إمتى، وليه بتحبه.', min: 30, hint: ['My favorite food is …', 'My mother cooks …', 'I eat it on …', 'It tastes …'] },
  { id: 'friend', lv: 0, n: 'صاحبك', en: 'Write 4 sentences about a friend: who he is, how you met, and what you do together.', ar: 'اكتب عن صاحبك: مين هو، اتعرفتوا على بعض إزاي، وبتعملوا إيه مع بعض.', min: 30, hint: ['My friend is …', 'We met at …', 'We usually …'] },
  { id: 'shop', lv: 0, n: 'آخر حاجة اشتريتها', en: 'Write about the last thing you bought: what it was, where you bought it, how much it cost, and if you are happy with it.', ar: 'اكتب عن آخر حاجة اشتريتها: إيه هي، اشتريتها منين، بكام، وانت راضي عنها؟', min: 35, hint: ['Last week I bought …', 'It cost …', 'I am happy with it because …'] },
  { id: 'weather', lv: 0, n: 'الجو النهاردة', en: 'Write 3 to 5 sentences about the weather today: how it is, what you are wearing, and what you will do because of it.', ar: 'اكتب عن الجو النهاردة: عامل إيه، لابس إيه، وهتعمل إيه بسببه.', min: 25, hint: ['Today it is …', 'It is very hot / cold', 'I am wearing …', 'So I will …'] },
  { id: 'phone', lv: 0, n: 'الموبايل والتطبيقات', en: 'Write 4 sentences about your phone: which apps you use every day and what you use them for.', ar: 'اكتب عن موبايلك: إيه التطبيقات اللي بتستخدمها كل يوم وبتستخدمها في إيه.', min: 30, hint: ['I use … every day', 'I use it to …', 'My favorite app is …'] },
  { id: 'invite', lv: 1, n: 'رسالة تعزم صاحبك', en: 'Write a WhatsApp message to a friend inviting him out this weekend. Say the day, the place, the time, and ask him to confirm.', ar: 'اكتب رسالة واتساب لصاحبك تعزمه تخرجوا الويك إند: اليوم، المكان، الساعة، واطلب منه يأكد.', min: 35, hint: ['Are you free on …?', 'Let us meet at …', 'Does 7 work for you?', 'Let me know'] },
  { id: 'complain', lv: 1, n: 'شكوى في أوردر', en: 'You ordered something online and it arrived broken. Write a message to the shop: what you ordered, what is wrong, and what you want them to do.', ar: 'طلبت حاجة أونلاين ووصلت مكسورة. اكتب رسالة للمحل: طلبت إيه، إيه المشكلة، وعايزهم يعملوا إيه.', min: 40, hint: ['I ordered … on …', 'The problem is …', 'I would like a refund / a replacement', 'Please reply soon'] },
  { id: 'story', lv: 1, n: 'حاجة حصلتلك', en: 'Tell a short story about something that happened to you last week: what happened first, then what happened, and how it ended.', ar: 'احكي حاجة حصلتلك الأسبوع اللي فات: إيه اللي حصل الأول، وبعدين، وخلصت إزاي.', min: 45, hint: ['Last week I was …', 'Suddenly …', 'After that …', 'In the end …'] },
  { id: 'opinion', lv: 1, n: 'رأيك في حاجة', en: 'Write your opinion about living in a big city: two reasons for your opinion and one problem with it.', ar: 'اكتب رأيك في العيشة في مدينة كبيرة: سببين لرأيك ومشكلة واحدة فيها.', min: 45, hint: ['In my opinion …', 'First, …', 'Second, …', 'However, …'] },
  { id: 'ask', lv: 1, n: 'تسأل عن سعر وتوصيل', en: 'Write a message to a shop asking about a product: the price, if delivery is available to your area, and how long it takes.', ar: 'اكتب رسالة لمحل تسأل عن منتج: السعر، التوصيل لمنطقتك، وكام يوم بياخد.', min: 40, hint: ['I would like to ask about …', 'How much is …?', 'Do you deliver to …?', 'How long does it take?'] },
  { id: 'book', lv: 1, n: 'تحجز ميعاد', en: 'Write a message to book a table for four people on Friday at 8 PM. Ask if it is available and say you will arrive on time.', ar: 'اكتب رسالة تحجز ترابيزة لأربعة يوم الجمعة الساعة ٨. اسأل لو متاح وقول إنك هتوصل في الميعاد.', min: 35, hint: ['I would like to book …', 'for four people', 'Is 8 PM available?', 'Thank you'] },
  { id: 'advice', lv: 1, n: 'نصيحة لصاحبك', en: 'A friend wants to learn English but says he has no time. Write him 3 pieces of advice and one thing he should start with today.', ar: 'صاحبك عايز يتعلم إنجليزي وبيقول مش عنده وقت. اكتبله ٣ نصايح وحاجة يبدأ بيها النهاردة.', min: 45, hint: ['You should …', 'Try to …', 'It helps if …', 'Start with …'] },
  { id: 'compare', lv: 1, n: 'مقارنة بين حاجتين', en: 'Compare two things you know well, like two phones or two neighborhoods. Say what is better in each and which one you would choose.', ar: 'قارن بين حاجتين تعرفهم كويس، زي موبايلين أو منطقتين. قول إيه الأحسن في كل واحدة، وانت تختار أنهي.', min: 50, hint: ['X is cheaper than Y', 'Y is faster', 'The biggest difference is …', 'I would choose …'] },
  { id: 'problem', lv: 2, n: 'مشكلة وحلها', en: 'Something broke at home, like the water or the internet. Describe the problem, what you did step by step, and how it was fixed.', ar: 'حاجة باظت في البيت، زي المية أو النت. اوصف المشكلة، عملت إيه خطوة خطوة، واتصلحت إزاي.', min: 60, hint: ['The problem started when …', 'First I checked …', 'Then I called …', 'In the end …'] },
  { id: 'sorry', lv: 2, n: 'اعتذار وتأجيل ميعاد', en: 'You missed an appointment. Write a message apologizing, explaining briefly why, and asking for a new time.', ar: 'فاتك ميعاد. اكتب رسالة تعتذر، تشرح باختصار السبب، وتطلب ميعاد جديد.', min: 45, hint: ['I am really sorry that …', 'The reason is …', 'Could we move it to …?', 'Thanks for understanding'] },
  { id: 'scene', lv: 2, n: 'اوصف مشهد', en: 'Describe a scene you saw today in 6 sentences: the place, the people, what they were doing, the sounds, and how it made you feel.', ar: 'اوصف مشهد شفته النهاردة في ٦ جمل: المكان، الناس، بيعملوا إيه، الأصوات، وحسست بإيه.', min: 60, hint: ['I was walking …', 'There were …', 'They were …', 'It made me feel …'] },
  { id: 'other', lv: 2, n: 'الرأي التاني', en: 'Pick something you disagree with, like people saying learning English needs a lot of money. Write the opposite opinion and support it with two examples.', ar: 'اختار حاجة بتختلف معاها، زي إن تعلم الإنجليزي محتاج فلوس كتير. اكتب الرأي التاني وادعمه بمثالين.', min: 60, hint: ['Some people say …', 'I do not agree because …', 'For example …', 'That is why …'] },
  { id: 'week', lv: 2, n: 'خطة أسبوعك', en: 'Write your plan for next week: three things you will do, when you will do them, and why they matter to you.', ar: 'اكتب خطتك للأسبوع الجاي: ٣ حاجات هتعملها، هتعملها إمتى، وليه مهمة ليك.', min: 55, hint: ['Next week I am going to …', 'On Monday I will …', 'This matters because …'] },
  { id: 'culture', lv: 2, n: 'فرق في العادات', en: 'Write about one habit in Egypt that visitors from another country might not understand, and explain it in a friendly way.', ar: 'اكتب عن عادة في مصر يمكن حد من بره مايفهمهاش، واشرحها بطريقة ودودة.', min: 60, hint: ['In Egypt, people usually …', 'Visitors may think …', 'The reason is …'] },
  { id: 'formal', lv: 2, n: 'رسالة رسمية', en: 'Write a short formal message to a company: say who you are, what the problem is, what you already tried, and what you expect from them.', ar: 'اكتب رسالة رسمية قصيرة لشركة: انت مين، المشكلة إيه، جربت إيه، ومستني منهم إيه.', min: 60, hint: ['Dear Sir or Madam,', 'I am writing about …', 'I have already …', 'I would appreciate …'] },
  { id: 'review', lv: 2, n: 'رأيك في فيلم أو مسلسل', en: 'Write about a film or series you watched: what it is about, what you liked, what you did not like, and whether you recommend it.', ar: 'اكتب عن فيلم أو مسلسل شفته: عن إيه، عجبك إيه، مش عجبك إيه، وترشحه ولا لأ.', min: 60, hint: ['It is about …', 'What I liked most is …', 'The only problem is …', 'I recommend it if …'] }
];
const wrAll = () => { const w = (S.wr = S.wr || {}); if (!w.tries) w.tries = []; if (!w.mist) w.mist = {}; if (!w.done) w.done = {}; return w; };
const wrD = () => (S.wrDraft = S.wrDraft || { task: '', free: '' });
const wrTodayN = () => ((wrAll().done || {})[today()] || 0);
function wrDayNo() { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) + d.getFullYear() * 400; }
function wrTaskLv() { const i = cefrIdx(cefrLv()); return i <= 1 ? 0 : i === 2 ? 1 : 2; }
function wrTasksForLevel() { const lv = wrTaskLv(), L2 = WRTASK.filter(x => x.lv === lv); return L2.length ? L2 : WRTASK; }
function wrDaily() {
  const w = wrAll(), P = wrTasksForLevel();
  if (w.td === today() && w.tid) { const t = WRTASK.find(x => x.id === w.tid); if (t && t.lv === wrTaskLv()) return t; }
  return P[wrDayNo() % P.length];
}
function wrNext() {
  const w = wrAll(), cur = wrDaily();
  const P = wrTasksForLevel();
  const i = P.findIndex(x => x.id === cur.id);
  const t = P[(i + 1 + P.length) % P.length];
  w.td = today(); w.tid = t.id; save(); render();
}
const wrWords = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const wrScoreCls = n => n >= 80 ? 'good' : n >= 60 ? 'mid' : 'bad';
// --- معيار المستوى في الكتابة ---
function wrStd() { return (window.WR_STD || {})[cefrLv()] || (window.WR_STD || {}).A1 || { words: [25, 50], links: ['and', 'but', 'because'], minLinks: 2, minParas: 1, crit: [], struct: '' }; }
function wrMetrics(txt) {
  const t = String(txt || '').trim();
  const words = t.split(/\s+/).filter(Boolean);
  const sents = t.split(/[.!?]+/).map(x => x.trim()).filter(x => x.split(/\s+/).filter(Boolean).length > 1);
  const lens = sents.map(x => x.split(/\s+/).filter(Boolean).length);
  const avg = lens.length ? Math.round(lens.reduce((a, b) => a + b, 0) / lens.length) : 0;
  const low = t.toLowerCase();
  const st = wrStd();
  const links = (st.links || []).filter(l => low.indexOf(l) >= 0);
  const paras = t.split(/\n+/).filter(x => x.trim().length > 20).length;
  const uniq = {};
  words.forEach(w => { const k = w.toLowerCase().replace(/[^a-z']/g, ''); if (k.length > 2) uniq[k] = (uniq[k] || 0) + 1; });
  const rep = Object.keys(uniq).filter(k => uniq[k] >= 4).length;
  return { w: words.length, n: sents.length, avg: avg, links: links, paras: paras, rep: rep };
}
function wrLocal(txt) {
  const m = wrMetrics(txt), st = wrStd(), out = [];
  const rng = st.words || [25, 50], mn = rng[0], mx = rng[1];
  out.push({ k: 'الطول', ok: m.w >= mn && m.w <= mx * 1.4, note: 'كتبت ' + m.w + ' كلمة · المطلوب من ' + mn + ' لـ' + mx });
  out.push({ k: 'جمل متنوعة', ok: m.n >= Math.max(3, Math.round(m.w / 25)) && m.avg >= 7 && m.avg <= 26, note: 'عدد الجمل ' + m.n + ' · متوسط طول الجملة ' + m.avg + ' كلمة' });
  out.push({ k: 'روابط', ok: m.links.length >= (st.minLinks || 3), note: (m.links.length ? 'استخدمت: ' + m.links.slice(0, 5).join('، ') : 'مفيش روابط') + ' · المطلوب ' + (st.minLinks || 3) + ' على الأقل' });
  out.push({ k: 'تنظيم', ok: m.paras >= (st.minParas || 1), note: 'عدد الفقرات ' + m.paras + ' · المطلوب ' + (st.minParas || 1) });
  out.push({ k: 'مفيش تكرار', ok: m.rep <= 2, note: m.rep ? 'فيه ' + m.rep + ' كلمة اتكررت ٤ مرات أو أكتر' : 'مفيش كلمة اتكررت كتير' });
  return { m: m, rows: out, pass: out.filter(x => x.ok).length };
}
function wrStdCard(txt) {
  const st = wrStd(), L = cefrLv(), R = wrLocal(txt);
  return '<div class="card"><h2>معيار ' + L + ' في الكتابة</h2><div class="mut">' + esc(st.struct || '') + '</div>'
    + (st.crit || []).map(c => '<div class="mut">• ' + esc(c) + '</div>').join('')
    + '<div class="mut" style="margin-top:10px">اللي كتبته دلوقتي: ' + (R.m.w ? R.pass + ' من ' + R.rows.length + ' على المعيار' : 'لسه مفيش حاجة') + '</div>'
    + R.rows.map(x => '<div class="pstep ' + (x.ok ? 'done' : '') + '"><div class="pnum">' + (x.ok ? '✓' : '·') + '</div><div class="pbody"><div class="pname">' + esc(x.k) + '</div><div class="pmeta">' + esc(x.note) + '</div></div></div>').join('')
    + '<div class="mut">التقييم ده بيتحسب من غير مفتاح. التصحيح بالـAI بيعدي على نفس المعيار ويزود الأخطاء والدقة.</div></div>';
}
function wrAvg() { const T = wrAll().tries || []; if (!T.length) return 0; return Math.round(T.reduce((a, x) => a + (x.score || 0), 0) / T.length); }
const wrMistN = () => Object.keys(wrAll().mist || {}).reduce((a, k) => a + (wrAll().mist[k].n || 0), 0);
const MIST_AR = { grammar: 'قواعد', spelling: 'إملاء', word: 'اختيار كلمة', order: 'ترتيب الجملة', preposition: 'حرف جر', tense: 'زمن الفعل', article: 'a / an / the', punctuation: 'ترقيم' };
const WR_SYS = SYS + ' You are correcting a learner\'s writing. Be warm and direct. Explain mistakes in simple Egyptian Arabic, never a literal translation. Keep his own words and level: fix only real mistakes, do not rewrite correct sentences and do not add new ideas.';

function vWrAll() {
  if (ui.wrv === 'book') return vWrBook();
  if (ui.wrv === 'mist') return vWrMist();
  if (ui.wrv === 'one') return vWrOne();
  const w = wrAll(), T = w.tries || [], t = wrDaily(), D = wrD();
  const last = (ui.wrLast && T.find(x => x.id === ui.wrLast)) || null;
  const lastFree = (ui.wrLastFree && T.find(x => x.id === ui.wrLastFree)) || null;
  const avg = wrAvg();
  const hint = (t.hint || []).map(x => '<span dir="ltr">' + esc(x) + '</span>').join('');
  let h = '<div class="card"><h2>تمارين الكتابة</h2><div class="mut">هنا بتكتب إنجليزي بنفسك، والتصحيح بيقولك إيه الغلط وليه، بالمصري. كل تمرين بيتسجل، والأخطاء بتتلم عشان تعرف إيه اللي بيتكرر منك.</div>'
    + '<div class="stats"><div><b>' + T.length + '</b><small>تمرين مصحح</small></div><div><b>' + (avg ? avg + '%' : '—') + '</b><small>متوسط درجتك</small></div><div><b>' + wrMistN() + '</b><small>غلطة متسجلة</small></div></div>'
    + '<div class="row2"><button class="btn sec small" data-act="wrbook">كتابتي السابقة</button><button class="btn sec small" data-act="wrmist">أخطائي</button></div></div>';

  h += '<div id="wrStdBox">' + wrStdCard(D.task || '') + '</div>';
  h += '<div class="card"><h2>تمرين النهاردة</h2><div class="mut">' + esc(cefrLv()) + ' · لازم ' + Math.max(t.min, (wrStd().words || [25])[0]) + ' كلمة على الأقل حسب معيار مستواك</div>'
    + '<div class="ex st" style="margin-top:8px"><b>' + esc(t.n) + '</b><div dir="ltr" style="text-align:left;margin-top:6px">' + esc(t.en) + '</div></div>'
    + '<div class="ar">' + esc(t.ar) + '</div>'
    + (hint ? '<div class="chipsx">' + hint + '</div>' : '')
    + '<label class="f">اكتب هنا بالإنجليزي</label><textarea id="wrTask" data-wr="task" dir="ltr" rows="6" placeholder="Write in English here…">' + esc(D.task || '') + '</textarea>'
    + '<div class="mut" id="wrTaskN">' + wrWords(D.task) + ' كلمة</div>'
    + '<button class="btn" data-act="wrfix" data-id="task">صحّح كتابتي</button>'
    + '<button class="btn sec small" data-act="wrnext" style="margin-top:8px">تمرين تاني</button>'
    + '<div class="mut" id="wrMsg"></div>'
    + (last ? wrFbHTML(last) : '')
    + '</div>';

  h += vWrDrillCard();

  h += '<div class="card"><h2>اكتب براحتك</h2><div class="mut">اكتب أي حاجة عايز تقولها بالإنجليزي: رسالة، رأي، يومك. هصححهالك زي التمرين.</div>'
    + '<textarea id="wrFree" data-wr="free" dir="ltr" rows="5" placeholder="Write anything in English…">' + esc(D.free || '') + '</textarea>'
    + '<div class="mut" id="wrFreeN">' + wrWords(D.free) + ' كلمة</div>'
    + '<button class="btn sec" data-act="wrfix" data-id="free">صحّح اللي كتبته</button>'
    + '<div class="mut" id="wrMsg2"></div>'
    + (lastFree ? wrFbHTML(lastFree) : '')
    + '</div>';
  return h;
}

function wrFbHTML(x) {
  const r = x.res || {}, ms = Array.isArray(r.mistakes) ? r.mistakes : [];
  const fixed = String(r.fixed || '');
  const better = String(r.better || '');
  const tips = Array.isArray(r.tips) ? r.tips : [];
  const sc = Math.max(0, Math.min(100, Math.round(+(r.score != null ? r.score : x.score) || 0)));
  return '<div class="assess"><div class="scores"><div class="sc ' + wrScoreCls(sc) + '"><b>' + sc + '</b><small>تقدير</small></div>'
    + '<div class="sc"><b>' + wrWords(x.text) + '</b><small>كلمة كتبتها</small></div>'
    + '<div class="sc ' + (ms.length ? 'mid' : 'good') + '"><b>' + ms.length + '</b><small>غلطة</small></div></div>'
    + (fixed ? '<div class="note"><b>التصحيح:</b><div dir="ltr" style="text-align:left;margin-top:6px">' + esc(fixed) + '</div><button class="btn sec small" data-act="say" data-t="' + esc(fixed) + '" style="margin-top:8px">🔊 اسمعها</button></div>' : '')
    + (ms.length ? '<div class="note"><b>الغلطات واحدة واحدة:</b>' + ms.map(m => '<div class="sent"><div class="missw" dir="ltr" style="text-align:left">' + esc(m.wrong || '') + '</div><div class="okw" dir="ltr" style="text-align:left">' + esc(m.right || '') + '</div><div class="mut">' + esc(m.why || '') + (m.type && MIST_AR[m.type] ? ' · ' + MIST_AR[m.type] : '') + '</div></div>').join('') + '</div>' : '<div class="note ok">مفيش غلطات في الكتابة دي. كويس.</div>')
    + (better ? '<div class="note"><b>نسخة أحسن (نفس مستواك):</b><div dir="ltr" style="text-align:left;margin-top:6px">' + esc(better) + '</div><button class="btn sec small" data-act="say" data-t="' + esc(better) + '" style="margin-top:8px">🔊 اسمعها</button></div>' : '')
    + (tips.length ? '<div class="note"><b>ركز على:</b><br>' + tips.map(t => esc(t)).join('<br>') + '</div>' : '')
    + (crit.length ? '<div class="note"><b>' + esc(lvTxt) + ':</b>' + crit.map(c => '<div class="pstep ' + (c.ok ? 'done' : '') + '"><div class="pnum">' + (c.ok ? '✓' : '·') + '</div><div class="pbody"><div class="pname">' + esc(c.k || '') + '</div><div class="pmeta">' + esc(c.note || '') + '</div></div></div>').join('') + '<div class="mut" style="margin-top:8px">' + (r.ready ? 'مستواك في الكتابة ماشي على المعيار — كمّل تمارين أصعب.' : 'لسه محتاج شغل على النقط اللي فوق قبل ما تعتبر الكتابة عدّت معيار ' + esc(r.lv || '') + '.') + '</div></div>'
      : (std ? '<div class="note"><b>' + esc(lvTxt) + ' (محسوب من غير مفتاح):</b>' + std.rows.map(c => '<div class="mut">' + (c.ok ? '✓ ' : '• ') + esc(c.k) + ' — ' + esc(c.note) + '</div>').join('') + '</div>' : ''))
    + (r.next ? '<div class="mut">' + esc(r.next) + '</div>' : '')
    + '<div class="mut">التصحيح من Gemini على مفتاحك، تقدير تقريبي وممكن يفوّت حاجة.</div></div>';
}

function vWrBook() {
  const T = (wrAll().tries || []).slice().reverse();
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="wrback">→ الكتابة</button></div><h2>كتابتي السابقة</h2><div class="mut">' + T.length + ' تمرين محفوظ على الموبايل.</div>'
    + (T.length ? T.slice(0, 60).map(x => '<div class="it" data-act="wropen" data-id="' + x.id + '"><div class="wh"><div class="en" dir="ltr" style="text-align:left;font-weight:700">' + esc((x.text || '').slice(0, 70)) + ((x.text || '').length > 70 ? '…' : '') + '</div><span class="chip">' + Math.round(x.score || 0) + '</span></div><div class="mut">' + esc(x.d) + ' · ' + esc(x.title || '') + ' · ' + (((x.res || {}).mistakes || []).length) + ' غلطة</div></div>').join('') : '<div class="mut">لسه مفيش. ابدأ بتمرين النهاردة.</div>') + '</div>';
}
function vWrOne() {
  const x = (wrAll().tries || []).find(z => z.id === ui.wrOne);
  if (!x) { ui.wrv = null; return vWrAll(); }
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="wrbook">→ كتابتي السابقة</button></div><h2>' + esc(x.title || 'كتابة') + '</h2><div class="mut">' + esc(x.d) + '</div><div class="note"><b>اللي كتبته:</b><div dir="ltr" style="text-align:left;margin-top:6px">' + esc(x.text) + '</div></div>' + wrFbHTML(x) + '</div>';
}
function vWrMist() {
  const M = wrAll().mist || {}, ks = Object.keys(M).sort((a, b) => (M[b].n || 0) - (M[a].n || 0));
  return '<div class="card"><div class="row2"><button class="btn sec small" data-act="wrback">→ الكتابة</button></div><h2>أخطائي</h2><div class="mut">الأخطاء اللي بتتكرر في كتابتك، من الأكتر للأقل. شوف اللي بيتكرر وركز عليه.</div>'
    + (ks.length ? ks.map(k => '<div class="sent"><div class="wh"><div><b>' + esc(MIST_AR[k] || k) + '</b></div><span class="chip">' + (M[k].n || 0) + ' مرة</span></div>' + (M[k].ex || []).slice(0, 3).map(e => '<div class="mut"><span class="missw" dir="ltr">' + esc(e[0] || '') + '</span> → <span class="okw" dir="ltr">' + esc(e[1] || '') + '</span></div>').join('') + '</div>').join('') : '<div class="mut">لسه مفيش أخطاء مسجلة.</div>') + '</div>';
}

// --- تمرين الجملة: عربي إلى إنجليزي، مقارنة محلية الأول وبعدين جيمناي لو محتاج ---
const wrNorm = s => String(s || '').toLowerCase().replace(/[.,!?;:"'’‘`()\-—–]/g, ' ').replace(/\s+/g, ' ').trim();
function vWrDrillCard() {
  const D = S.wrDr;
  if (!D || D.d !== today()) {
    return '<div class="card"><h2>جملة بالإنجليزي</h2><div class="mut">٥ جمل بالمصري، وانت تكتبهم بالإنجليزي. تصحيح فوري، ومن غير مفتاح لو كتبتها زي الجملة الأصلية.</div><button class="btn sec" data-act="wrdrnew">ابدأ ٥ جمل</button></div>';
  }
  const res = D.res || null;
  let h = '<div class="card"><h2>جملة بالإنجليزي</h2><div class="mut">اكتب كل جملة بالإنجليزي في الخانة اللي تحتها.</div>';
  D.q.forEach((q, i) => {
    const r = res && res[i];
    const a = (D.a || {})[i] || '';
    h += '<div class="sent"><div class="ar">' + esc(q.ar) + '</div>'
      + '<textarea data-wrd="' + i + '" dir="ltr" rows="2" placeholder="In English…" style="margin-top:6px">' + esc(a) + '</textarea>'
      + (r ? (r.ok ? '<div class="okc">صح ✓</div>' : '<div class="noc">محتاجة تصليح</div>')
        + '<div class="mut" dir="ltr" style="text-align:left">' + esc(r.right || q.en) + '</div>'
        + (r.why ? '<div class="mut">' + esc(r.why) + '</div>' : '') : '')
      + '</div>';
  });
  h += '<button class="btn" data-act="wrdrfix">صحّح الجمل</button><button class="btn sec small" data-act="wrdrnew" style="margin-top:8px">٥ جمل جداد</button><div class="mut" id="wrDrMsg"></div></div>';
  return h;
}
async function wrDrNew() {
  const msg = document.getElementById('wrDrMsg');
  const idx = (window.BANKIDX || []).filter(t => !t.g && WORK_TOPICS.indexOf(t.id) < 0);
  const pick = [];
  const tps = idx.slice();
  for (let i = 0; i < 14 && pick.length < 5 && tps.length; i++) {
    const t = tps.splice(Math.floor(Math.random() * tps.length), 1)[0];
    if (!window.BANKD[t.id]) { try { await bLoad([t.id]); } catch (e) { } }
    const rows = (window.BANKD[t.id] || []).filter(x => x && x[0] && x[1] && String(x[0]).split(' ').length >= 4);
    if (!rows.length) continue;
    const r = rows[Math.floor(Math.random() * rows.length)];
    pick.push({ en: r[0], ar: r[1] });
  }
  if (!pick.length) { if (msg) msg.textContent = 'مش قادر أجيب جمل دلوقتي. جرب تاني.'; return; }
  S.wrDr = { d: today(), q: pick, a: {}, res: null };
  save(); render(); window.scrollTo(0, 0);
}
async function wrDrFix() {
  const D = S.wrDr; if (!D) return;
  const msg = document.getElementById('wrDrMsg');
  if (msg) msg.textContent = 'بصحح...';
  const res = {}, todo = [];
  D.q.forEach((q, i) => {
    const his = String((D.a || {})[i] || '').trim();
    if (!his) { res[i] = { ok: false, right: q.en, why: 'مكتبتهاش. جرب تكتبها.' }; return; }
    if (wrNorm(his) === wrNorm(q.en)) { res[i] = { ok: true, right: q.en, why: '' }; return; }
    todo.push({ i: i, ar: q.ar, target: q.en, his: his });
  });
  if (todo.length) {
    const p = 'The learner is an Egyptian Arabic speaker learning everyday American English. For each item he was shown an Egyptian Arabic sentence and had to write it in English. His answer is "his", and "target" is one correct English version. Judge only if his English means the same thing and is correct. If his answer is also correct, ok=true and right should be his own sentence (tidied only if it has a real mistake). If it is wrong, ok=false, right = the best short natural English version, and why = one short tip in Egyptian Arabic (what was wrong, in one line). Reply ONLY with JSON {"items":[{"i":0,"ok":true,"right":"","why":""}]}\n\n' + JSON.stringify(todo);
    try {
      const r = await gemini(p, WR_SYS);
      (r.items || []).forEach(z => {
        const i = +z.i;
        if (!isFinite(i) || !D.q[i]) return;
        res[i] = { ok: !!z.ok, right: z.right || D.q[i].en, why: z.why || '' };
      });
    } catch (e) { if (msg) msg.textContent = aiErr(e); return; }
  }
  D.q.forEach((q, i) => { if (!res[i]) res[i] = { ok: false, right: q.en, why: '' }; });
  D.res = res;
  wrAll().done[today()] = wrTodayN() + 1;
  save(); render(); window.scrollTo(0, 0);
}

async function wrFix(kind) {
  const t = kind === 'free' ? null : wrDaily();
  const txt = String(wrD()[kind] || '').trim();
  const msg = document.getElementById(kind === 'free' ? 'wrMsg2' : 'wrMsg');
  if (!txt) { if (msg) msg.textContent = 'اكتب حاجة الأول.'; return; }
  if (wrWords(txt) < 3) { if (msg) msg.textContent = 'اكتب جملة كاملة على الأقل.'; return; }
  if (msg) msg.textContent = 'بصحح...';
  const st = wrStd(), LV = cefrLv(), M = wrMetrics(txt);
  const p = 'Task the learner was given: ' + (t ? '"' + t.en + '"' : 'free writing, he writes whatever he wants') + '.\n'
    + 'The learner is at CEFR level ' + LV + '. The exit standard for writing at this level is: ' + (st.crit || []).join(' | ') + ' Expected length ' + (st.words || [25, 50]).join('-') + ' words. Structure: ' + (st.struct || '') + '.\n'
    + 'His text has ' + M.w + ' words, ' + M.n + ' sentences, average sentence length ' + M.avg + ' words, ' + M.paras + ' paragraphs, and these linkers: ' + (M.links.join(', ') || 'none') + '.\n'
    + 'What he wrote:\n"""' + txt + '"""\n'
    + 'Give: score 0-100 (how correct and clear it is), level (beginner|intermediate|advanced), fixed (his own text with only real mistakes fixed, keep his words and style, do not add ideas), mistakes (every real mistake: wrong = his exact words, right = the fix, why = one short line in simple Egyptian Arabic saying what was wrong and the rule, type = grammar|spelling|word|order|preposition|tense|article|punctuation), better (one more natural American version of the whole text at the same level, not harder, not longer), tips (2 or 3 short tips in Egyptian Arabic), next (one short line in Egyptian Arabic: what to practice next).\n'
    + 'Also judge him against that level standard: crit = one entry per standard point above, in the same order, each {k: short Arabic label, ok: true|false, note: one short Egyptian-Arabic line with what is missing or what is good}. ready = true only if he meets the standard well enough to write like this at ' + LV + ' in real life.\n'
    + 'Reply ONLY with JSON: {"score":0,"level":"beginner","fixed":"","mistakes":[{"wrong":"","right":"","why":"","type":"grammar"}],"better":"","tips":["",""],"next":"","crit":[{"k":"","ok":true,"note":""}],"ready":false}';
  let r;
  try { r = await gemini(p, WR_SYS); }
  catch (e) { if (msg) msg.textContent = aiErr(e); return; }
  const W = wrAll();
  const x = { id: 'w' + Date.now().toString(36), d: today(), at: Date.now(), title: t ? t.n : 'كتابة حرة', taskId: t ? t.id : '', text: txt, score: Math.round(+r.score || 0), res: { fixed: r.fixed || '', mistakes: Array.isArray(r.mistakes) ? r.mistakes : [], better: r.better || '', tips: Array.isArray(r.tips) ? r.tips : [], next: r.next || '', crit: Array.isArray(r.crit) ? r.crit : [], ready: !!r.ready, lv: cefrLv(), std: wrLocal(txt) } };
  W.tries = (W.tries || []).concat([x]);
  if (W.tries.length > 200) W.tries = W.tries.slice(-200);
  x.res.mistakes.forEach(m => {
    const k = String(m.type || 'grammar').toLowerCase().trim();
    if (!MIST_AR[k]) return;
    W.mist = W.mist || {};
    W.mist[k] = W.mist[k] || { n: 0, ex: [] };
    W.mist[k].n++;
    if (m.wrong && m.right) { W.mist[k].ex = W.mist[k].ex || []; W.mist[k].ex.unshift([m.wrong, m.right]); W.mist[k].ex = W.mist[k].ex.slice(0, 4); }
  });
  W.done[today()] = wrTodayN() + 1;
  wrD()[kind] = '';
  if (kind === 'free') ui.wrLastFree = x.id; else ui.wrLast = x.id;
  save(); render(); window.scrollTo(0, 0);
}

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset && t.dataset.wr) {
    wrD()[t.dataset.wr] = t.value;
    const n = document.getElementById(t.dataset.wr === 'free' ? 'wrFreeN' : 'wrTaskN');
    if (n) n.textContent = wrWords(t.value) + ' كلمة';
    const sb = document.getElementById('wrStdBox');
    if (sb && t.dataset.wr === 'task') sb.innerHTML = wrStdCard(t.value);
    clearTimeout(window.__wrS); window.__wrS = setTimeout(() => { try { save(); } catch (x) { } }, 900);
    return;
  }
  if (t.dataset && t.dataset.wrd != null) { if (S.wrDr) { S.wrDr.a = S.wrDr.a || {}; S.wrDr.a[t.dataset.wrd] = t.value; } }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'wrfix') { wrFix(b.dataset.id === 'free' ? 'free' : 'task'); return; }
  if (a === 'wrnext') { wrNext(); return; }
  if (a === 'wrbook') { ui.wrv = 'book'; render(); window.scrollTo(0, 0); return; }
  if (a === 'wrmist') { ui.wrv = 'mist'; render(); window.scrollTo(0, 0); return; }
  if (a === 'wrback') { ui.wrv = null; ui.wrOne = null; render(); window.scrollTo(0, 0); return; }
  if (a === 'wropen') { ui.wrOne = b.dataset.id; ui.wrv = 'one'; render(); window.scrollTo(0, 0); return; }
  if (a === 'wrdrnew') { wrDrNew(); return; }
  if (a === 'wrdrfix') { wrDrFix(); return; }
});

function render() {
  nav(); $('#hdrDate').textContent = today();
  if (!exFixDone && (S.tab === 'rev' || S.tab === 'lib')) { if (window.THEMES) exFix(); else themeLoad().then(() => { exFix(); render(); }); }
  if (S.tab === 'bank' && !ui.bload) { const need = bCurIds().filter(i => !window.BANKD[i] && !bTried.has(i)); if (need.length) setTimeout(bShow, 0); }
  $('#app').innerHTML = d3strip() + ({ day: vDayAll, cefr: vCefr, exam: vExam, read: vRead, plan: vPlan, today: vToday, lib: vLib, bank: vBank, conv: vConv, clips: vClips, rev: vRev, lis: vLis, gram: vGram, prog: vProg, story: vStory, wr: vWrAll, me: vMe }[S.tab]() || vDayAll());
  if (S.tab === 'clips' && ui.cl) { const c = clFind(ui.cl); if (c && c.vid) ytMount(c.vid); }
}

// ---------- AI actions ----------
const themeLoad = () => new Promise(res => {
  if (window.THEMES) return res();
  const tag = () => { const sc = document.createElement('script'); sc.src = 'daily/themes.js?v=1'; sc.onload = sc.onerror = () => res(); document.head.appendChild(sc); };
  fetch('daily/themes.js', { cache: 'reload' }).then(r => r.text()).then(t => { try { (new Function(t))(); } catch (e) { } if (window.THEMES) res(); else tag(); }).catch(tag);
});
const infoLoad = () => new Promise(res => {
  if (window.EXINFO) return themeLoad().then(res);
  const sc = document.createElement('script'); sc.src = 'daily/exinfo.js?v=2';
  sc.onload = sc.onerror = () => themeLoad().then(res); document.head.appendChild(sc);
});
const themes = () => window.THEMES || [];
const themeById = id => themes().filter(t => t.id === id)[0] || null;
const themeOk = t => !!(t && (t.w || []).length >= 5 && (t.p || []).length >= 5);
const themeList = () => themes().filter(themeOk);
const dayTheme = () => { const T = themeList(); return T.length ? T[((dayNo() % T.length) + T.length) % T.length] : null; };
function pickTheme() {
  const d = S.days[today()] || {};
  const t = d.theme ? themeById(d.theme) : null;
  if (themeOk(t)) return t;
  return dayTheme();
}
const exInfo = s => (window.EXINFO || {})[String(s || '').trim()] || {};
const exAr = (w, s) => { const k = String(s || '').trim(); const a = w && w.arx && w.arx[k]; return (typeof a === 'string' && a) || exInfo(k).a || ''; };
const exSit = s => exInfo(s).s || '';
const wSit = k => (window.EXW || {})[String(k || '').toLowerCase()] || '';
const dLoad = () => new Promise(res => {
  if (window.DAILY && (window.DAILY.w || []).length) return infoLoad().then(res);
  const sc = document.createElement('script'); sc.src = 'daily/index.js?v=2';
  sc.onload = sc.onerror = () => infoLoad().then(res); document.head.appendChild(sc);
});
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
function pickN(list, start, n, used) {
  const out = []; let i = start, guard = 0;
  while (out.length < n && guard < list.length * 2) {
    const it = list[((i % list.length) + list.length) % list.length];
    const k = String(it[0]).toLowerCase();
    if (!used.has(k)) { used.add(k); out.push(it); }
    i++; guard++;
  }
  return out;
}
function dWord(it, kind) {
  const t = it[2] || [], ax = it[6] || [], sx = it[7] || [];
  return {
    w: it[0], ar: it[1], kind, ex: [t[1] || t[0] || ''],
    tx: { pa: t[0] || '', pr: t[1] || '', fu: t[2] || '', qu: t[3] || '', ne: t[4] || '', ex: t[5] || '' },
    good: it[3] || [], bad: it[4] || [], wsit: it[5] || '',
    arx: t.reduce((o, s, i) => { const k = String(s || '').trim(); const a = ax[i] || ((window.EXINFO || {})[k] || {}).a; if (k && a) o[k] = a; return o; }, {}),
    sx: t.reduce((o, s, i) => { const k = String(s || '').trim(); const v = sx[i] || ((window.EXINFO || {})[k] || {}).s; if (k && v) o[k] = v; return o; }, {})
  };
}
function dRefresh() {
  const D = window.DAILY || {};
  const TH = themes().reduce((a, t) => a.concat(t.w || [], t.p || []), []);
  const all = (D.w || []).concat(D.p || [], TH);
  if (!all.length) return false;
  const map = {}; all.forEach(it => { map[String(it[0]).toLowerCase()] = it; });
  let n = 0;
  S.words.forEach(w => {
    const it = map[String(w.w).toLowerCase()]; if (!it) return;
    const f = dWord(it, isPhr(w) ? 'phrasal' : 'word');
    const sig = JSON.stringify([w.ar, w.tx, w.good, w.bad, w.arx, w.sx, w.wsit]);
    w.ar = f.ar; w.tx = f.tx; w.good = f.good; w.bad = f.bad; w.arx = f.arx; w.sx = f.sx; w.wsit = f.wsit;
    if (JSON.stringify([w.ar, w.tx, w.good, w.bad, w.arx, w.sx, w.wsit]) !== sig) n++;
  });
  if (n) save();
  return n > 0;
}
async function pickSents(topics, dayN, usedS, n) {
  const myLv = cefrIdx(cefrLv());
  const out = [];
  const themeIds = (topics && topics.length)
    ? bIdx().filter(t => topics.indexOf(t.id) > -1 && WORK_TOPICS.indexOf(t.id) < 0).map(t => t.id)
    : bIdx().filter(t => t.c > 2 && WORK_TOPICS.indexOf(t.id) < 0).map(t => t.id);
  if (!themeIds.length) return out;
  // دور جوه مواضيع اليوم بالمستوى بالظبط، وبعدين المكتبة كلها بنفس المستوى، وبعدها توسّع تدريجيًا
  const takeFrom = async (ids, tol, want) => {
    const got = [];
    for (const id of ids) {
      if (got.length >= want) break;
      if (!window.BANKD[id]) await bLoad([id]);
      const arr = window.BANKD[id] || [];
      for (let k = 0; k < arr.length && got.length < want; k++) {
        const row = arr[k];
        const key = String(row[0]).toLowerCase();
        if (usedS.has(key)) continue;
        if (Math.abs(cefrIdx(cefrSent(row)) - myLv) > tol) continue;
        usedS.add(key); got.push([id, k]);
      }
    }
    return got;
  };
  const allIds = bIdx().filter(t => WORK_TOPICS.indexOf(t.id) < 0).map(t => t.id);
  const rotate = (ids, off) => ids.slice(off % Math.max(1, ids.length)).concat(ids.slice(0, off % Math.max(1, ids.length)));
  const themeRot = rotate(themeIds, dayN * 3);
  const allRot = rotate(allIds, dayN * 7);
  const rounds = [[themeRot, 0], [allRot, 0], [themeRot, 1], [allRot, 1], [themeRot, 9]];
  for (const [ids, tol] of rounds) {
    if (out.length >= n) break;
    const got = await takeFrom(ids, tol, n - out.length);
    got.forEach(x => out.push(x));
  }
  return out.slice(0, n);
}
async function genDaily(forceTheme) {
  ui.busy = 'gen'; ui.msg = ''; render();
  try {
    await dLoad();
    if (!window.THEMES) { try { await themeLoad(); } catch (e) { } }
    const dk = today();
    const day = S.days[dk] || (S.days[dk] = { words: [], sents: [] });
    if (typeof forceTheme === 'string' && day.pack && day.pack.th !== forceTheme && day.pack.ids) {
      const kw = new Set(day.pack.ids.w || []), ks = new Set(day.pack.ids.s || []);
      S.words = S.words.filter(x => !(kw.has(x.id) && x.added === dk));
      S.sents = S.sents.filter(x => !(ks.has(x.id) && x.added === dk));
      day.words = (day.words || []).filter(id => !kw.has(id));
      day.sents = (day.sents || []).filter(id => !ks.has(id));
      day.pack = null;
    }
    if (typeof forceTheme === 'string') { day.theme = forceTheme; day.pack = null; save(); }
    const packShapeOk = p => p && (p.w || []).length === 3 && (p.p || []).length === 2 && (p.s || []).length === 5;
    if (day.pack && day.pack.v !== 2 && !packShapeOk(day.pack)) {
      const kw = new Set((day.pack.ids && day.pack.ids.w) || []), ks = new Set((day.pack.ids && day.pack.ids.s) || []);
      S.words = S.words.filter(x => !(kw.has(x.id) && x.added === dk));
      S.sents = S.sents.filter(x => !(ks.has(x.id) && x.added === dk));
      day.words = (day.words || []).filter(id => !kw.has(id));
      day.sents = (day.sents || []).filter(id => !ks.has(id));
      day.pack = null; save();
    }
    const th = pickTheme();
    if (!day.pack) {
      const usedW = new Set(S.words.map(w => String(w.w).toLowerCase()));
      const usedS = new Set(S.sents.map(x => String(x.t).toLowerCase()));
      const dayN = dayNo();
      const D = window.DAILY || {};
      let pw = [], pp = [], ps = [];
      const myLvI = cefrIdx(cefrLv());
      const band = (lists, n) => {
        for (const tol of [0, 1]) {
          for (const list of lists) {
            const ok = (list || []).filter(it => it && Math.abs(cefrIdx(cefrWord(it[0])) - myLvI) <= tol);
            if (ok.length >= n) return ok;
          }
        }
        return lists[lists.length - 1] || [];
      };
      const phPick = (tid, n) => {
        const mine = cefrIdx(cefrLv());
        const pool = [];
        (themes() || []).forEach(t => (t.p || []).forEach(x => { if (x && x[0]) pool.push({ x: x, th: t.id }); }));
        for (const tol of [0, 1, 2]) {
          const ok = pool.filter(q => Math.abs(cefrIdx(cefrWord(q.x[0])) - mine) <= tol && !usedW.has(String(q.x[0]).toLowerCase()));
          if (ok.length >= n) {
            const tf = ok.filter(q => q.th === tid);
            const list = tf.length >= n ? tf : ok;
            return pickN(list.map(q => q.x), dayN * 7, n, usedW).map(x => x[0]);
          }
        }
        const fb = ((tid && themeById(tid) ? themeById(tid).p : null) || D.p || []);
        return pickN(band([fb, D.p], n), dayN * 7, n, usedW).map(x => x[0]);
      };
      if (th) {
        day.theme = th.id;
        pw = pickN(band([th.w, D.w], 3), dayN * 5, 3, usedW).map(x => x[0]);
        pp = phPick(th.id, 2);
        ps = await pickSents(th.t || [], dayN, usedS, 5);
      } else {
        if (!(D.w || []).length || !(D.p || []).length) throw new Error('EMPTY');
        day.theme = '';
        pw = pickN(band([D.w], 3), dayN * 5, 3, usedW).map(x => x[0]);
        pp = phPick('', 2);
        ps = await pickSents(null, dayN, usedS, 5);
      }
      day.pack = { th: day.theme || '', w: pw, p: pp, s: ps, v: 2 };
      save();
    }
    const packTh = themeById(day.pack.th);
    const D = window.DAILY || {};
    const srcW = packTh ? (packTh.w || []) : (D.w || []);
    const findP = k => {
      let hit = null;
      if (packTh) hit = (packTh.p || []).find(x => x[0] === k);
      if (!hit) (themes() || []).forEach(t => (t.p || []).forEach(x => { if (!hit && x && x[0] === k) hit = x; }));
      if (!hit) hit = (D.p || []).find(x => x[0] === k);
      return hit;
    };
    const bw = S.words.filter(w => !isPhr(w)).length, bp = S.words.filter(isPhr).length, bs = S.sents.length;
    const pids = day.pack.ids || (day.pack.ids = { w: [], s: [] });
    (day.pack.w || []).forEach(k => { const it = srcW.find(x => x[0] === k); if (it) { const w = addWord(dWord(it, 'word')); if (w && w.added === dk && pids.w.indexOf(w.id) < 0) pids.w.push(w.id); } });
    (day.pack.p || []).forEach(k => { const it = findP(k); if (it) { const w = addWord(dWord(it, 'phrasal')); if (w && w.added === dk && pids.w.indexOf(w.id) < 0) pids.w.push(w.id); } });
    for (const ref of (day.pack.s || [])) {
      if (!window.BANKD[ref[0]]) await bLoad([ref[0]]);
      const row = (window.BANKD[ref[0]] || [])[ref[1]];
      if (row) { const sv = addSent(row[0], row[1]); if (sv && sv.added === dk && pids.s.indexOf(sv.id) < 0) pids.s.push(sv.id); }
    }
    save();
    const aw = S.words.filter(w => !isPhr(w)).length - bw, ap = S.words.filter(isPhr).length - bp, as2 = S.sents.length - bs;
    ui.fresh = { w: aw, p: ap, s: as2 };
    const tn = packTh ? packTh.n : '';
    ui.msg = (aw + ap + as2) ? ('اتحفظوا في المكتبة' + (tn ? ' · موضوع: ' + tn : '') + '. دوس على أي عنصر تشوف الشرح.') : 'عناصر النهاردة جاهزة عندك فوق. بكرة هيجي غيرها.';
  } catch (e) { ui.msg = aiErr(e); }
  ui.busy = ''; render();
}

async function enrichOne(w) {
  const r = await gemini(`Explain this English item for me: "${w.w}". If it is a full sentence, put it in w unchanged and explain the key phrase. Reply with JSON ${WORD_SHAPE}`, SYS);
  if (!r || !r.ar) throw new Error('EMPTY');
  Object.assign(w, { kind: r.kind, pos: r.pos, ar: r.ar, ex: r.ex || [], work: r.work, reg: r.reg, colloc: r.colloc || [], ask: r.ask, enriched: true });
}
async function enrichAll(msgEl) {
  if (ui.enriching) return;
  const missing = S.words.filter(w => !w.ar);
  if (!missing.length) { render(); return; }
  ui.enriching = 1;
  const todo = missing.slice(0, 20), total = missing.length;
  for (let i = 0; i < todo.length; i++) {
    if (msgEl) msgEl.textContent = 'بشرح ' + (i + 1) + ' من ' + todo.length + (total > todo.length ? ' · فاضل ' + (total - i - 1) + ' بعدهم' : '') + '...';
    try { await enrichOne(todo[i]); save(); }
    catch (e) {
      ui.enriching = 0; render();
      const el = document.getElementById('enMsg');
      const got = todo.slice(0, i).filter(w => w.ar).length;
      if (el) el.textContent = aiErr(e) + (got ? ' اتشرح ' + got + ' لحد دلوقتي، والباقي هيكمل لما تدوس «اشرحهم» تاني.' : '');
      return;
    }
    if (i < todo.length - 1) await new Promise(r => setTimeout(r, 1400));
  }
  ui.enriching = 0; render();
  const left = S.words.filter(w => !w.ar).length;
  const el = document.getElementById('enMsg');
  if (el) el.textContent = left ? 'شرحت ' + todo.length + '، وفاضل ' + left + '. دوس «اشرحهم» تاني وهيكمل من هنا.' : '';
}
async function makeStory() {
  const src = ui.src || 'today'; let ws = src === 'today' ? todayWords() : src === 'recent' ? S.words.slice(-15) : S.words.slice().sort(() => Math.random() - .5).slice(0, 20);
  ui.msgFor = 'story';
  if (!ws.length) { ui.msg = 'مفيش كلمات في الاختيار ده. ضيف كلمات الأول.'; render(); return; }
  ui.busy = 'story'; ui.msg = ''; render();
  try {
    const r = await gemini(`Write a full, long, natural American English story (about 9 segments, each segment 3 to 4 short sentences, so about 30 sentences total; simple B1 level; a coherent plot with a beginning, a problem and an ending). The story must be about ordinary everyday life (for example family, friends, neighbors, shopping, cooking, travel, a trip, health, school, hobbies, weekend plans). Do NOT set it in a call center, customer service, or any workplace. Pick one everyday topic at random (variety seed: ' + Math.floor(Math.random() * 1000) + ') that uses ALL of these words or phrases naturally: ${ws.map(w => w.w).join(', ')}. Each segment must be easy to read aloud in about 15 seconds.\nReply with JSON {"title":"short title","segs":[{"s":[{"t":"sentence","ar":"Egyptian Arabic meaning"}]}]}`, SYS);
    const segs = (r.segs || []).filter(g => g && g.s && g.s.length); if (!segs.length) throw new Error('EMPTY');
    ui.story = { title: r.title, segs, used: ws.map(w => w.w) }; dayRec().did.story = 1; save();
  } catch (e) { ui.msg = aiErr(e); }
  ui.busy = ''; render();
}

// ---------- events ----------
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-act],[data-src],#gTest,#gDel,#aTest,#aDel,#impBtn,#bk'); if (!t) return;
  if (t.dataset.tab) { S.tab = t.dataset.tab; save(); ui.msg = ''; render(); window.scrollTo(0, 0); return; }
  if (t.dataset.src) { ui.src = t.dataset.src; render(); return; }
  if (t.id === 'gDel') { localStorage.removeItem(GK); render(); return; }
  if (t.id === 'aDel') { localStorage.removeItem(AK); localStorage.removeItem(AR); render(); return; }
  if (t.id === 'gTest') { $('#gMsg').textContent = '...'; try { const r = await gemini('Reply with JSON {"ok":true}'); $('#gMsg').textContent = r && r.ok ? '✓ المفتاح شغال.' : 'اتقبل لكن الرد غريب.'; } catch (x) { $('#gMsg').textContent = aiErr(x); } try { await geminiTTS('Hello'); $('#gMsg').textContent += ' ✓ الصوت شغال.'; } catch (x) { $('#gMsg').textContent += ' الصوت: ' + aiErr(x); } return; }
  if (t.id === 'aTest') {
    $('#aMsg').textContent = 'بجرب...';
    try { const r = await fetch('https://' + aregion().trim() + '.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': akey().trim(), 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000' }, body: pcmToWav(new Int16Array(8000).buffer, 16000) }); $('#aMsg').textContent = r.status === 401 || r.status === 403 || r.status === 404 ? 'المفتاح أو المنطقة غلط (' + r.status + ').' : r.ok || r.status === 200 ? '✓ المفتاح شغال.' : 'رد غريب: ' + r.status; } catch (x) { $('#aMsg').textContent = 'مفيش اتصال بـAzure. اتأكد من المنطقة.'; }
    return;
  }
  if (t.id === 'impBtn') {
    const lines = $('#imp').value.split('\n').map(x => x.trim()).filter(Boolean); let n = 0;
    lines.forEach(l => { if (l.split(/\s+/).length > 3) addSent(l, ''); else if (addWord({ w: l, enriched: false })) n++; }); save();
    $('#impMsg').textContent = 'اتضافوا ' + lines.length + ' سطر. روح المكتبة واشرح الكلمات.'; $('#imp').value = ''; return;
  }
  if (t.id === 'bk') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'english-backup-' + today() + '.json'; a.click(); return; }
  const act = t.dataset.act;
  if (act === 'gen') return genDaily();
  if (act === 'th') return genDaily(t.dataset.id || '');
  if (act === 'cvopen') { cOpen(t.dataset.id); return; }
  if (act === 'cvback') { ui.cv = null; render(); window.scrollTo(0, 0); return; }
  if (act === 'cvdone') { S.conv = S.conv || {}; if (S.conv[t.dataset.id]) delete S.conv[t.dataset.id]; else S.conv[t.dataset.id] = today(); save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'pstep') { pOpen(+t.dataset.id); return; }
  if (act === 'pnext') { pOpen(Math.min(PLAN.length - 1, (S.plan && S.plan.cur || 0) + 1)); return; }
  if (act === 'pback') { S.tab = 'plan'; ui.set = null; ui.sname = ''; save(); render(); window.scrollTo(0, 0); return; }
  if (act === 'pall') { ui.set = null; ui.sname = ''; ui.bt = 'all'; bShow(); window.scrollTo(0, 0); return; }
  if (act === 'bt') { ui.set = null; ui.sname = ''; ui.bt = t.dataset.id; bShow(); window.scrollTo(0, 0); return; }
  if (act === 'cvl') { ui.cvl = t.dataset.id; render(); window.scrollTo(0, 0); return; }
  if (act === 'clexp') { const b = new Blob([JSON.stringify({ app: 'english-clips', v: 1, date: today(), clips: clMine() }, null, 1)], { type: 'application/json' }); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'my-clips-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); const m = document.getElementById('climpmsg'); if (m) m.textContent = 'اتنزل ملف فيه ' + clMine().length + ' مقطع. خزّنه في مكان آمن.'; return; }
  if (act === 'climp') { const f = document.getElementById('clfile'); if (f) f.click(); return; }
  if (act === 'clopen') { ui.cl = t.dataset.id; S.clipA = 0; S.clipB = 0; S.clipEn = ''; S.clipAr = ''; S.clipTip = ''; render(); window.scrollTo(0, 0); return; }
  if (act === 'clback') { ui.cl = null; render(); window.scrollTo(0, 0); return; }
  if (act === 'clmark') { const k = t.dataset.k, v = Math.round(ytNow() * 10) / 10; if (k === 'a') S.clipA = v; else S.clipB = v; save(); const el = document.getElementById(k === 'a' ? 'clA' : 'clB'); if (el) el.textContent = tsec(v); const m = document.getElementById('clmsg'); if (m) m.textContent = (S.clipB > S.clipA) ? 'تمام، المدة ' + Math.round(S.clipB - S.clipA) + ' ثانية. اكتب الجملة واحفظ.' : 'حدد البداية والنهاية.'; return; }
  if (act === 'clsave') { const c = clFind(t.dataset.id), en = (document.getElementById('clen') || {}).value || '', ar = (document.getElementById('clar') || {}).value || '', tp = (document.getElementById('cltip') || {}).value || '', m = document.getElementById('clmsg'); if (!en.trim()) { if (m) m.textContent = 'اكتب الجملة الأول.'; return; } if (!(S.clipB > S.clipA)) { if (m) m.textContent = 'حدد البداية والنهاية الأول (من هنا / لحد هنا).'; return; } c.segs = c.segs || []; c.segs.push({ id: 's' + Date.now(), a: S.clipA, b: S.clipB, en: en.trim(), ar: ar.trim(), tip: tp.trim() }); S.clipA = 0; S.clipB = 0; S.clipEn = ''; S.clipAr = ''; S.clipTip = ''; save(); render(); return; }
  if (act === 'clrate') { S.clRate = +t.dataset.v; save(); if (ytP && ytP.setPlaybackRate) { try { ytP.setPlaybackRate(S.clRate); } catch (e) {} } const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'clloop') { S.clLoop = !S.clLoop; save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'clauto') { S.clAuto = (S.clAuto === false); save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'clnext') { const c = clFind(ui.cl), segs = (c && c.segs) || [], i = segs.map(x => x.id).indexOf(t.dataset.id); if (i >= 0 && i + 1 < segs.length) { const nx = segs[i + 1]; ytPlay(nx.a, nx.b, nx.id); const el = document.getElementById('seg-' + nx.id); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600); } } return; }
  if (act === 'clplay') { const c = clFind(ui.cl), sg = (c && c.segs || []).filter(x => x.id === t.dataset.id)[0]; if (!sg) return; if (!ytPlay(sg.a, sg.b, sg.id)) { const say = t.closest('.card').querySelector('.clsay'); if (say) say.textContent = 'المشغل لسه بحمّل. استنى ثانية وجرب.'; } return; }
  if (act === 'clnudge') { const c = clFind(ui.cl), sg = (c && c.segs || []).filter(x => x.id === t.dataset.id)[0]; if (!sg) return; const k = t.dataset.k; sg[k] = Math.max(0, Math.round((sg[k] + (+t.dataset.v)) * 10) / 10); if (sg.b <= sg.a) sg.b = sg.a + 1; save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'cldel') { const c = clFind(ui.cl); if (!c) return; c.segs = (c.segs || []).filter(x => x.id !== t.dataset.id); save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'cldone') { S.clipDone = S.clipDone || {}; if (S.clipDone[t.dataset.id]) delete S.clipDone[t.dataset.id]; else S.clipDone[t.dataset.id] = today(); save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'cltx') {
    const c = clFind(ui.cl); if (!c || !c.vid) return;
    ui.txbusy = 1; ui.tx = null;
    const bx = document.getElementById('cltxbox'); if (bx) bx.innerHTML = txInner(c);
    const res = await gemYT('https://www.youtube.com/watch?v=' + c.vid).then(r => Object.assign({ vid: c.vid }, r)).catch(e => ({ vid: c.vid, err: txErr(e), raw: String((e && e.message) || e) }));
    ui.txbusy = 0; ui.tx = res;
    const bx2 = document.getElementById('cltxbox'); if (bx2) bx2.innerHTML = txInner(c);
    return;
  }
  if (act === 'cltxfix') {
    const c = clFind(ui.cl); if (!c || !c.vid) return;
    const msg = document.getElementById('clfixmsg');
    t.disabled = true; if (msg) msg.textContent = 'بحوّل الفيديو... ممكن ياخد من ٢٠ لـ ٦٠ ثانية. سيب الشاشة مفتوحة.';
    let res;
    try { res = await gemYT('https://www.youtube.com/watch?v=' + c.vid); }
    catch (e) { t.disabled = false; if (msg) msg.textContent = txErr(e); return; }
    const mine = clMine(); let tgt = mine.filter(x => x.id === c.id)[0];
    if (!tgt) { tgt = { id: 'u' + Date.now(), t: c.t || 'مقطع من يوتيوب', vid: c.vid, segs: [] }; mine.push(tgt); }
    tgt.segs = res.segs.slice(); save(); ui.tx = null; ui.cl = tgt.id; render(); window.scrollTo(0, 0); return;
  }
  if (act === 'cltxplay') { const tx = ui.tx; if (!tx || !tx.segs) return; const s = tx.segs[+t.dataset.id]; if (!s) return; if (!ytPlay(s.a, s.b, '')) { const bx = document.getElementById('cltxbox'); if (bx) bx.insertAdjacentHTML('beforeend', '<div class="mut">المشغل لسه بحمّل. استنى ثانية وجرب.</div>'); } return; }
  if (act === 'cltxsave') {
    const c = clFind(ui.cl), tx = ui.tx; if (!c || !tx || !tx.segs || !tx.segs.length) return;
    if ((c.segs || []).length && !confirm('المقطع فيه ' + c.segs.length + ' جملة. أستبدلهم بالـ' + tx.segs.length + ' الجداد؟')) return;
    const mine = clMine(); let tgt = mine.filter(x => x.id === c.id)[0];
    if (!tgt) { tgt = { id: 'u' + Date.now(), t: c.t || 'مقطع من يوتيوب', vid: c.vid, segs: [] }; mine.push(tgt); }
    tgt.segs = tx.segs.slice(); save(); ui.tx = null; ui.cl = tgt.id; render(); window.scrollTo(0, 0); return;
  }
  if (act === 'clrec') { const c = clFind(ui.cl), sg = (c && c.segs || []).filter(x => x.id === t.dataset.id)[0]; if (!sg) return; const box = t.closest('.clbox'), say = box.querySelector('.clsay'), res = box.querySelector('.clres'); if (!clMicSupported()) { say.textContent = 'المتصفح ده مش بيدعم التعرف على الكلام. استخدم «قيّم بالذكاء الاصطناعي» أو جرب كروم.'; return; } t.disabled = true; t.textContent = '🎙 بتكلم...'; say.textContent = 'اتكلم دلوقتي بصوت واضح.'; try { const txt = await clListen(); res.innerHTML = clResultHTML(sg.en, txt); say.textContent = ''; } catch (err) { say.textContent = clErr(err); } t.disabled = false; t.textContent = '🎙 سجل وقيّم'; return; }
  if (act === 'clgem') { const c = clFind(ui.cl), sg = (c && c.segs || []).filter(x => x.id === t.dataset.id)[0]; if (!sg) return; const box = t.closest('.clbox'), say = box.querySelector('.clsay'), res = box.querySelector('.clres'); if (!rec) { try { await startRec(); } catch (err) { say.textContent = aiErr(err); return; } t.textContent = '⏹ وقف'; say.textContent = 'بسجل... اقرا الجملة وبعدين دوس وقف.'; return; } t.disabled = true; t.textContent = '...'; say.textContent = 'بحلل نطقك...'; try { const blob = await stopRec(); const nb = await assess(blob, sg.en); res.innerHTML = nb.gem ? renderGem(nb.gem) : renderAssess(nb); say.textContent = ''; } catch (err) { say.textContent = aiErr(err); } t.disabled = false; t.textContent = 'قيّم بالذكاء الاصطناعي'; return; }
  if (act === 'bl') { ui.bl = t.dataset.id; bShow(); window.scrollTo(0, 0); return; }
  if (act === 'brg') {
    ui.brg = t.dataset.id;
    const ids = bCurIds();
    const has = ui.brg === 'all' || ids.some(i => (window.BANKD[i] || []).some(x => (x[3] || 0) === +ui.brg));
    if (!has) {
      const g = ui.brg === '2' ? 3 : (ui.brg === '1' ? 4 : null);
      const first = g ? bIdx().filter(t => t.g === g)[0] : null;
      ui.set = null; ui.sname = ''; ui.bt = first ? first.id : 'all';
    }
    bShow(); window.scrollTo(0, 0); return;
  }
  if (act === 'wgenex') {
    const w = (S.words || []).find(x => x.id === t.dataset.id); if (!w) return;
    t.disabled = true; t.textContent = 'بجيب أمثلة...';
    wGenEx(w).then(() => render()).catch(e => { t.disabled = false; t.textContent = aiErr(e); });
    return;
  }
  if (act === 'bn') { ui.bn = !ui.bn; bShow(); return; }
  if (act === 'smark') { const sid = t.dataset.id; S.bank = S.bank || {}; if (S.bank[sid]) delete S.bank[sid]; else S.bank[sid] = today(); save(); const y2 = window.scrollY; render(); window.scrollTo(0, y2); return; }
  if (act === 'rdopen') { ui.rd = t.dataset.id; render(); window.scrollTo(0, 0); return; }
  if (act === 'rdback') { ui.rd = null; render(); window.scrollTo(0, 0); return; }
  if (act === 'rdrand') { const L2 = readNear().filter(r => !readState().done[r.id]); const pick = (L2.length ? L2 : readNear())[Math.floor(Math.random() * (L2.length || readNear().length))]; if (pick) { ui.rd = pick.id; render(); window.scrollTo(0, 0); } return; }
  if (act === 'rdans') { const parts = String(t.dataset.v || '').split(':'); const qi = +parts[0], ci = +parts[1]; const st2 = readState(); st2.ans[ui.rd] = st2.ans[ui.rd] || {}; if (st2.ans[ui.rd][qi] == null) st2.ans[ui.rd][qi] = ci; save(); render(); return; }
  if (act === 'rddone') { const st2 = readState(); const rid = t.dataset.id; if (st2.done[rid]) delete st2.done[rid]; else st2.done[rid] = today(); save(); render(); return; }
  if (act === 'cexam') { const lv = t.dataset.v || cefrLv(); ui.exam = { lv: lv, i: 0, ans: [], qs: null, loading: 1, prog: 0 }; S.tab = 'exam'; render(); window.scrollTo(0, 0); exitEnsure(lv).then(() => { if (ui.exam && ui.exam.lv === lv) { ui.exam.qs = exitBuild(lv); ui.exam.loading = 0; render(); } }); return; }
  if (act === 'cxans') { const E = ui.exam; if (!E || E.loading) return; E.ans[E.i] = parseInt(t.dataset.v, 10); E.i++; render(); window.scrollTo(0, 0); return; }
  if (act === 'exsay') { exSay(t.dataset.v || ''); return; }
  if (act === 'cxquit') { ui.exam = null; S.tab = 'cefr'; render(); window.scrollTo(0, 0); return; }
  if (act === 'bdone') { S.bank = S.bank || {}; if (S.bank[t.dataset.id]) delete S.bank[t.dataset.id]; else { S.bank[t.dataset.id] = today(); rvAdd('b:' + t.dataset.id, addDays(1), 0); } save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'bsave') { const x = bItems(t.dataset.id.replace(/-\d+$/, '')).find(z => z.id === t.dataset.id); if (x && !S.sents.some(s => s.t === x.en)) { S.sents.push({ id: uid(), t: x.en, ar: x.ar, added: today() }); save(); } t.textContent = '✓ في المكتبة'; return; }
  if (act === 'lt') { ui.lt = t.dataset.id; render(); window.scrollTo(0, 0); return; }
  if (act === 'tolib') { S.tab = 'lib'; ui.lt = t.dataset.id === 'sents' ? 'sents' : 'all'; save(); render(); window.scrollTo(0, 0); return; }
  if (act === 'dels') { e.stopPropagation(); if (t.dataset.sure) { S.sents = S.sents.filter(x => x.id !== t.dataset.id); save(); render(); } else { t.dataset.sure = 1; t.textContent = 'أكيد؟ دوس تاني'; } return; }
  if (act === 'peek') { S.peek = t.checked; save(); render(); return; }
  if (act === 'story') return makeStory();
  if (act === 'say') { const b = t.closest('.recbox,.rv'); let el = b && b.querySelector('.say'); if (el && !el.id) el.id = 'sy' + uid(); return speak(t.dataset.t, el && el.id); }
  if (act === 'rec') return onRec(t);
  if (act === 'open') { if (e.target.closest('.recbox,button,input')) return; ui.open = ui.open === t.dataset.id ? null : t.dataset.id; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (act === 'delw') { e.stopPropagation(); if (t.dataset.sure) { S.words = S.words.filter(w => w.id !== t.dataset.id); save(); render(); } else { t.dataset.sure = 1; t.textContent = 'أكيد؟ دوس تاني'; } return; }
  if (act === 'enrich') return enrichAll($('#enMsg'));
  if (act === 'show') { ui.review = t.dataset.id; render(); return; }
  if (act === 'rate') { const w = S.words.find(x => x.id === t.dataset.id); if (t.dataset.v === '1') w.box = Math.min(5, (w.box || 0) + 1); else w.box = 0; w.due = addDays(SRS[w.box] || 1); if (w.box === 0) w.due = addDays(0); ui.review = null; save(); if (w.box === 0) { const d = due().filter(x => x.id !== w.id); } render(); return; }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'gForm') { const k = f.k.value.trim(); if (!k) return; localStorage.setItem(GK, k); render(); }
  if (f.id === 'aForm') { const r = f.r.value.trim().toLowerCase(), k = f.k.value.trim(); if (r) localStorage.setItem(AR, r); if (k) localStorage.setItem(AK, k); render(); }
  if (f.id === 'clForm') { const u = vidOf(f.u.value), nm = (f.t.value || '').trim(); if (!u) { alert('اللينك مش واضح. الصق لينك فيديو يوتيوب كامل.'); return; } const id = 'u' + Date.now(); clMine().push({ id: id, t: nm || 'مقطع من يوتيوب', vid: u, segs: [] }); S.clipA = 0; S.clipB = 0; save(); ui.cl = id; render(); window.scrollTo(0, 0); return; }
  if (f.id === 'addForm') {
    const v = f.w.value.trim(); if (!v) return; const m = $('#addMsg'); m.textContent = 'بشرح...';
    if (v.split(/\s+/).length > 3) { addSent(v, ''); save(); f.w.value = ''; render(); return; }
    const w = addWord({ w: v, enriched: false });
    try { await enrichOne(w); save(); ui.open = w.id; } catch (x) { save(); m.textContent = 'اتضافت من غير شرح: ' + aiErr(x); return; }
    render();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'bsel') { ui.set = null; ui.sname = ''; ui.bt = e.target.value; bShow(); } });
document.addEventListener('input', e => { if (e.target.id === 'clen') { S.clipEn = e.target.value; return; } if (e.target.id === 'clar') { S.clipAr = e.target.value; return; } if (e.target.id === 'cltip') { S.clipTip = e.target.value; return; } if (e.target.id === 'q') { ui.filter = e.target.value; const p = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(p, p); } });
document.addEventListener('change', e => {
  if (e.target.id === 'clfile') { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); const arr = Array.isArray(o) ? o : (o.clips || []); if (!Array.isArray(arr)) throw 0; const have = new Set(clMine().map(c => c.id)); let n = 0; arr.forEach(c => { if (!c || !c.id || !c.vid || have.has(c.id)) return; clMine().push({ id: c.id, t: c.t || 'مقطع', vid: c.vid, segs: (c.segs || []).filter(sg => sg && sg.en) }); have.add(c.id); n++; }); save(); render(); const m = document.getElementById('climpmsg'); if (m) m.textContent = 'اتضاف ' + n + ' مقطع.'; } catch (x) { alert('الملف مش نسخة مقاطع صحيحة.'); } }); return; }
  if (e.target.id === 'rs') { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (!Array.isArray(o.words)) throw 0; S = Object.assign(defaults(), o); save(); render(); } catch (x) { alert('الملف مش نسخة صحيحة.'); } }); }
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
// refresh the sentence index past a cached copy (GitHub Pages can hold sents/index.js)
(async () => {
  try {
    const r = await fetch('sents/index.js?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const t = await r.text(), i = t.indexOf('='), j = t.lastIndexOf(';');
    const A = JSON.parse(t.slice(i + 1, j));
    if (!Array.isArray(A) || !A.length) return;
    const sum = A.reduce((a, x) => a + (x.c || 0), 0);
    if (A.length === bIdx().length && sum === bTotal()) return;
    window.BANKIDX = A; render();
  } catch (e) { }
})();
render();

// ---------- tap any English word ----------
function wordAt(x, y) {
  let r = null;
  if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
  else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
  if (!r || r.startContainer.nodeType !== 3) return '';
  const t = r.startContainer.textContent, ch = /[A-Za-z'\u2019-]/;
  let a = r.startOffset, b = a; while (a > 0 && ch.test(t[a - 1])) a--; while (b < t.length && ch.test(t[b])) b++;
  return t.slice(a, b).replace(/^[-'\u2019]+|[-'\u2019]+$/g, '');
}
function closeWs() { const w = $('#ws'); if (w) w.remove(); if (rec) { try { rec.mr.stop(); rec.stream.getTracks().forEach(t => t.stop()); } catch (e) { } rec = null; } }
function openWs(word) {
  closeWs();
  const d = document.createElement('div'); d.id = 'ws'; d.className = 'ws';
  d.innerHTML = `<div class="wsh"><div class="big en" dir="ltr">${esc(word)}</div><button class="btn del small" id="wsx">✕</button></div>${recBlock('', word)}`;
  document.body.appendChild(d);
  speak(word, null);
}
document.addEventListener('click', e => {
  if (e.target.closest('#ws')) { if (e.target.closest('#wsx')) closeWs(); return; }
  if (e.target.closest('button,input,textarea,select,summary,a,nav,header')) return;
  const host = e.target.closest('.en,.ex,.big,.bubble'); if (!host) return;
  const w = wordAt(e.clientX, e.clientY); if (!w || w.length < 2 || !/[A-Za-z]/.test(w)) return;
  e.stopImmediatePropagation(); e.preventDefault(); openWs(w);
}, true);
dLoad().then(() => { try { dRefresh(); } catch (e) { } render(); });

// ---------- شاشات الخطة والمراجعة والقواعد: الأزرار ----------
function goTab(k) { S.tab = k; save(); render(); window.scrollTo(0, 0); }
function dayGo(k) {
  if (k === 'new') { ui.extra = true; render(); return genDaily(); }
  if (k === 'rev') return rvStart();
  if (k === 'read') { if (!window.READ) { goTab('read'); return; } const L2 = readNear().filter(r => !readState().done[r.id]); const pick = L2[0] || readNear()[0]; if (pick) { ui.rd = pick.id; } return goTab('read'); }
  if (k === 'lis') { const c = lisNext(); if (c && lisOpen(c.id)) return; return goTab('lis'); }
  if (k === 'bank') return pOpen((S.plan && S.plan.cur) || 0);
  if (k === 'gram') { const w = wkGet(), wg = (w.gr && !gDone(w.gr)) ? gFind(w.gr) : null; const g = wg || gIdx().find(x => !gDone(x.id)) || gIdx()[0]; if (g) ui.gid = g.id; return goTab('gram'); }
  if (k === 'conv') { const w = wkGet(), wc = w.cv ? cIdx().filter(x => x.id === w.cv && !cDone(x.id))[0] : null; const cur = (S.plan && S.plan.cur) || 0; const c = wc || cIdx().find(x => x.s === cur && !cDone(x.id)) || cIdx().find(x => !cDone(x.id)); if (c) return cOpen(c.id); return goTab('conv'); }
  if (k === 'story') { ui.src = 'today'; return makeStory(); }
  if (k === 'clip') return goTab('clips');
  if (k === 'wr') return goTab('wr');
  return goTab('day');
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  if (a === 'rvstart') { rvStart(); return; }
  if (a === 'rvearly') {
    const A = rvAll();
    ui.rvq = Object.keys(A).sort((x, y) => String(A[x].d).localeCompare(String(A[y].d))).slice(0, 20);
    ui.rvi = 0; ui.rvshow = false; ui.rvstat = { ok: 0, hard: 0, no: 0 };
    render(); window.scrollTo(0, 0); return;
  }
  if (a === 'rvshow') { ui.rvshow = true; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (a === 'rvg') {
    const v = +t.dataset.v, k = ui.rvq[ui.rvi];
    rvGrade(k, v);
    ui.rvstat = ui.rvstat || { ok: 0, hard: 0, no: 0 };
    ui.rvstat[v === 2 ? 'ok' : v === 1 ? 'hard' : 'no']++;
    ui.rvshow = false; ui.rvi++;
    render(); window.scrollTo(0, 0); return;
  }
  if (a === 'rvgo') { ui.rvq = null; render(); return; }
  if (a === 'cplace') { ui.place = { i: 0, ans: {} }; render(); return; }
  if (a === 'cplaceagain') { ui.place = { i: 0, ans: {} }; render(); return; }
  if (a === 'cquit') { ui.place = null; render(); return; }
  if (a === 'cans') { const P = ui.place; if (!P) return; P.ans[P.i] = +t.dataset.v; P.i++; render(); window.scrollTo(0, 0); return; }
  if (a === 'cset') { cefrSet(t.dataset.v); render(); return; }
  if (a === 'upd') { appUpdate(); return; }
  if (a === 'dextra') { ui.extra = !ui.extra; render(); return; }
  if (a === 'd3go') { d3start(id); return; }
  if (a === 'd3stop') { d3t.on = false; render(); return; }
  if (a === 'dgo') { dayGo(id); return; }
  if (a === 'dstart') { dayGo(dayNext()); return; }
  if (a === 'dtab') { goTab(id); return; }
  if (a === 'dtgt') { S.dayT = S.dayT || {}; S.dayT.bank = +id; save(); render(); return; }
  if (a === 'dtog') { S.dayT = S.dayT || {}; S.dayT[id] = S.dayT[id] === 0 ? 1 : 0; save(); render(); return; }
  if (a === 'lisopen') { lisOpen(id); return; }
  if (a === 'lisback') { lisStop(); ui.lisId = null; ui.lis = null; render(); window.scrollTo(0, 0); return; }
  if (a === 'lisplay') { lisPlay(t.dataset.v ? +t.dataset.v : 0); return; }
  if (a === 'lisstop') { lisStop(); render(); return; }
  if (a === 'lisrate') { S.lisRate = +t.dataset.v; save(); if (ui.lis && ui.lis.playing) { lisPlay(ui.lis.i); return; } render(); return; }
  if (a === 'lisvoice') { S.ttsVoice = t.dataset.v; save(); lisSample(); return; }
  if (a === 'listts') { lisSample(); return; }
  if (a === 'lisrev') { if (ui.lis) ui.lis.revealed = true; render(); return; }
  if (a === 'lisans') { const i = +t.dataset.i, v = +t.dataset.v; if (ui.lis && ui.lis.ans[i] == null) { ui.lis.ans[i] = v; render(); } return; }
  if (a === 'lisdone') { lisFinish(); return; }
  if (a === 'lisretry') { if (ui.lis) { ui.lis.ans = {}; ui.lis.finished = false; } render(); return; }
  if (a === 'wkopen') { ui.wkopen = !ui.wkopen; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (a === 'wkt') { const w = wkGet(); if (!w.th) return; ui.set = [w.th]; ui.sname = 'موضوع الأسبوع: ' + ((bFind(w.th) || {}).n || ''); ui.bt = w.th; ui.bl = 'all'; ui.bn = false; S.tab = 'bank'; save(); bShow(); window.scrollTo(0, 0); return; }
  if (a === 'wkg') { const w = wkGet(); if (w.gr) { ui.gid = w.gr; goTab('gram'); } return; }
  if (a === 'wkc') { const w = wkGet(); if (w.cv) cOpen(w.cv); return; }
  if (a === 'wkgoal') { const w = wkGet(), p = String(id || '').split(':'); if (p.length === 2) { w.goal = w.goal || {}; w.goal[p[0]] = +p[1]; save(); render(); } return; }
  if (a === 'gopen') { ui.gid = id; render(); window.scrollTo(0, 0); return; }
  if (a === 'gback') { ui.gid = null; render(); window.scrollTo(0, 0); return; }
  if (a === 'gdone') {
    S.gram = S.gram || {};
    if (S.gram[id]) delete S.gram[id];
    else { S.gram[id] = today(); rvAdd('g:' + id, addDays(14), 1); }
    save(); render(); return;
  }
  if (a === 'gpractice') { const g = gFind(id); if (!g) return; ui.set = (g.t || []).slice(); ui.sname = 'تمرين: ' + g.n; ui.bt = 'all'; ui.bl = 'all'; ui.bn = false; S.tab = 'bank'; save(); bShow(); window.scrollTo(0, 0); return; }
  if (a === 'gmore') { gMore(id); return; }
  if (a === 'gnext') { const g = gIdx().find(x => !gDone(x.id)) || gIdx()[0]; if (g) { ui.gid = g.id; goTab('gram'); } return; }
});

// ---------- نصوص القراية (مدمجة) ----------
window.READ = [
{ id: 'r_water', lv: 'A2', t: 'The day the water stopped', min: 3,
  text: "Last Tuesday the water stopped at nine in the morning. I was in the bathroom with soap on my face, so I was the first to know.\n\nAt first I thought it was only our building. My neighbour said his taps were dry too. We stood in the street and looked at each other like people waiting for a bus that never comes.\n\nThe shop on the corner sold all its big bottles in twenty minutes. I bought two small ones and felt stupid carrying them home.\n\nAround four in the afternoon a man from the water company came. He said a pipe under the main road was broken and they were fixing it. He said it would be back by night. It came back at eleven, when everyone was asleep.\n\nThe next morning my neighbour knocked on my door with a big bottle of water. He said, keep it for the next time. I laughed, but I put it in the kitchen and I still have it.",
  ar: 'يوم ما المية قطعت: الراجل بيحكي من الصبح لحد ما رجعت بالليل، والجار جابله أزازة مية احتياطي.',
  gl: [['taps', 'الحنفيات'], ['pipe', 'ماسورة'], ['dry', 'ناشف (مفيش مية)'], ['felt stupid', 'حسيت إني غبي'], ['for the next time', 'للمرة الجاية']],
  q: [
    { q: 'Why did he know about the water first?', o: ['He was in the bathroom', 'His neighbour told him', 'He worked for the water company', 'He was in the street'], a: 0 },
    { q: 'How long was the water off?', o: ['About two hours', 'From nine in the morning to eleven at night', 'All week', 'From morning to four in the afternoon'], a: 1 },
    { q: 'What was the reason?', o: ['The city had no water', 'A broken pipe under the main road', 'The building was too old', 'The shop used all the water'], a: 1 },
    { q: 'What did the neighbour give him?', o: ['Soap', 'A bottle of water', 'A bus ticket', 'Nothing'], a: 1 }
  ] },
{ id: 'r_wedding', lv: 'B1', t: 'My cousin\'s wedding', min: 4,
  text: "My cousin got married in October, and because I am the only one in the family with a car, I became the person who drives everybody everywhere.\n\nThe wedding was in a hall on the other side of the city. My mother asked me to leave at six. I left at six, but I had to go back twice: once for her shoes, and once for the gift that was still on the kitchen table.\n\nWe arrived late, which in my family is normal. Nobody said anything. The music was so loud that I could feel it in my chest. My aunt cried for ten minutes and then danced for two hours.\n\nWhat I remember most is not the wedding. It is the drive home at two in the morning, with four sleeping relatives in the car and the radio playing something old and quiet. My uncle woke up near our street and said, you drive like your father. He said it in a good way. I think.",
  ar: 'فرح ابن عمه: هو اللي سايق الكل، اتأخروا، واللي فاكره أكتر هو رجوع البيت بالفجر مش الفرح نفسه.',
  gl: [['hall', 'قاعة'], ['gift', 'هدية'], ['in my family is normal', 'عادي عندنا في العيلة'], ['like your father', 'زي أبوك'], ['in a good way', 'بمعنى كويس']],
  q: [
    { q: 'Why was he the driver?', o: ['He likes driving', 'He was the only one with a car', 'He lives near the hall', 'The family asked a friend'], a: 1 },
    { q: 'Why were they late?', o: ['The car broke down', 'He left late on purpose', 'He went back home twice', 'The hall was far and the road was closed'], a: 2 },
    { q: 'What does he remember most?', o: ['The music', 'His aunt dancing', 'The drive home at night', 'The gift'], a: 2 },
    { q: 'What did his uncle mean by "you drive like your father"?', o: ['He drives badly', 'He drives well, like his father', 'His father taught him', 'He drives too fast'], a: 1 }
  ] },
{ id: 'r_flat', lv: 'B1', t: 'The ceiling that leaked', min: 4,
  text: "For two weeks there was a brown mark on my ceiling that got bigger every day. I told the landlord. He said it was nothing, and that the building was old and I should not worry.\n\nI worried. I put a bucket under it and emptied the bucket every morning before work. Then one night the mark turned into a drop, and the drop turned into a small river that ran down the wall and stopped exactly on my bed.\n\nI called the landlord again, this time at midnight. He came the next morning with a plumber who did not say a word for an hour. They opened the ceiling, found a pipe that had been leaking slowly for years, and fixed it in the afternoon.\n\nWhen they finished, the plumber looked at me and said the only sentence I remember from that week: water always finds the cheapest way down. I paid for a new paint job myself. The landlord paid for the pipe. I think that was fair, but I still count the days when I hear a drop at night.",
  ar: 'بقعة على السقف بقت مية بتنزل على السرير، والساكن اتصل بصاحب الشقة لحد ما صلّحوا الماسورة.',
  gl: [['ceiling', 'سقف'], ['landlord', 'صاحب الشقة'], ['bucket', 'سطل'], ['plumber', 'سباك'], ['fair', 'عدل']],
  q: [
    { q: 'What was the landlord\'s first answer?', o: ['He came immediately', 'He said it was nothing', 'He sent a plumber', 'He refused to answer'], a: 1 },
    { q: 'What happened one night?', o: ['The ceiling fell down', 'Water reached his bed', 'The landlord came', 'He moved out'], a: 1 },
    { q: 'What was the real problem?', o: ['A broken window', 'A pipe leaking slowly for years', 'The neighbours above', 'Old paint'], a: 1 },
    { q: 'Who paid for what?', o: ['The landlord paid for everything', 'He paid for the paint and the landlord for the pipe', 'Nobody paid', 'The plumber paid'], a: 1 }
  ] },
{ id: 'r_neighbour', lv: 'B2', t: 'The neighbour who never sleeps', min: 5,
  text: "The man who lives above me moves furniture at two in the morning. Not every night, and never for long, but often enough that I have started to think of him as part of the building\'s weather.\n\nFor months I imagined the conversation I would have with him. In my head it was calm and slightly funny: I would explain, he would apologise, we would laugh about it and become the kind of neighbours who say good morning.\n\nWhat actually happened is that I met him in the lift one morning while I was carrying three bags of shopping. He held the door, asked if I needed help, and then said, in a voice that was almost shy, that he was sorry about the noise. He works nights, he explained. He comes home at one, cooks, and moves the sofa so his mother can sit near the window when she wakes up. She cannot walk well, and the window is the only thing she likes about the flat.\n\nI had spent months preparing a speech. I said, it\'s fine, honestly. And it is fine. Now when I hear the sound at two in the morning, I think about an old woman watching the street, and I go back to sleep.",
  ar: 'جار فوقه بيحرك عفش بالليل: الراوي كان مجهز كلام كتير، ولما عرف السبب (أمه العيانة عايزة تقعد جنب الشباك) الموضوع بقى عادي.',
  gl: [['moves furniture', 'بيحرك عفش'], ['part of the weather', 'زي حاجة طبيعية بتحصل كل شوية'], ['in the lift', 'في الأسانسير'], ['shy', 'خجول'], ['preparing a speech', 'مجهز كلام']],
  q: [
    { q: 'What does the neighbour do at night?', o: ['He plays music', 'He moves furniture', 'He cooks loudly', 'He argues with his mother'], a: 1 },
    { q: 'What had the writer planned?', o: ['To move out', 'To complain to the building manager', 'A calm conversation with the neighbour', 'To call the police'], a: 2 },
    { q: 'Why does the neighbour move the sofa?', o: ['He likes the arrangement', 'So his mother can sit near the window', 'To clean the floor', 'Because the room is small'], a: 1 },
    { q: 'How does the writer feel at the end?', o: ['Still angry', 'He understands and sleeps again', 'He complains to the landlord', 'He moves to another flat'], a: 1 }
  ] },
{ id: 'r_delivery', lv: 'B2', t: 'The month I stopped ordering food', min: 5,
  text: "I did not decide to stop. I just looked at my phone one evening, counted the delivery orders from the last thirty days, and felt something close to embarrassment.\n\nThe first week was easy, mostly because I was angry with myself. I cooked rice, eggs, and a tomato salad for six days and told everyone who would listen that I had discovered cooking. The second week was harder. Cooking after a long day is not difficult in the way that work is difficult; it is difficult in a quieter way. You have to decide, cut, wait, and clean, and nobody thanks you.\n\nWhat surprised me was not the money, although I saved more than I expected. It was the evenings. When food arrived in twenty minutes, the evening was something I had to fill. When I cooked, the evening was already full.\n\nI still order food. Twice a month, on Fridays, and I enjoy it more than I ever did when it was four times a week. The strange thing about stopping something for a while is that you find out whether you actually wanted it, or whether you just wanted the evening to be somebody else\'s problem.",
  ar: 'شهر بطل يطلب أكل: الفلوس كانت أقل حاجة اتغيرت، أكتر حاجة كانت الإحساس إن الليل بقى مليان.',
  gl: [['delivery orders', 'طلبات الدليفري'], ['embarrassment', 'إحراج'], ['quieter way', 'بطريقة أهدى'], ['fill the evening', 'يملأ الليل'], ['somebody else\'s problem', 'مشكلة حد تاني']],
  q: [
    { q: 'Why did he stop ordering food?', o: ['He lost his job', 'He counted his orders and felt embarrassed', 'His phone broke', 'A friend asked him to'], a: 1 },
    { q: 'How does he describe cooking after work?', o: ['Impossible', 'Hard in a quiet way: decide, cut, wait, clean', 'Easier than work', 'Fun every day'], a: 1 },
    { q: 'What surprised him most?', o: ['The money he saved', 'The weight he lost', 'How full his evenings felt', 'The taste of the food'], a: 2 },
    { q: 'What is he doing now?', o: ['Ordering four times a week', 'Never ordering again', 'Ordering twice a month and enjoying it', 'Cooking for friends'], a: 2 }
  ] },
{ id: 'r_train', lv: 'B2', t: 'The train that changed my mind', min: 5,
  text: "I used to think that people who talk to strangers on trains were, at best, lonely and, at worst, a problem.\n\nLast month I took the early train to see my family. The seat next to me was empty until the last minute, when a woman in her sixties sat down with a bag of oranges and asked me, without any introduction, whether I was going home or running away.\n\nI gave a short answer, the kind that closes a door politely. She did not notice the door. She told me about her son who lives in another country, about the oranges from her garden, and about the year she spent learning to drive at fifty-two because her husband had died and she refused to ask anyone for lifts.\n\nSomewhere in the middle of the journey I stopped waiting for the conversation to end and started listening. When she got off, she gave me two oranges and said, talk to people, it makes the trip shorter.\n\nI ate one orange and looked out of the window. I still do not talk to strangers on trains. But I no longer think they are a problem, and I have started to notice how many doors I close without knowing what is behind them.",
  ar: 'ست كبيرة قعدت جنبه في القطر وحكيتله حياتها، وغيّرت فكرته عن الكلام مع الغرب.',
  gl: [['at best', 'في أحسن الأحوال'], ['closes a door politely', 'يقفل الموضوع بأدب'], ['lifts', 'توصيل بالعربية'], ['got off', 'نزل من القطر'], ['behind them', 'وراها']],
  q: [
    { q: 'What did he use to think about people who talk to strangers?', o: ['They are kind', 'They are lonely or a problem', 'They are bored', 'They are tourists'], a: 1 },
    { q: 'What did the woman ask him first?', o: ['His name', 'If he was going home or running away', 'Where he works', 'If he wanted an orange'], a: 1 },
    { q: 'Why did she learn to drive at fifty-two?', o: ['She loves cars', 'Her husband had died and she did not want to ask for lifts', 'Her son asked her to', 'She moved to another city'], a: 1 },
    { q: 'What changed for him?', o: ['He now talks to everyone on trains', 'He stopped taking the train', 'He notices the doors he closes', 'He bought a car'], a: 2 }
  ] },
{ id: 'r_fiveam', lv: 'C1', t: 'What the city sounds like at five', min: 6,
  text: "There is a version of this city that exists only between four and six in the morning, and almost nobody who lives here has met it.\n\nAt four, it is the cats. Not the thin, nervous cats of the afternoon, but a heavier, more confident kind that walk in the middle of the road as if they own it, which, at that hour, they do. Then come the street cleaners, who work in pairs and talk the whole time, not because the work needs talking but because the street is too quiet otherwise.\n\nBy five the bakeries have opened, and the smell reaches the third floor, which is how I know it is time to stop pretending to sleep. The first buses arrive empty and leave with two or three people who sit apart from each other, all looking at their phones with the particular calm of people who are awake before the argument of the day begins.\n\nI started waking early by accident, and I have kept doing it on purpose. Not because I am disciplined, and not because I have discovered some secret about productivity. It is simpler than that: for about an hour, the city is not asking anything of me. By seven it will want everything, and it will get it. But at five, I am only a man in a window, and the street below is only a street.",
  ar: 'المدينة بين ٤ و٦ الصبح: القطط والكنّاسين والعيش، وساعة كاملة مفيش حد بيطلب منه حاجة.',
  gl: [['as if they own it', 'كأنها صاحبة المكان'], ['street cleaners', 'عمال نظافة'], ['bakeries', 'أفران'], ['disciplined', 'ملتزم'], ['asking anything of me', 'بيطلب مني حاجة']],
  q: [
    { q: 'What is the city like at four?', o: ['Empty and silent', 'Full of cats and street cleaners', 'Busy with buses', 'Full of bakeries'], a: 1 },
    { q: 'Why do the cleaners talk the whole time?', o: ['They are friends', 'The street is too quiet otherwise', 'Their job requires it', 'They are arguing'], a: 1 },
    { q: 'How did he start waking early?', o: ['By plan', 'By accident', 'A friend told him', 'For work'], a: 1 },
    { q: 'Why does he keep doing it?', o: ['To be productive', 'Because the city asks nothing of him for an hour', 'To exercise', 'Because he cannot sleep'], a: 1 }
  ] },
{ id: 'r_polite', lv: 'C1', t: 'The price of being polite', min: 6,
  text: "I said yes to a wedding, a dinner, and a favour for a colleague last month, and I could not tell you why I said yes to any of them. None of the three was important to me. All three cost me an evening.\n\nBeing polite is not the same as being kind, although we use the two words as if they were. Politeness is a way of avoiding a small, uncomfortable moment now. Kindness is often the opposite: it is telling someone the truth early, while it is still cheap to hear.\n\nWhat I have noticed is that the polite yes is expensive in a way that is hard to explain to other people. You cannot complain about it, because you agreed. You cannot be angry with anyone, because nobody forced you. The cost is invisible, and invisible costs are the ones that quietly build up until one day you are exhausted and cannot point to a single reason.\n\nI am not recommending rudeness. I am suggesting something less dramatic: a pause. Three seconds before the yes, just enough time to ask yourself whether you are being kind or whether you are only being smooth. In my experience, those three seconds have saved me more evenings than any calendar app.",
  ar: 'الفرق بين الذوق واللطف: «أيوه» الذوق بتكلفك من غير ما حد يشوف، والاقتراح إنك تستنى ٣ ثواني قبل ما توافق.',
  gl: [['a favour', 'خدمة/معروف'], ['avoiding', 'بيتجنب'], ['cheap to hear', 'لسه سهل يتقال'], ['build up', 'بيتراكم'], ['smooth', 'لطيف على السطح بس']],
  q: [
    { q: 'What did he agree to last month?', o: ['A wedding, a dinner and a favour', 'Two weddings', 'A trip and a dinner', 'Nothing'], a: 0 },
    { q: 'How does he distinguish politeness from kindness?', o: ['They are the same', 'Politeness avoids a small discomfort now; kindness tells the truth early', 'Kindness is harder to define', 'Politeness is for strangers'], a: 1 },
    { q: 'Why is the polite yes expensive?', o: ['It costs money', 'The cost is invisible and builds up', 'People notice it', 'It takes years'], a: 1 },
    { q: 'What does he recommend?', o: ['Saying no to everything', 'Being rude sometimes', 'A three-second pause before yes', 'Using a calendar app'], a: 2 }
  ] }
];

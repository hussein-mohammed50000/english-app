// ---------- CEFR: مستويات المحتوى، اختبار تحديد المستوى ----------
window.CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
window.CEFR_AR = { A1: 'مبتدئ', A2: 'أساسي', B1: 'متوسط', B2: 'متوسط عالي', C1: 'متقدم', C2: 'إتقان' };
window.CEFR_H = {
  A1: 'من ٨٠ لـ١٠٠ ساعة · من ٥٠٠ لـ٧٥٠ كلمة',
  A2: 'من ١٠٠ لـ١٢٠ ساعة · حوالي ١٥٠٠ كلمة',
  B1: 'من ١٥٠ لـ٢٠٠ ساعة · من ٢٥٠٠ لـ٣٠٠٠ كلمة',
  B2: 'من ٢٠٠ لـ٢٥٠ ساعة · من ٤٠٠٠ لـ٥٠٠٠ كلمة',
  C1: 'من ٣٠٠ لـ٤٠٠ ساعة · حوالي ٨٠٠٠ كلمة',
  C2: 'من ٤٠٠ لـ٦٠٠ ساعة · أكتر من ١٦٠٠٠ كلمة'
};
// القاعدة: مستوى العنصر = صعوبته المحفوظة (0/1/2) + قياس على النص نفسه.
// القياس: طول الجملة، متوسط طول الكلمة، ووجود تراكيب (ربط، تام، مجهول، شرط/مودال).
window.cefrSplit = function (base, text) {
  const s = String(text || '').trim();
  const w = s.split(/\s+/).filter(Boolean);
  const n = w.length;
  const avg = n ? w.reduce((a, x) => a + x.replace(/[^A-Za-z']/g, '').length, 0) / n : 0;
  const hard = /\b(although|though|whereas|unless|whether|despite|however|nevertheless|therefore|moreover|in case|as long as|even though|by the time)\b/i.test(s) ? 1 : 0;
  const perf = /\b(have|has|had)\s+[a-z]+(ed|en)\b/i.test(s) ? 1 : 0;
  const pass = /\b(is|are|was|were|been|being)\s+[a-z]+(ed|en)\b/i.test(s) ? 1 : 0;
  const modal = /\b(would|could|should|might|must|may)\b/i.test(s) ? 1 : 0;
  let pts = 0;
  if (n >= 9) pts++;
  if (n >= 14) pts++;
  if (avg >= 5.2) pts++;
  if (hard) pts++;
  if (perf) pts++;
  if (pass) pts++;
  if (modal) pts++;
  return Math.max(0, Math.min(5, base * 2 + (pts >= 3 ? 1 : 0)));
};
window.cefrSent = function (row) {
  const r = row || [];
  const d = typeof r[2] === 'number' ? r[2] : 0;
  return window.CEFR[window.cefrSplit(Math.max(0, Math.min(2, d)), r[0])];
};
window.cefrWord = function (w) {
  const s = String(w || '').trim();
  const n = s.split(/\s+/).filter(Boolean).length;
  if (n > 1) return window.CEFR[window.cefrSplit(1, s)];
  const L = s.replace(/[^A-Za-z']/g, '').length;
  const i = L <= 4 ? 0 : L <= 6 ? 1 : L <= 8 ? 2 : L <= 10 ? 3 : L <= 12 ? 4 : 5;
  return window.CEFR[i];
};
window.cefrGram = function (g, i, total) {
  const ph = Math.max(0, Math.min(2, g && typeof g.ph === 'number' ? g.ph : 0));
  let half = 0;
  if (Array.isArray(total)) {
    const same = total.filter(x => Math.max(0, Math.min(2, x && typeof x.ph === 'number' ? x.ph : 0)) === ph);
    const pos = same.indexOf(g);
    half = pos >= same.length / 2 ? 1 : 0;
  } else {
    half = total && i >= total / 2 ? 1 : 0;
  }
  return window.CEFR[Math.min(5, ph * 2 + half)];
};
window.cefrConv = function (d) {
  const lv = Math.max(0, Math.min(3, d && typeof d.lv === 'number' ? d.lv : 0));
  return window.CEFR[Math.min(5, lv + 1)];
};
window.cefrLis = function (c) {
  const lv = Math.max(0, Math.min(3, c && typeof c.lv === 'number' ? c.lv : 0));
  return window.CEFR[Math.min(5, lv + 1)];
};
window.cefrIdx = lv => window.CEFR.indexOf(lv);

// اختبار تحديد المستوى: ٤ أسئلة لكل مستوى، ٢٤ سؤال.
window.CEFR_PLACE = [
  { lv: 'A1', sk: 'مفردات', q: "I'm hungry.", o: ['أنا جعان', 'أنا عطشان', 'أنا تعبان', 'أنا مبسوط'], a: 0 },
  { lv: 'A1', sk: 'جرامر', q: 'She ___ a doctor.', o: ['is', 'am', 'are', 'be'], a: 0 },
  { lv: 'A1', sk: 'جرامر', q: 'I have ___ apple.', o: ['a', 'an', 'the', 'some'], a: 1 },
  { lv: 'A1', sk: 'مفردات', q: "The opposite of 'expensive' is…", o: ['cheap', 'big', 'fast', 'cold'], a: 0 },
  { lv: 'A2', sk: 'جرامر', q: 'Yesterday I ___ to the market.', o: ['went', 'go', 'going', 'gone'], a: 0 },
  { lv: 'A2', sk: 'جرامر', q: "I've lived here ___ 2019.", o: ['since', 'for', 'from', 'at'], a: 0 },
  { lv: 'A2', sk: 'جرامر', q: "It's ___ than my old phone.", o: ['cheaper', 'cheap', 'cheapest', 'more cheap'], a: 0 },
  { lv: 'A2', sk: 'جرامر', q: 'You ___ see a doctor.', o: ['should', 'should to', 'must to', 'ought'], a: 0 },
  { lv: 'B1', sk: 'جرامر', q: "If it ___ tomorrow, we'll stay home.", o: ['rains', 'will rain', 'rained', 'raining'], a: 0 },
  { lv: 'B1', sk: 'جرامر', q: 'The letter ___ yesterday.', o: ['was sent', 'sent', 'is sending', 'has send'], a: 0 },
  { lv: 'B1', sk: 'جرامر', q: 'He said he ___ tired.', o: ['was', 'is', 'were', 'be'], a: 0 },
  { lv: 'B1', sk: 'تعبيرات', q: "I'm looking forward ___ you.", o: ['to meeting', 'to meet', 'meeting', 'meet'], a: 0 },
  { lv: 'B2', sk: 'جرامر', q: 'If I ___ known, I would have come.', o: ['had', 'have', 'would', 'did'], a: 0 },
  { lv: 'B2', sk: 'جرامر', q: "She's the one ___ helped me.", o: ['who', 'which', 'whom', 'whose'], a: 0 },
  { lv: 'B2', sk: 'جرامر', q: '___ hard he tried, he failed.', o: ['However', 'Whatever', 'Whenever', 'Wherever'], a: 0 },
  { lv: 'B2', sk: 'جرامر', q: 'By next year, the project ___ completed.', o: ['will have been', 'will be', 'has been', 'is'], a: 0 },
  { lv: 'C1', sk: 'جرامر', q: 'Not only ___ late, but he also forgot the file.', o: ['was he', 'he was', 'he is', 'is he'], a: 0 },
  { lv: 'C1', sk: 'مفردات', q: 'The proposal was met with ___ skepticism.', o: ['considerable', 'considerate', 'considering', 'considered'], a: 0 },
  { lv: 'C1', sk: 'جرامر', q: 'Had she known, she ___ differently.', o: ['would have acted', 'would act', 'acted', 'has acted'], a: 0 },
  { lv: 'C1', sk: 'جرامر', q: 'His argument, ___ compelling, ignored the cost.', o: ['however', 'although', 'while', 'despite'], a: 0 },
  { lv: 'C2', sk: 'مفردات', q: 'The findings are ___ to interpretation.', o: ['amenable', 'amendable', 'amiable', 'eminent'], a: 0 },
  { lv: 'C2', sk: 'مفردات', q: 'It would be ___ on us to ignore the warning.', o: ['incumbent', 'inclement', 'inherent', 'incoherent'], a: 0 },
  { lv: 'C2', sk: 'مفردات', q: 'She spoke with a ___ that brooked no argument.', o: ['finality', 'final', 'finally', 'finalize'], a: 0 },
  { lv: 'C2', sk: 'مفردات', q: 'The two accounts are mutually ___.', o: ['exclusive', 'excluding', 'excluded', 'exclusion'], a: 0 }
];

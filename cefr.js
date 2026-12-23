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

// ---------- اختبار الانتقال: معيار الخروج لكل مستوى + بنك أسئلة الجرامر ----------
window.CEFR_CRIT = {
  A1: ['تفهم وتستخدم تعبيرات يومية ملموسة لما حد يتكلم ببطء ووضوح.', 'تقدّم نفسك وتعرّف عن بيتك وشغلك في ٥–٦ جمل من غير تحضير.', 'تتعامل في موقف خدمي بسيط: تسأل عن حاجة، تفهم السعر، تدفع.', 'تكتب ٥ جمل مترابطة عن يومك بأخطاء بسيطة بس مفهومة.'],
  A2: ['تتعامل في رحلة أو موقف خدمي من غير ما حد يترجم لك.', 'تحكي قصة قصيرة عن حاجة حصلت لك بترتيب واضح.', 'تكتب إيميل قصير مفهوم ويوصّل الطلب.', 'تفهم معظم اللي بيتقال في حوار عادي ببطء متوسط.'],
  B1: ['تفهم الفكرة الأساسية في بودكاست أو فيديو عادي من غير ترجمة.', 'تتكلم ٣ دقايق متواصلة عن موضوع مألوف بأخطاء مش مانعة للفهم.', 'تكتب ١٥٠ كلمة برأي واضح ودليل.', 'تتعامل مع موقف مش متوقع (تأخير، حجز غلط، مشكلة في الشغل).'],
  B2: ['تتابع مسلسل أو مقابلة أصلية وتفهم ٨٠٪ من غير ترجمة.', 'تتناقش ١٠ دقايق وتغيّر رأيك أو تدافع عنه بأدلة.', 'تكتب مقال ٢٠٠ كلمة بترتيب واضح (مقدمة، حجة، ضد، خلاصة).', 'تتكلم عن مواضيع مجردة (سياسة، تعليم، صحة نفسية) من غير ما تتوه.'],
  C1: ['تفهم محاضرة أو نقاش سريع وتلخّصه في ٣ جمل.', 'تعمل عرض ١٠ دقايق وترد على أسئلة من غير تحضير.', 'تكتب تقرير ٣٠٠ كلمة بأسلوب واحد متسق.', 'تتكلم عن موضوع معقد وتفرّق بين الدرجات الدقيقة في المعنى.'],
  C2: ['تفهم أي شيء بتسمعه أو بتقراه تقريبًا، بما فيه الإشارات الثقافية.', 'تلخّص وتعيد صياغة أي فكرة بسهولة.', 'تعبّر عن نفسك بدقة شديدة في مواضيع معقدة.']
};
window.CEFR_EXIT_G = {
  A1: [
    { q: 'She ___ a doctor.', o: ['is', 'am', 'are', 'be'], a: 0 },
    { q: 'I have ___ apple.', o: ['a', 'an', 'the', 'some'], a: 1 },
    { q: 'There ___ two chairs in the room.', o: ['is', 'are', 'be', 'was'], a: 1 },
    { q: 'He ___ to work every day.', o: ['go', 'goes', 'going', 'gone'], a: 1 },
    { q: '___ you like tea?', o: ['Do', 'Does', 'Are', 'Is'], a: 0 },
    { q: 'Look! The baby ___ .', o: ['sleep', 'sleeps', 'is sleeping', 'slept'], a: 2 }
  ],
  A2: [
    { q: 'Yesterday I ___ to the market.', o: ['go', 'went', 'gone', 'going'], a: 1 },
    { q: "I've lived here ___ 2019.", o: ['for', 'since', 'from', 'at'], a: 1 },
    { q: "It's ___ than my old phone.", o: ['cheap', 'cheaper', 'cheapest', 'more cheap'], a: 1 },
    { q: 'You ___ see a doctor.', o: ['should', 'should to', 'must to', 'ought'], a: 0 },
    { q: "If it ___ tomorrow, we'll stay home.", o: ['rains', 'will rain', 'rained', 'raining'], a: 0 },
    { q: 'I ___ play tennis when I was a kid.', o: ['used to', 'use to', 'am used to', 'used'], a: 0 }
  ],
  B1: [
    { q: "I ___ my keys, so I can't open the door.", o: ['lose', 'lost', 'have lost', 'was losing'], a: 2 },
    { q: 'The letter ___ yesterday.', o: ['sent', 'was sent', 'is sending', 'has send'], a: 1 },
    { q: 'If I ___ rich, I would travel the world.', o: ['am', 'was', 'were', 'be'], a: 2 },
    { q: 'He said he ___ tired.', o: ['is', 'was', 'were', 'be'], a: 1 },
    { q: "I'm looking forward to ___ you.", o: ['meet', 'meeting', 'met', 'meets'], a: 1 },
    { q: "She ___ be at home — the lights are off.", o: ["can't", 'must', 'should', 'would'], a: 0 }
  ],
  B2: [
    { q: 'If I ___ known, I would have come.', o: ['had', 'have', 'would', 'did'], a: 0 },
    { q: "She's the one ___ helped me.", o: ['who', 'which', 'whom', 'whose'], a: 0 },
    { q: 'By next year, the project ___ completed.', o: ['will be', 'will have been', 'has been', 'is'], a: 1 },
    { q: '___ hard he tried, he failed.', o: ['However', 'Whatever', 'Whenever', 'Wherever'], a: 0 },
    { q: 'You ___ have told me — I would have helped.', o: ['should', 'must', 'can', 'will'], a: 0 },
    { q: 'Not only ___ late, but he also forgot the file.', o: ['he was', 'was he', 'he is', 'is he'], a: 1 }
  ],
  C1: [
    { q: 'The proposal was met with ___ skepticism.', o: ['considerable', 'considerate', 'considering', 'considered'], a: 0 },
    { q: 'Had she known, she ___ differently.', o: ['would act', 'would have acted', 'acted', 'has acted'], a: 1 },
    { q: 'His argument, ___ compelling, ignored the cost.', o: ['however', 'although', 'while', 'despite'], a: 0 },
    { q: 'The ___ of the results took two weeks.', o: ['analyse', 'analysis', 'analytic', 'analytical'], a: 1 },
    { q: 'There is little ___ of the problem being solved soon.', o: ['prospect', 'prosperity', 'perspective', 'proximity'], a: 0 },
    { q: 'She spoke with a ___ that convinced everyone.', o: ['conviction', 'convincing', 'convince', 'convinced'], a: 0 }
  ],
  C2: [
    { q: 'The findings are ___ to interpretation.', o: ['amenable', 'amendable', 'amiable', 'eminent'], a: 0 },
    { q: 'His remarks were ___ — you could read them two ways.', o: ['equivocal', 'equivalent', 'equitable', 'evocative'], a: 0 },
    { q: 'The report was ___ with errors.', o: ['riddled', 'rid', 'ridden', 'bridled'], a: 0 },
    { q: 'She has a ___ command of three languages.', o: ['formidable', 'formative', 'formulaic', 'formal'], a: 0 },
    { q: 'The argument ___ on a false premise.', o: ['rests', 'rest', 'resting', 'rested'], a: 0 },
    { q: 'His prose is ___ — not a word wasted.', o: ['economical', 'economic', 'economy', 'economist'], a: 0 }
  ]
};

// ---------- معيار الكتابة لكل مستوى (من المنهج) ----------
window.WR_STD = {
  A1: { words: [25, 50], struct: '٥–٨ جمل عن نفسك أو يومك، أو رسالة سطرين.', links: ['and', 'but', 'because', 'so'], minLinks: 2, minParas: 1,
    crit: ['الطول: من ٢٥ لـ٥٠ كلمة', 'جمل كاملة فيها فاعل وفعل', 'روابط بسيطة: and / but / because / so', 'مفهومة من أول قراية حتى لو فيها أخطاء'] },
  A2: { words: [50, 80], struct: 'إيميل قصير: تحية، المشكلة أو الطلب، خاتمة.', links: ['because', 'so', 'but', 'after', 'before', 'then', 'also'], minLinks: 3, minParas: 2,
    crit: ['الطول: من ٥٠ لـ٨٠ كلمة', 'ماضي بسيط ومضارع صح في نفس النص', 'روابط تربط الجمل: because / so / then / after', 'مقدمة وخاتمة واضحين'] },
  B1: { words: [120, 150], struct: 'رأي + سببين + مثال، في فقرات.', links: ['however', 'although', 'because', 'in addition', 'for example', 'so that', 'while', 'instead'], minLinks: 4, minParas: 3,
    crit: ['الطول: من ١٢٠ لـ١٥٠ كلمة', 'رأي واضح + سببين على الأقل', 'روابط متنوعة مش مكررة', 'مقسم لفقرات (مقدمة / جسم / خاتمة)'] },
  B2: { words: [200, 250], struct: 'مقال: مقدمة، حجة، ضد-رأي، خلاصة.', links: ['however', 'whereas', 'in fact', 'moreover', 'as a result', 'on the other hand', 'despite', 'therefore', 'while'], minLinks: 5, minParas: 4,
    crit: ['الطول: من ٢٠٠ لـ٢٥٠ كلمة', 'ترتيب واضح: مقدمة، حجة، ضد-رأي، خلاصة', 'جمل متنوعة الطول (مش كلها قصيرة)', 'روابط متقدمة (however / whereas / despite / as a result)', 'دقة: أخطاء قليلة مش مانعة للفهم'] },
  C1: { words: [250, 300], struct: 'تقرير أو مقال بحجة مترابطة وأسلوب واحد.', links: ['nevertheless', 'consequently', 'in contrast', 'arguably', 'to some extent', 'moreover', 'whereas', 'hence'], minLinks: 6, minParas: 4,
    crit: ['الطول: من ٢٥٠ لـ٣٠٠ كلمة', 'حجة مترابطة من أولها لآخرها', 'أسلوب واحد متسق (مش خليط رسمي وعامي)', 'دقة في اختيار الكلمة', 'روابط وتنظيم على مستوى الفقرة'] },
  C2: { words: [300, 400], struct: 'نص أكاديمي أو أدبي بأسلوب شخصي واضح.', links: ['notwithstanding', 'insofar as', 'by and large', 'albeit', 'consequently', 'moreover'], minLinks: 5, minParas: 4,
    crit: ['الطول: من ٣٠٠ لـ٤٠٠ كلمة', 'بناء حجة على مستوى النص كله', 'دقة واقتصاد في الكلمات', 'تحكم في الأسلوب والنبرة', 'تحرير: مفيش تكرار ولا حشو'] }
};

'use strict';
// ===== المسار: خريطة B2 مقسّمة وحدات + تشخيص الأسبوع الأول =====
window.PATHV = 1;
const PATH_LV = 'B2', PATH_HOURS = 350;
const P_APP = { here: 'هنا', speak: 'الكلام', vocab: 'المفردات' };

const PATH_B2 = [
  { id: 'u1', n: 'تثبيت الأساس', h: 30, goal: 'تسدّ أي فجوة من A2/B1 (الأزمنة، أدوات التعريف، حروف الجر) قبل ما تبني فوقها.',
    steps: [
      { t: 'قواعد: الأزمنة اللي بتتلخبط (ماضي بسيط / حاضر تام / ماضي تام)', m: 15, app: 'here', tab: 'gram' },
      { t: 'قواعد: a / an / the ومتى تسيبها فاضية', m: 10, app: 'here', tab: 'gram' },
      { t: 'مراجعة الكلمات المستحقة عليك', m: 10, app: 'vocab', tab: 'rev' },
      { t: 'تسجيل ٣٠ ثانية: احكي عن يومك امبارح', m: 10, app: 'speak' },
      { t: 'قراية نص B2 قصير + أسئلة الفهم', m: 15, app: 'here', tab: 'read' } ],
    dl: 'مهمة الكتابة: ١٢٠ كلمة عن «يوم صعب عدّى عليك» بمعايير B1.' },
  { id: 'u2', n: 'الحكاية اليومية', h: 35, goal: 'تحكي أي حاجة حصلت لك بترتيب واضح وتفاصيل تخلي اللي قدامك يتخيلها.',
    steps: [
      { t: 'قراية قصة قصيرة B2 واستخراج ترتيب الأحداث', m: 20, app: 'here', tab: 'read' },
      { t: 'قواعد: روابط الزمن (while / as soon as / by the time)', m: 15, app: 'here', tab: 'gram' },
      { t: 'كتابة ٢٠٠ كلمة: احكي موقف حصل في السوق', m: 25, app: 'here', tab: 'wr' },
      { t: 'كلام: تسجيل ٦٠ ثانية بنفس الحكاية من غير ما تقرا', m: 15, app: 'speak' },
      { t: 'مفردات: ١٠ كلمات B2 جديدة من البنك', m: 10, app: 'vocab' } ],
    dl: 'تسليم الوحدة: نص ٢٠٠ كلمة + تسجيل ٦٠ ثانية لنفس الحكاية.' },
  { id: 'u3', n: 'الرأي والجدل', h: 40, goal: 'تقول رأيك وتدعمه بسببين وتختلف مع حد بأدب من غير ما تزعل حد.',
    steps: [
      { t: 'قواعد: هيكل الرأي (however / whereas / on the other hand)', m: 15, app: 'here', tab: 'gram' },
      { t: 'قراية نص فيه رأيين متعارضين', m: 20, app: 'here', tab: 'read' },
      { t: 'كتابة ٢٠٠ كلمة: رأيك في حاجة كل الناس بتختلف عليها', m: 25, app: 'here', tab: 'wr' },
      { t: 'كلام: ناقش نفس الموضوع مع نفسك ٩٠ ثانية', m: 15, app: 'speak' },
      { t: 'مراجعة', m: 10, app: 'vocab', tab: 'rev' } ],
    dl: 'تسليم الوحدة: مقال ٢٠٠ كلمة فيه رأي وضد-رأي.' },
  { id: 'u4', n: 'الفروق الدقيقة', h: 40, goal: 'تفرّق بين الكلمات القريبة وتختار الكلمة اللي تناسب الموقف مش أي كلمة تشتغل.',
    steps: [
      { t: 'مفردات: ١٥ زوج من الكلمات المتشابهة من البنك', m: 20, app: 'vocab' },
      { t: 'قواعد: التخفيف والتحفّظ (I think / it seems / a bit / quite)', m: 15, app: 'here', tab: 'gram' },
      { t: 'قراية نص أدبي قصير وشرح المقصود مش الحرفي', m: 20, app: 'here', tab: 'read' },
      { t: 'كتابة ٢٥٠ كلمة بنفس الفكرة مرتين: مرة رسمي ومرة عادي', m: 30, app: 'here', tab: 'wr' } ],
    dl: 'تسليم الوحدة: نفس الفكرة مكتوبة بأسلوبين مختلفين.' },
  { id: 'u5', n: 'الاستماع السريع', h: 40, goal: 'تفهم الكلام الطبيعي السريع من غير ما تترجم كل كلمة في دماغك.',
    steps: [
      { t: 'استماع مقطع من غير نص + أسئلة', m: 15, app: 'here', tab: 'lis' },
      { t: 'نفس المقطع بالنص + شادو جملة جملة', m: 20, app: 'here', tab: 'lis' },
      { t: 'مقاطع فيديو حقيقية: ٣ مقاطع قصيرة', m: 20, app: 'here', tab: 'clips' },
      { t: 'كلام: سجّل نفسك بتعيد ٥ جمل من المقطع', m: 10, app: 'speak' } ],
    dl: 'تسليم الوحدة: ٣ مقاطع استماع بأسئلتها + تسجيل إعادة ٥ جمل.' },
  { id: 'u6', n: 'الكتابة المقنعة', h: 45, goal: 'تكتب ٢٥٠ كلمة مرتبة (مقدمة، حجة، ضد-رأي، خلاصة) وتقنع القاري.',
    steps: [
      { t: 'قواعد: تنظيم المقال + الروابط المتقدمة', m: 15, app: 'here', tab: 'gram' },
      { t: 'كتابة ٢٥٠ كلمة: موضوع من حياتك اليومية', m: 30, app: 'here', tab: 'wr' },
      { t: 'اقرا تصحيحك وركّز على أخطائك المتكررة', m: 15, app: 'here', tab: 'wr' },
      { t: 'إعادة كتابة نفس الموضوع بعد التصحيح', m: 25, app: 'here', tab: 'wr' },
      { t: 'مراجعة', m: 10, app: 'vocab', tab: 'rev' } ],
    dl: 'تسليم الوحدة: مقال ٢٥٠ كلمة + نسخته بعد التصحيح.' },
  { id: 'u7', n: 'الكلام التلقائي', h: 45, goal: 'تتكلم ٩٠ ثانية من غير وقفة طويلة ومن غير ما تجهز الكلام قبلها.',
    steps: [
      { t: 'كلام: نطق ومقاطع صعوة (th / v / p)', m: 10, app: 'speak' },
      { t: 'كلام: حوار من التطبيق، دورك فيه بصوتك', m: 15, app: 'speak' },
      { t: 'شادو ٥ جمل بنفس النبرة', m: 15, app: 'here', tab: 'clips' },
      { t: 'كلام: ٩٠ ثانية عن موضوع عشوائي من غير تحضير', m: 15, app: 'speak' } ],
    dl: 'تسليم الوحدة: تسجيل ٩٠ ثانية + حوار كامل بصوتك.' },
  { id: 'u8', n: 'القراية الطويلة', h: 40, goal: 'تقرا نص طويل وتطلع منه الفكرة والاستنتاج مش بس الكلمات.',
    steps: [
      { t: 'قراية نص B2 طويل + أسئلة استنتاج', m: 25, app: 'here', tab: 'read' },
      { t: 'لخّص النص في ٣ جمل مكتوبة', m: 15, app: 'here', tab: 'wr' },
      { t: 'قراية نص تاني وأسئلة رأي', m: 25, app: 'here', tab: 'read' },
      { t: 'مفردات: ١٠ كلمات من النصين للبنك', m: 10, app: 'vocab' } ],
    dl: 'تسليم الوحدة: تلخيص مكتوب لنصين + إجابات الأسئلة.' },
  { id: 'u9', n: 'ملف الإنجاز', h: 35, goal: 'تقفل B2 بورق حقيقي: مقال، تسجيل، وقراية — مش باختبار سريع.',
    steps: [
      { t: 'اكتب مقال ٢٥٠ كلمة بمعايير B2 كاملة', m: 40, app: 'here', tab: 'wr' },
      { t: 'سجّل ٩٠ ثانية عن موضوع معقد', m: 15, app: 'speak' },
      { t: 'اقرا نص B2 طويل وجاوب أسئلته', m: 25, app: 'here', tab: 'read' },
      { t: 'راجع أخطاء الشهر في «كتابة ← أخطائي»', m: 15, app: 'here', tab: 'wr' },
      { t: 'اختبار المستوى السريع (١٢ سؤال) كـcheckpoint', m: 10, app: 'here', tab: 'cefr' } ],
    dl: 'تسليم B2: المقال + التسجيل + القراية + الـcheckpoint. بعدها C1 يفتح.' }
];


const P_CSS = `<style>
.pst{border-top:1px solid var(--line);padding:10px 0}
.pst.done{opacity:.75}
.pst .row{display:flex;justify-content:space-between;gap:8px;align-items:center}
.card.cur{border-color:#2dd4a7;box-shadow:0 0 0 1px #2dd4a755 inset}
.ta{min-height:150px;margin-top:8px}
.btn.on{outline:2px solid #2dd4a7}
</style>`;
if (!document.getElementById('pCss')) { const d = document.createElement('div'); d.id = 'pCss'; d.innerHTML = P_CSS; document.head.appendChild(d.firstChild); }

// ---- diagnostic (week one) ----
const PD_RD = {
  t: 'The shop that closed too early',
  x: ['Sami has run a small shop in a side street for years. Two years ago he opened a second one on the main road and felt he was finally growing. For the first two months the takings were better than he had expected, and then they began to slide, slowly.',
    'What happened was not that people stopped buying. The rents on the main road had gone up, so he was paying double, and he started closing early so he could get home before the traffic. The decision that looked like saving money was the very thing that was losing him his evening customers.',
    'Sami was not foolish; he was simply looking at the number in front of him each day instead of the whole picture. Once he wrote everything down on paper — the rent, the transport, the takings hour by hour — it turned out that the last hour of the day was his best hour. He went back to closing late, and within two months he was earning what he used to, in a bigger shop.'],
  q: [
    { q: 'إيه اللي خلّى مبيعات المحل الجديد تنزل؟', a: ['الناس بطلت تشتري', 'الإيجار العالي وقرار القفل بدري', 'الشارع الرئيسي فاضي'], c: 1 },
    { q: 'قرار «يقفل بدري» كان شكله إيه؟', a: ['غلط واضح', 'توفير', 'مش مهم'], c: 1 },
    { q: 'الكاتب شايف سمير إيه؟', a: ['غبي', 'مش منظّم في حسابه بس شاطر في شغله', 'مش بيهتم'], c: 1 },
    { q: 'إيه اللي غيّر النتيجة؟', a: ['كتب كل حاجة على ورق', 'زود الأسعار', 'غيّر المحل'], c: 0 },
    { q: 'أحسن ساعة في اليوم طلعت إمتى؟', a: ['الصبح', 'آخر النهار', 'الضهر'], c: 1 },
    { q: 'إيه الفكرة اللي الكاتب عايز توصلك؟', a: ['الشغل الصغير أحسن', 'الرقم اليومي ممكن يخبّي الصورة الكبيرة', 'الشارع الرئيسي وحش'], c: 1 }
  ]
};
const PD_WR = { p: 'اكتب ٢٥٠ كلمة: «هل السوشيال ميديا خلّت الناس أقل صبر؟» — مقدمة، حجة، ضد-رأي، خلاصة.' };
const PD_SP = { p: 'سجّل ٦٠ ثانية في تطبيق الكلام: احكي عن قرار أخدته وندمت عليه، من غير ما تجهّز الكلام.' };

const pNow = () => { const d = new Date(); return d.toISOString(); };
function pState() {
  S.path = S.path || {};
  const P = S.path;
  P.min = P.min || 0; P.u = P.u || {}; P.dg = P.dg || { st: 'intro', ans: {}, words: 0, sp: false };
  return P;
}
function pU(id) { const P = pState(); P.u[id] = P.u[id] || { m: 0, s: {} }; return P.u[id]; }
function pUnitById(id) { return PATH_B2.filter(u => u.id === id)[0] || null; }
function pHours() { const P = pState(); return Math.round((P.min / 60) * 10) / 10; }
function pPct(h) { return Math.max(0, Math.min(100, Math.round((h / PATH_HOURS) * 100))); }
function pCurUnit() {
  const P = pState();
  if (P.dg.st !== 'done' || !P.start) return PATH_B2[0];
  const started = PATH_B2.slice(Math.max(0, (P.start || 1) - 1));
  return started.filter(u => (P.u[u.id] || {}).m < u.h * 60)[0] || PATH_B2[PATH_B2.length - 1];
}
function pEstimate() {
  const left = Math.max(0, PATH_HOURS - pHours());
  const months = Math.round(left / (0.5 * 6 * 4.3));
  return months > 0 ? 'فاضل ~' + months + ' شهر على ٣٠ دقيقة × ٦ أيام' : 'خلصت ساعات B2';
}
function pBar(pct) { return `<div class="pbar"><div style="width:${pct}%"></div></div>`; }

function vPath() {
  const P = pState(), h = pHours(), pct = pPct(h), cur = pCurUnit();
  const diagDone = P.dg.st === 'done';
  const head = `<div class="hero"><div class="mut">المسار · ${PATH_LV}</div>
    <div class="big">${diagDone ? 'إنت في ' + cur.n : 'ابدأ بتشخيص الأسبوع الأول'}</div>
    <div class="mut">${h} من ${PATH_HOURS} ساعة · ${pct}%</div>${pBar(pct)}
    <div class="mut">${pEstimate()}</div>
    <div class="chips"><button class="btn" data-pact="pday">خطة النهاردة (٣٠ دقيقة)</button></div></div>`;

  const diag = diagDone ? pDiagResult() : pDiagCard();

  const units = PATH_B2.map((u, i) => {
    const st = pU(u.id), m = st.m, up = Math.min(100, Math.round((m / (u.h * 60)) * 100));
    const isCur = diagDone && cur.id === u.id, locked = !diagDone && i > 0;
    const open = P.open === u.id;
    return `<div class="card${isCur ? ' cur' : ''}">
      <div class="row"><b>${i + 1}. ${esc(u.n)}</b><span class="chip">${u.h} ساعة</span></div>
      <div class="mut">${esc(u.goal)}</div>
      ${pBar(up)}<div class="mut">${Math.round(m / 60 * 10) / 10} من ${u.h} ساعة · ${up}%</div>
      <div class="chips">
        <button class="btn sec" data-pact="popen" data-id="${u.id}">${open ? 'اقفل' : (locked ? 'شوف الوحدة' : 'افتح الوحدة')}</button>
        ${isCur ? '<span class="pill">إنت هنا</span>' : ''}
      </div>
      ${open ? pSteps(u) : ''}</div>`;
  }).join('');

  return head + diag + `<div class="mut" style="margin:12px 4px 6px">الوحدات (${PATH_B2.length})</div>` + units;
}

function pSteps(u) {
  const st = pU(u.id);
  const rows = u.steps.map((s, i) => {
    const done = !!st.s[i];
    return `<div class="pst${done ? ' done' : ''}">
      <div class="row"><b>${done ? '✓ ' : ''}${esc(s.t)}</b><span class="chip">${s.m} د</span></div>
      <div class="mut">${P_APP[s.app] || 'هنا'}</div>
      <div class="chips">
        ${s.tab ? `<button class="btn sec" data-act="tab" data-id="${s.tab}">افتح</button>` : ''}
        <button class="btn${done ? ' sec' : ''}" data-pact="pdone" data-id="${u.id}" data-i="${i}">${done ? 'شيل علامة الإتمام' : 'خلصتها (' + s.m + ' د)'}</button>
      </div></div>`;
  }).join('');
  return `<div class="note">التسليم: ${esc(u.dl)}</div>${rows}`;
}

function pDiagCard() {
  const P = pState(), d = P.dg, st = d.st;
  if (st === 'intro') return `<div class="card"><div class="row"><b>تشخيص الأسبوع الأول</b><span class="chip">~٤٥ دقيقة</span></div>
    <div class="mut">مش درس. ٣ حاجات بتقيس إنت جوه B2 فين: قراية بأسئلة استنتاج، كتابة ٢٥٠ كلمة، وتسجيل ٦٠ ثانية. النتيجة بتحدد الوحدة اللي تبدأ منها وتوريك أي فجوة من A2/B1.</div>
    <div class="chips"><button class="btn" data-pact="pds">ابدأ التشخيص</button></div></div>`;
  if (st === 'read') {
    const qs = PD_RD.q.map((q, i) => `<div class="pst"><div class="mut">${i + 1}. ${esc(q.q)}</div>
      <div class="chips">${q.a.map((o, j) => `<button class="btn sec${d.ans[i] === j ? ' on' : ''}" data-pact="pda" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
    const n = Object.keys(d.ans).length;
    return `<div class="card"><div class="row"><b>١) القراية</b><span class="chip">${n} من ${PD_RD.q.length}</span></div>
      <div class="big">${esc(PD_RD.t)}</div>
      <div class="rdtext">${PD_RD.x.map(p => '<p class="en">' + esc(p) + '</p>').join('')}</div>
      <div class="mut">النص إنجليزي عادي B2 — اقراه مرة واحدة من غير قاموس، وبعدين جاوب.</div>
      ${qs}<div class="chips"><button class="btn" data-pact="pdnext">التالي: الكتابة</button></div></div>`;
  }
  if (st === 'write') return `<div class="card"><div class="row"><b>٢) الكتابة</b><span class="chip">~٢٥ دقيقة</span></div>
    <div class="mut">${esc(PD_WR.p)}</div>
    <form id="pWForm"><textarea name="tx" rows="8" class="ta" placeholder="اكتب هنا بالإنجليزي...">${esc(d.tx || '')}</textarea>
    <div class="chips"><button class="btn" type="submit">احسب وسجّل</button></div></form>
    <div class="mut">مش مطلوب تصحيح دلوقتي — المهم الطول والتنظيم.</div>
    ${d.words !== undefined ? '<div class="note">اتسجل: ' + d.words + ' كلمة' + (d.words < 50 ? ' — قليل، بس ممكن تكمل' : '') + '</div>' : ''}
    <div class="chips"><button class="btn" data-pact="pdnext">التالي: التسجيل</button></div></div>`;
  if (st === 'speak') return `<div class="card"><div class="row"><b>٣) التسجيل</b><span class="chip">٦٠ ثانية</span></div>
    <div class="mut">${esc(PD_SP.p)}</div>
    <div class="chips"><button class="btn sec" data-act="tab" data-id="me">افتح إعدادات الصوت</button>
    <button class="btn" data-pact="pdsp">سجلت الـ٦٠ ثانية</button></div></div>`;
  return '';
}

function pDiagResult() {
  const P = pState(), d = P.dg;
  const r = d.score || 0, w = d.words || 0;
  const gaps = [];
  if (r <= 2) gaps.push('قراية: محتاج تشتغل على الاستنتاج (مش الكلمات) — الوحدة ١');
  if (w && w < 150) gaps.push('كتابة: تحت ١٥٠ كلمة — محتاج طول وتنظيم قبل B2');
  if (!d.sp) gaps.push('كلام: مسجلتش الـ٦٠ ثانية — سجلها في أول أسبوع');
  return `<div class="card"><div class="row"><b>نتيجة التشخيص</b><span class="chip">${r} من ${PD_RD.q.length} قراية · ${w} كلمة كتابة</span></div>
    <div class="mut">هتبدأ من الوحدة ${P.start}: ${esc((pUnitById('u' + P.start) || PATH_B2[0]).n)}</div>
    ${gaps.length ? '<div class="note">فجوات: ' + gaps.map(esc).join(' · ') + '</div>' : '<div class="note">مفيش فجوة واضحة من A2/B1.</div>'}
    <div class="chips"><button class="btn sec" data-pact="pdreset">أعد التشخيص</button></div></div>`;
}

// ---- actions ----
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pact]'); if (!b) return;
  const a = b.dataset.pact, P = pState();
  if (a === 'pday') { goTab('day'); return; }
  if (a === 'popen') { P.open = P.open === b.dataset.id ? null : b.dataset.id; save(); render(); return; }
  if (a === 'pdone') {
    const u = pUnitById(b.dataset.id), st = pU(b.dataset.id), i = +b.dataset.i, m = u.steps[i].m;
    if (st.s[i]) { st.s[i] = 0; st.m = Math.max(0, st.m - m); P.min = Math.max(0, P.min - m); }
    else { st.s[i] = 1; st.m += m; P.min += m; P.log = P.log || []; P.log.push({ d: today(), m: m, u: u.id, i: i }); }
    save(); render(); return;
  }
  if (a === 'pds') { P.dg.st = 'read'; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'pda') { P.dg.ans[+b.dataset.i] = +b.dataset.j; save(); render(); return; }
  if (a === 'pdnext') {
    if (P.dg.st === 'read') { P.dg.score = PD_RD.q.filter((q, i) => P.dg.ans[i] === q.c).length; P.dg.st = 'write'; }
    else if (P.dg.st === 'write') P.dg.st = 'speak';
    else if (P.dg.st === 'speak') { pFinish(); }
    save(); render(); window.scrollTo(0, 0); return;
  }
  if (a === 'pdsp') { P.dg.sp = true; pFinish(); save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'pdreset') { S.path = null; save(); render(); return; }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'pWForm') return;
  e.preventDefault();
  const P = pState(), tx = (e.target.tx.value || '').trim();
  P.dg.tx = tx; P.dg.words = tx ? tx.split(/\s+/).filter(Boolean).length : 0;
  save(); render(); return;
});
function pFinish() {
  const P = pState(), r = P.dg.score || 0, w = P.dg.words || 0;
  P.dg.st = 'done';
  P.start = (r >= 5 && w >= 200) ? 3 : (r >= 4 || w >= 180) ? 2 : 1;
  save();
}

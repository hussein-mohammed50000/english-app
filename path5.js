'use strict';
// ===== المسار: A1→C2 بوحدات، كل وحدة بخطين + خريطة مهارات =====
window.PATHV = 2;
// ===== helpers =====
function pState() { S.path = S.path || {}; const P = S.path; P.min = P.min || 0; P.u = P.u || {}; P.dg = P.dg || {}; if (!P.dg.ans || typeof P.dg.ans !== 'object') P.dg.ans = {}; if (!P.dg.st) P.dg.st = 'intro'; if (typeof P.dg.words !== 'number') P.dg.words = 0; if (typeof P.dg.sp !== 'boolean') P.dg.sp = false; const ok = ['intro', 'done'].concat(P_SKILLS.map(s => s[0])); if (ok.indexOf(P.dg.st) < 0) P.dg.st = 'intro'; return P; }
function pU(id) { const P = pState(); P.u[id] = P.u[id] || { m: 0, s: {} }; return P.u[id]; }
function pAll() { const o = []; PATH_LEVELS.forEach(L => L.units.forEach(u => o.push(Object.assign({ lv: L.lv, ar: L.ar }, u)))); return o; }
function pUnit(id) { return pAll().filter(u => u.id === id)[0] || null; }
function pLevel(lv) { return PATH_LEVELS.filter(L => L.lv === lv)[0]; }
const pB2 = () => pLevel('B2');
function pHours() { return Math.round((pState().min / 60) * 10) / 10; }
function pBar(pct) { return `<div class="pbar"><div style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>`; }
function pEst() { const left = Math.max(0, pB2().h - pHours()); const m = Math.round(left / (0.5 * 6 * 4.3)); return m > 0 ? 'فاضل ~' + m + ' شهر على ٣٠ دقيقة × ٦ أيام' : 'خلصت ساعات B2'; }
function pRepairs() { const P = pState(); if (P.dg.st !== 'done' || !P.map) return []; return P_SKILLS.filter(([k]) => P.map[k] && !P.map[k].strong).map(([k]) => Object.assign({ id: 'fix_' + k, skill: k }, P_REPAIR[k])); }
function pCurUnit() {
  const P = pState(); if (P.dg.st !== 'done') return null;
  const b2 = pB2().units, started = b2.slice(Math.max(0, (P.start || 1) - 1));
  return started.filter(u => (P.u[u.id] || {}).m < u.h * 60)[0] || b2[b2.length - 1];
}
function pSkillRows() {
  const P = pState(); if (!P.map) return '';
  return P_SKILLS.map(([k, n]) => { const m = P.map[k]; return `<div class="row"><b>${n}</b><span class="chip">${m.s} من ${m.t} · ${m.strong ? 'قوي' : 'ضعيف'}</span></div>`; }).join('');
}

// ===== views =====
function vPath() {
  try { return pState().homeFull ? pPathFull() : pHome(); }
  catch (e) {
    return `<div class="card"><div class="row"><b>حصلت مشكلة في المسار</b></div>
      <div class="mut">${esc(String(e && e.message || e))}</div>
      <div class="chips"><button class="btn" data-pact="preset">صفّر المسار وابدأ من جديد</button></div></div>`;
  }
}

function pHome() {
  const P = pState(), done = P.dg.st === 'done', cur = pCurUnit();
  const h = pHours(), pct = Math.round(h / pB2().h * 100);
  let step = null, unit = cur || pB2().units[0];
  if (done && unit) {
    const st = pU(unit.id);
    const i = (unit.st || []).findIndex((s, k) => !st.s[k]);
    if (i >= 0) step = { u: unit, s: unit.st[i], i: i };
  }
  const cta = !done
    ? `<button class="btn hbig" data-pact="pds">ابدأ تشخيص الأسبوع الأول (~٤٥ دقيقة)</button>`
    : step
      ? `<button class="btn hbig" data-pact="pstart" data-id="${step.u.id}" data-i="${step.i}">ابدأ الخطوة دي (${step.s[1]} دقيقة)</button>`
      : `<button class="btn hbig" data-pact="pfull">الوحدة خلصت — افتح المسار</button>`;
  const todayLine = step
    ? `<div class="hstep"><div class="mut">${esc(P_APP[step.s[2]] || 'هنا')} · ${step.s[1]} دقيقة</div><div class="hstepname">${esc(step.s[0])}</div><div class="mut">من وحدة «${esc(step.u.n)}»</div></div>`
    : `<div class="hstep"><div class="hstepname">${done ? 'مفيش خطوة جاهزة' : 'التشخيص الأول'}</div><div class="mut">${done ? 'افتح المسار واختار وحدة' : '٦ مهارات · بيحدد وحدتك ووحدات الإصلاح'}</div></div>`;
  return `<div class="hero hhome">
      <div class="mut">النهاردة · ${PATH_LEVELS.filter(L => L.lv === 'B2')[0].lv}</div>
      <div class="big">خطوتك الجاية</div>
      ${todayLine}
      ${cta}
    </div>
    <div class="card"><div class="row"><b>موقعك في المسار</b><span class="chip">${pct}%</span></div>
      <div class="mut">المستوى B2 · ${done && cur ? 'الوحدة: ' + esc(cur.n) : 'لسه في التشخيص'} · ${h} من ${pB2().h} ساعة</div>
      ${pBar(pct)}
      <div class="mut">${pEst()}</div>
      <div class="chips"><button class="btn sec" data-pact="pfull">افتح المسار كامل (${PATH_LEVELS.reduce((n, L) => n + L.units.length, 0)} وحدة من A1 لـC2)</button></div>
    </div>
    <div class="card"><div class="row"><b>خطة النهاردة</b><span class="chip">٣٠ دقيقة</span></div>
      <div class="mut">جديد + مراجعة + استماع في ٣٠ دقيقة، من مستواك.</div>
      <div class="chips"><button class="btn sec" data-pact="pday">افتح خطة النهاردة</button></div>
    </div>`;
}

function pPathFull() {
  const P = pState(), done = P.dg.st === 'done';
  const cur = pCurUnit(), reps = pRepairs();
  const head = `<div class="hero"><div class="mut">المسار · B2</div>
    <div class="big">${done ? 'إنت في ' + (cur ? cur.n : 'B2') : 'ابدأ بتشخيص الأسبوع الأول'}</div>
    <div class="mut">${pHours()} من ${pB2().h} ساعة · ${Math.round(pHours() / pB2().h * 100)}%</div>${pBar(pHours() / pB2().h * 100)}
    <div class="mut">${pEst()}</div>
    <div class="chips"><button class="btn sec" data-pact="phome">رجوع للرئيسية</button></div></div>`;
  const diag = done ? pMapCard() : pDiag();
  const rep = reps.length ? `<div class="mut" style="margin:12px 4px 6px">وحدات إصلاح من مستواك السابق (${reps.length})</div>` +
    reps.map(r => pUnitCard(r, r.lv, false, true)).join('') : '';
  const levels = PATH_LEVELS.map(L => {
    const isMine = L.lv === 'B2';
    return `<div class="mut" style="margin:14px 4px 6px">${L.lv} · ${L.ar} — ${L.h} ساعة · ${L.units.length} وحدات${isMine ? ' · مستواك' : ''}</div>` +
      L.units.map(u => pUnitCard(Object.assign({ lv: L.lv }, u), L.lv, isMine && cur && cur.id === u.id, false)).join('');
  }).join('');
  return head + diag + rep + levels;
}

function pUnitCard(u, lv, isCur, isFix) {
  const st = pU(u.id), up = Math.min(100, Math.round((st.m / (u.h * 60)) * 100)), open = pState().open === u.id;
  return `<div class="card${isCur ? ' cur' : ''}">
    <div class="row"><b>${esc(u.n)}</b><span class="chip">${lv} · ${u.h} ساعة</span></div>
    <div class="mut"><b>هتتعلم إيه:</b> ${esc(u.learn || '')}</div>
    <div class="mut"><b>بعد الوحدة دي هتقدر:</b> ${esc(u.can || '')}</div>
    ${pBar(up)}<div class="mut">${Math.round(st.m / 60 * 10) / 10} من ${u.h} ساعة · ${up}%${isCur ? ' · إنت هنا' : ''}</div>
    <div class="chips"><button class="btn sec" data-pact="popen" data-id="${u.id}">${open ? 'اقفل' : 'افتح الوحدة'}</button></div>
    ${open ? pSteps(u) : ''}</div>`;
}

function pSteps(u) {
  const st = pU(u.id);
  const rows = (u.st || []).map((s, i) => {
    const d = !!st.s[i];
    return `<div class="pst${d ? ' done' : ''}">
      <div class="row"><b>${d ? '✓ ' : ''}${esc(s[0])}</b><span class="chip">${s[1]} د</span></div>
      <div class="mut">${P_APP[s[2]] || 'هنا'}</div>
      <div class="chips">${s[3] ? `<button class="btn sec" data-act="tab" data-id="${s[3]}">افتح</button>` : ''}
      <button class="btn${d ? ' sec' : ''}" data-pact="pdone" data-id="${u.id}" data-i="${i}">${d ? 'شيل علامة الإتمام' : 'خلصتها (' + s[1] + ' د)'}</button></div></div>`;
  }).join('');
  return rows;
}

function pMapCard() {
  const P = pState(), reps = pRepairs();
  return `<div class="card"><div class="row"><b>خريطة مهاراتك</b><span class="chip">${P.start ? 'تبدأ من الوحدة ' + P.start : ''}</span></div>
    ${pSkillRows()}
    ${reps.length ? '<div class="note">ضعيف: ' + reps.map(r => esc(r.n.replace('إصلاح: ', ''))).join(' · ') + ' — اتعملوا وحدات إصلاح فوق.</div>' : '<div class="note">مفيش مهارة ضعيفة. المسار من أول B2.</div>'}
    <div class="chips"><button class="btn sec" data-pact="preset">أعد التشخيص</button></div></div>`;
}

function pDiag() {
  const P = pState(), d = P.dg;
  if (d.st === 'intro') return `<div class="card"><div class="row"><b>تشخيص الأسبوع الأول</b><span class="chip">~٤٥ دقيقة</span></div>
    <div class="mut">٦ مهارات: استماع، قراية، جرامر، كتابة، كلام، مفردات. كل مهارة بتطلع قوية أو ضعيفة، وأي مهارة ضعيفة بتتحول لوحدة إصلاح في المسار.</div>
    <div class="chips"><button class="btn" data-pact="pds">ابدأ التشخيص</button></div></div>`;
  const idx = P_SKILLS.findIndex(([k]) => k === d.st);
  const head = `<div class="mut" style="margin:0 4px 6px">مهارة ${idx + 1} من ٦ · ${P_SKILLS[idx][1]}</div>`;
  if (d.st === 'read' || d.st === 'gram' || d.st === 'voc') {
    const set = d.st === 'read' ? PD_RD : d.st === 'gram' ? PD_GR : PD_VC;
    const ans = d.ans[d.st] || {};
    const qs = set.q.map((q, i) => `<div class="pst"><div class="mut">${i + 1}. ${esc(q.q)}</div>
      <div class="chips">${q.a.map((o, j) => `<button class="btn sec${ans[i] === j ? ' on' : ''}" data-pact="pda" data-s="${d.st}" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
    const intro = d.st === 'read' ? `<div class="big">${esc(PD_RD.t)}</div><div class="rdtext">${PD_RD.x.map(p => '<p class="en">' + esc(p) + '</p>').join('')}</div>` : '';
    const n = Object.keys(ans).length;
    return head + `<div class="card">${intro}${qs}
      <div class="chips"><button class="btn" data-pact="pnext">التالي</button><span class="chip">${n} من ${set.q.length}</span></div></div>`;
  }
  if (d.st === 'lis') {
    const ans = d.ans.lis || {};
    const qs = PD_LS.q.map((q, i) => `<div class="pst"><div class="mut">${i + 1}. ${esc(q.q)}</div>
      <div class="chips">${q.a.map((o, j) => `<button class="btn sec${ans[i] === j ? ' on' : ''}" data-pact="pda" data-s="lis" data-i="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
    return head + `<div class="card"><div class="mut">هتسمع جملتين مرة واحدة. اسمعهم وبعدين جاوب.</div>
      <div class="chips"><button class="btn" data-pact="pplay">شغّل الجملتين</button></div>${qs}
      <div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>`;
  }
  if (d.st === 'wr') return head + `<div class="card"><div class="mut">${esc(PD_WR.p)}</div>
    <form id="pWForm"><textarea name="tx" rows="8" class="ta" placeholder="اكتب هنا بالإنجليزي...">${esc(d.tx || '')}</textarea>
    <div class="chips"><button class="btn" type="submit">احسب وسجّل</button></div></form>
    ${d.words !== undefined ? '<div class="note">اتسجل: ' + d.words + ' كلمة' + (d.words < 50 ? ' — قليل، بس ممكن تكمل' : '') + '</div>' : ''}
    <div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>`;
  if (d.st === 'spk') return head + `<div class="card"><div class="mut">${esc(PD_SP.p)}</div>
    <div class="chips"><button class="btn" data-pact="psp">سجلت الـ٦٠ ثانية</button><button class="btn sec" data-pact="pnext">مش هسجل دلوقتي</button></div></div>`;
  return '';
}

// ===== actions =====
function pFinishDiag() {
  const P = pState(), d = P.dg;
  const cnt = (set, ans) => set.q.filter((q, i) => (ans || {})[i] === q.c).length;
  const r = cnt(PD_RD, d.ans.read), g = cnt(PD_GR, d.ans.gram), v = cnt(PD_VC, d.ans.voc), l = cnt(PD_LS, d.ans.lis);
  const tx = d.tx || '', words = d.words || 0;
  const paras = tx.split(/\n\s*\n/).filter(x => x.trim().length > 30).length;
  const links = (tx.toLowerCase().match(/\b(however|whereas|moreover|therefore|on the other hand|in conclusion|although|despite|as a result|in fact)\b/g) || []).length;
  const wS = (words >= 200 ? 1 : 0) + (paras >= 4 ? 1 : 0) + (links >= 5 ? 1 : 0);
  const map = {
    read: { s: r, t: PD_RD.q.length }, gram: { s: g, t: PD_GR.q.length }, voc: { s: v, t: PD_VC.q.length },
    lis: { s: l, t: PD_LS.q.length }, wr: { s: wS, t: 3 }, spk: { s: d.sp ? 1 : 0, t: 1 }
  };
  Object.keys(map).forEach(k => map[k].strong = map[k].s / map[k].t >= 0.7);
  P.map = map;
  P.start = (r >= 5 && words >= 200) ? 3 : (r >= 4 || words >= 180) ? 2 : 1;
  d.st = 'done';
  save();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pact]'); if (!b) return;
  const a = b.dataset.pact, P = pState();
  if (a === 'pday') { goTab('day'); return; }
  if (a === 'pfull') { P.homeFull = true; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'phome') { P.homeFull = false; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'pstart') {
    const u = pUnit(b.dataset.id), i = +b.dataset.i, s = (u.st || [])[i];
    if (s && s[3]) { goTab(s[3]); return; }
    P.open = u.id; P.homeFull = true; save(); render(); window.scrollTo(0, 0); return;
  }
  if (a === 'popen') { P.open = P.open === b.dataset.id ? null : b.dataset.id; save(); render(); return; }
  if (a === 'pdone') {
    const u = pUnit(b.dataset.id), st = pU(b.dataset.id), i = +b.dataset.i, m = (u.st[i] || [])[1] || 10;
    if (st.s[i]) { st.s[i] = 0; st.m = Math.max(0, st.m - m); P.min = Math.max(0, P.min - m); }
    else { st.s[i] = 1; st.m += m; P.min += m; }
    save(); render(); return;
  }
  if (a === 'pds') { P.dg.st = P_SKILLS[0][0]; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'pda') {
    const sk = b.dataset.s; P.dg.ans[sk] = P.dg.ans[sk] || {};
    P.dg.ans[sk][+b.dataset.i] = +b.dataset.j; save(); render(); return;
  }
  if (a === 'pnext') {
    const i = P_SKILLS.findIndex(([k]) => k === P.dg.st);
    if (i >= P_SKILLS.length - 1) { pFinishDiag(); }
    else { P.dg.st = P_SKILLS[i + 1][0]; save(); }
    render(); window.scrollTo(0, 0); return;
  }
  if (a === 'pplay') {
    try {
      const u = new SpeechSynthesisUtterance(PD_LS.x.join(' '));
      u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (x) { }
    return;
  }
  if (a === 'psp') { P.dg.sp = true; pFinishDiag(); render(); window.scrollTo(0, 0); return; }
  if (a === 'preset') { S.path = null; save(); render(); window.scrollTo(0, 0); return; }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'pWForm') return;
  e.preventDefault();
  const P = pState(), tx = (e.target.tx.value || '').trim();
  P.dg.tx = tx; P.dg.words = tx ? tx.split(/\s+/).filter(Boolean).length : 0;
  save(); render(); return;
});
const P_CSS = `<style>
:root{--bg:#0f1512;--card:#161f1a;--line:#2a3830;--tx:#eef3ee;--ac:#9dbf9a;--ac2:#c8b98a}
html,body{background:#0f1512!important;color:#eef3ee}
header{background:#0f1512f2!important;border-bottom:1px solid #2a3830!important;backdrop-filter:none!important}
.hero{background:#1a241e!important;border:1px solid #33443a!important;box-shadow:none!important;border-radius:18px}
.card{background:#161f1a!important;border:1px solid #2a3830!important;box-shadow:none!important}
.btn{background:#2f4436!important;color:#eaf1e6!important;border:1px solid #43594a!important;background-image:none!important;box-shadow:none!important;font-weight:600}
.btn.sec{background:#1d2823!important;color:#dbe6d8!important;border:1px solid #34443a!important}
.btn.hbig{background:#c8b98a!important;color:#20281f!important;border-color:#d8caa0!important;width:100%;padding:14px;font-size:15px}
.chip,.pill,.kd{background:#243029!important;color:#d7e3d2!important;-webkit-text-fill-color:#d7e3d2!important;border:1px solid #38493c!important;text-shadow:none!important}
.okc{background:#243029!important;color:#b9d6b0!important;-webkit-text-fill-color:#b9d6b0!important}
.noc{background:#33262a!important;color:#e2b7ab!important;-webkit-text-fill-color:#e2b7ab!important}
.pbar,.prog{background:#131b17!important;border-color:#2a3830!important}
.pbar div,.prog div{background:#9dbf9a!important}
.pst{border-top:1px solid #26332b!important}
.pst.done{opacity:.72}
.card.cur{border-color:#c8b98a!important;box-shadow:none!important}
.ta{min-height:150px;margin-top:8px;background:#131b17!important;border-color:#2a3830!important;color:#eef3ee!important}
.btn.on{outline:2px solid #c8b98a!important}
.brand{color:#eef3ee!important}
.sub,.mut{color:#a8b8ac!important}
.hhome .big{font-size:22px;margin:6px 0 10px}
.hstep{background:#131b17;border:1px solid #2a3830;border-radius:14px;padding:12px;margin:10px 0}
.hstepname{font-size:17px;font-weight:700;color:#f2f6f0;margin:4px 0}
.dw{background:#121a16!important;border-inline-end:1px solid #2a3830!important}
.dwi{color:#dbe6d8!important}
.dwi.on{background:#2f4436!important;color:#fff!important}
.dwh{color:#c8b98a!important}
#scrim{background:#040705cc!important}
</style>`;
if (!document.getElementById('pCss')) { const w = document.createElement('div'); w.id = 'pCss'; w.innerHTML = P_CSS; document.head.appendChild(w.firstChild); }

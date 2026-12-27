/* diagnostic: real multiple choice with feedback (diag v1) */
(function () {
  var EXP = {
    read: [
      'السبب في النص: الإيجار بقى الضعف وهو قفل بدري، مش إن الناس بطلت تشتري.',
      'شكله توفير، لكنه هو اللي ضيّع زباين آخر النهار.',
      'النص بيقول «مش أهبل، بس كان بيبص على رقم اليوم» — المشكلة في تنظيم حسابه.',
      'لما كتب كل حاجة على ورق ظهر إن آخر ساعة هي أحسن ساعة.',
      'آخر ساعة في اليوم طلعت هي أحسن ساعة.',
      'الفكرة: الرقم اليومي ممكن يخبّي الصورة الكبيرة.'
    ],
    gram: [
      'مع since + تاريخ بنستخدم المضارع التام: have lived.',
      'حدث في الماضي وكان مستمر: was cooking.',
      'apple تبدأ بصوت متحرك، فبناخد an.',
      'بنقول arrive at مع مكان صغير زي المطار.',
      'الشرط الأول: If + مضارع، والنتيجة will + مصدر.',
      'الملكية: whose car = العربية بتاعته.'
    ],
    voc: [
      'save up = تجمّع فلوس.',
      'close down = المحل قفل خلاص.',
      'do a favour = تعمل معروف لحد.',
      'so + صفة + that.',
      'give up = تبطل حاجة.',
      'run out of = الحاجة تخلص منك.'
    ],
    lis: [
      'اللي قاله: أيام الأسبوع الكميا بتقفل ٩.',
      'الجمعة بتقفل ٥.',
      'تاني شارع على الشمال، والباب الأزرق جنب الفرن.'
    ]
  };
  var LET = ['أ', 'ب', 'ج', 'د'];

  function css() {
    if (document.getElementById('dqcss')) return;
    var s = document.createElement('style');
    s.id = 'dqcss';
    s.textContent = [
      '.qq{font-weight:600;margin:0 0 8px;line-height:1.5}',
      '.dopts{display:flex;flex-direction:column;gap:8px;margin:0 0 6px}',
      '.dopt{display:flex;align-items:center;gap:10px;text-align:start;width:100%;padding:11px 12px;border-radius:12px;font:inherit;font-size:15px;line-height:1.4}',
      '.dopt .lt{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#243029;border:1px solid #38493c;font-size:12px;flex:0 0 auto}',
      '.dopt.ok{background:#20301f!important;border-color:#5f8a58!important;color:#dff0d8!important;-webkit-text-fill-color:#dff0d8!important}',
      '.dopt.no{background:#33262a!important;border-color:#8a5f5f!important;color:#f0d8d8!important;-webkit-text-fill-color:#f0d8d8!important}',
      '.dopt.dim{opacity:.5}',
      '.dfb{margin-top:8px;font-size:13px;line-height:1.7;padding:8px 10px;border-radius:10px;background:#131b17;border:1px solid #26332b}',
      '.dfb.ok{color:#b9d6b0}',
      '.dfb.no{color:#e2b7ab}',
      '.dprog{font-size:13px;color:#a9b8a4;margin:0 0 8px}',
      '.dqfull{width:100%!important;display:block}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function qBlock(kind, set, ans, i) {
    var q = set.q[i], picked = ans[i], done = typeof picked === 'number';
    var opts = q.a.map(function (o, j) {
      var cls = 'btn sec dopt', mark = '';
      if (done) {
        if (j === q.c) { cls = 'btn dopt ok'; mark = ' ✓'; }
        else if (j === picked) { cls = 'btn dopt no'; mark = ' ✗'; }
        else { cls = 'btn sec dopt dim'; }
      }
      return '<button class="' + cls + '" data-pdq="1" data-s="' + kind + '" data-i="' + i + '" data-j="' + j + '"' + (done ? ' disabled' : '') + '>' +
        '<span class="lt">' + (LET[j] || (j + 1)) + '</span><span>' + esc(o) + mark + '</span></button>';
    }).join('');
    var fb = '';
    if (done) {
      var ok = picked === q.c;
      var why = (EXP[kind] && EXP[kind][i]) ? ' · ' + EXP[kind][i] : '';
      fb = '<div class="dfb ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'صح ✓' : 'غلط ✗') +
        ' — الإجابة الصح: <b>' + esc(q.a[q.c]) + '</b>' + why + '</div>';
    }
    return '<div class="pst"><div class="qq">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
      '<div class="dopts">' + opts + '</div>' + fb + '</div>';
  }

  function count(set, ans) {
    var n = 0;
    set.q.forEach(function (q, i) { if (ans && typeof ans[i] === 'number') n++; });
    return n;
  }

  window.pDiag = function () {
    css();
    var P = pState(), d = P.dg;
    if (d.st === 'intro') return '<div class="card"><div class="row"><b>تشخيص الأسبوع الأول</b><span class="chip">~٤٥ دقيقة</span></div>' +
      '<div class="mut">٦ مهارات: استماع، قراية، جرامر، كتابة، كلام، مفردات. كل مهارة بتطلع قوية أو ضعيفة، وأي مهارة ضعيفة بتتحول لوحدة إصلاح في المسار.</div>' +
      '<div class="mut">كل سؤال باختيارات، والصح مستخبي لحد ما تجاوب.</div>' +
      '<div class="chips"><button class="btn" data-pact="pds">ابدأ التشخيص</button></div></div>';
    var idx = P_SKILLS.findIndex(function (s) { return s[0] === d.st; });
    var head = '<div class="mut" style="margin:0 4px 6px">مهارة ' + (idx + 1) + ' من ٦ · ' + P_SKILLS[idx][1] + '</div>';
    var ans = d.ans[d.st] || {};

    if (d.st === 'read' || d.st === 'gram' || d.st === 'voc') {
      var set = d.st === 'read' ? PD_RD : d.st === 'gram' ? PD_GR : PD_VC;
      var intro = d.st === 'read' ? '<div class="big">' + esc(PD_RD.t) + '</div><div class="rdtext">' + PD_RD.x.map(function (p) { return '<p class="en">' + esc(p) + '</p>'; }).join('') + '</div>' : '';
      var qs = set.q.map(function (q, i) { return qBlock(d.st, set, ans, i); }).join('');
      return head + '<div class="card">' + intro +
        '<div class="dprog">جاوبت ' + count(set, ans) + ' من ' + set.q.length + '</div>' + qs +
        '<div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>';
    }

    if (d.st === 'lis') {
      var ls = PD_LS, lans = d.ans.lis || {};
      var lqs = ls.q.map(function (q, i) { return qBlock('lis', ls, lans, i); }).join('');
      return head + '<div class="card"><div class="mut">هتسمع جملتين مرة واحدة. مفيش نص مكتوب — اسمع وجاوب.</div>' +
        '<div class="chips"><button class="btn" data-pact="pplay">شغّل الجملتين</button></div>' +
        '<div class="dprog">جاوبت ' + count(ls, lans) + ' من ' + ls.q.length + '</div>' + lqs +
        '<div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>';
    }

    if (d.st === 'wr') return head + '<div class="card"><div class="mut">' + esc(PD_WR.p) + '</div>' +
      '<form id="pWForm"><textarea name="tx" rows="8" class="ta" placeholder="اكتب هنا بالإنجليزي...">' + esc(d.tx || '') + '</textarea>' +
      '<div class="chips"><button class="btn" type="submit">احسب وسجّل</button></div></form>' +
      (d.words !== undefined ? '<div class="note">اتسجل: ' + d.words + ' كلمة' + (d.words < 50 ? ' — قليل، بس ممكن تكمل' : '') + '</div>' : '') +
      '<div class="chips"><button class="btn" data-pact="pnext">التالي</button></div></div>';

    if (d.st === 'spk') return head + '<div class="card"><div class="mut">' + esc(PD_SP.p) + '</div>' +
      '<div class="chips"><button class="btn" data-pact="psp">سجلت الـ٦٠ ثانية</button><button class="btn sec" data-pact="pnext">مش هسجل دلوقتي</button></div></div>';

    return '';
  };


  // ===== restart diagnostic =====
  var confirmOn = false;
  function restartBlock() {
    if (confirmOn) {
      return '<div class="dfb">ده هيمسح نتيجتك القديمة وخريطة المهارات، تكمّل؟</div>' +
        '<div class="dopts" style="margin-top:8px"><button class="btn dqfull" data-dqresetgo="1">أيوة، ابدأ من جديد</button>' +
        '<button class="btn sec dqfull" data-dqresetcancel="1">لأ، سيبها</button></div>';
    }
    return '<div class="mut">النتيجة دي مبنية على التشخيص اللي فات. لو مش مظبوطة، اعمله من الأول.</div>' +
      '<div class="chips"><button class="btn sec" data-dqreset="1">أعد التشخيص من الأول</button></div>';
  }

  var _map = window.pMapCard;
  if (typeof _map === 'function') {
    window.pMapCard = function () {
      var out = _map.apply(this, arguments);
      return out + '<div class="card">' + restartBlock() + '</div>';
    };
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-dqreset]')) { confirmOn = true; render(); return; }
    if (e.target.closest('[data-dqresetcancel]')) { confirmOn = false; render(); return; }
    if (e.target.closest('[data-dqresetgo]')) {
      confirmOn = false;
      var P = pState();
      P.dg = { ans: {}, st: 'intro', words: 0, sp: false };
      try { delete P.map; } catch (x) {}
      try { delete P.start; } catch (x) {}
      save(); render(); window.scrollTo(0, 0);
      return;
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pdq]');
    if (!b) return;
    var P = pState(), sk = b.dataset.s, i = +b.dataset.i, j = +b.dataset.j;
    P.dg.ans[sk] = P.dg.ans[sk] || {};
    if (typeof P.dg.ans[sk][i] === 'number') return;
    P.dg.ans[sk][i] = j;
    save(); render();
  });
})();

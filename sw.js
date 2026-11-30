const CACHE = 'eng-v1-8';
const FILES = ['./', './index.html', './style.css', './app.js', './sents/index.js', './sents/air.js', './sents/apol.js', './sents/bank.js', './sents/body.js', './sents/city.js', './sents/clothes.js', './sents/cook.js', './sents/dir.js', './sents/drive.js', './sents/edu2.js', './sents/emerg.js', './sents/feel.js', './sents/food.js', './sents/friends.js', './sents/g_adv.js', './sents/g_art.js', './sents/g_caus.js', './sents/g_comp.js', './sents/g_cond.js', './sents/g_form.js', './sents/g_fut.js', './sents/g_ger.js', './sents/g_idiom.js', './sents/g_inv.js', './sents/g_link.js', './sents/g_modal.js', './sents/g_num.js', './sents/g_part.js', './sents/g_pass.js', './sents/g_past.js', './sents/g_perf.js', './sents/g_prep.js', './sents/g_pres.js', './sents/g_pv.js', './sents/g_ques.js', './sents/g_rel.js', './sents/g_rep.js', './sents/greet.js', './sents/health.js', './sents/help.js', './sents/hist.js', './sents/hobby.js', './sents/home.js', './sents/home2.js', './sents/job.js', './sents/law.js', './sents/love.js', './sents/movie.js', './sents/nature.js', './sents/news.js', './sents/opin.js', './sents/past.js', './sents/pharm.js', './sents/phone.js', './sents/plan.js', './sents/rest.js', './sents/school.js', './sents/sci.js', './sents/shop.js', './sents/shop2.js', './sents/sport.js', './sents/talk.js', './sents/tech.js', './sents/time.js', './sents/travel.js', './sents/weather.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});

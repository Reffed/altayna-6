/* Вариант 6 «От ночи к рассвету»: цвет неба, звёзды, солнце и птицы зависят от прокрутки */
(() => {
  if (document.body.dataset.page !== 'home') return;
  const Q = new URLSearchParams(location.search);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('shot');
  const secs = [...document.querySelectorAll('[data-sky]')];
  const sky = document.createElement('div'); sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = '<canvas class="sky-stars"></canvas><div class="birds">' +
    '<svg viewBox="0 0 40 14"><path d="M2 10 Q10 1 20 9 Q30 1 38 10"/></svg>'.repeat(3) + '</div><div class="sun"></div>';
  document.body.prepend(sky);
  const cv = sky.querySelector('canvas'), sun = sky.querySelector('.sun'), birds = sky.querySelector('.birds');

  // время суток над разделами
  secs.forEach(s => { const t = s.dataset.time, h = s.querySelector('.eyebrow'); if (t && h) h.insertAdjacentHTML('beforebegin', `<div class="time-tag">${t}</div>`); });

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  const cols = secs.map(s => s.dataset.sky.split(','));
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // звёзды на всё небо
  const ctx = cv.getContext('2d'); let W, H, pts = [];
  const size = () => { W = cv.width = innerWidth * devicePixelRatio; H = cv.height = innerHeight * devicePixelRatio;
    pts = Array.from({ length: Math.round(W * H / 7000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .3, p: Math.random() * 6.3, s: Math.random() * .02 + .005 })); };
  size(); addEventListener('resize', size);
  let starA = 1;
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    if (starA > 0.01) for (const s of pts) { s.p += s.s; ctx.globalAlpha = starA * (.3 + .7 * Math.abs(Math.sin(s.p))); ctx.fillStyle = '#FFF6DA'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * devicePixelRatio, 0, 6.3); ctx.fill(); }
    if (!still) requestAnimationFrame(frame);
  };

  const upd = () => {
    const mid = scrollY + innerHeight / 2;
    const tops = secs.map(s => s.getBoundingClientRect().top + scrollY);
    let i = 0; for (let k = 0; k < tops.length; k++) if (tops[k] <= mid) i = k;
    const h = secs[i].offsetHeight, f = (mid - tops[i]) / h, k = ss(.5, 1, f), j = Math.min(i + 1, secs.length - 1);
    const top = mix(cols[i][0], cols[j][0], k), bot = mix(cols[i][1], cols[j][1], k);
    sky.style.background = `linear-gradient(180deg, ${top}, ${bot})`;
    const p = (i + Math.min(1, Math.max(0, f))) / (secs.length - 1); // 0 — полночь, 1 — день
    starA = 1 - ss(.3, .5, p);
    cv.style.opacity = starA;
    const rise = ss(.34, .78, p);
    sun.style.opacity = ss(.3, .4, p);
    sun.style.transform = `translateY(${(1 - rise) * innerHeight * .95 + innerHeight * .1}px) scale(${1.25 - rise * .4})`;
    sun.style.setProperty('--sun-edge', mix('#FF7A59', '#FFD27A', rise));
    birds.style.opacity = ss(.55, .65, p);
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; upd(); }); } }, { passive: true });
  addEventListener('resize', upd);
  upd(); frame();
})();

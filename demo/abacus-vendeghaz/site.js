/* Abacus demó: mozgás, évszakváltó, ragadós gomb, képnagyító és foglaltsági naptár. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.remove('no-js'); root.classList.add('js-on');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Görgetésre előtűnő elemek */
  const targets = document.querySelectorAll('.sec-head, .season, .well, .timeline li, .split > *, .gallery .ph, .cal-wrap, .dist, .qa, #foglalas .two > *');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t, i) => { t.classList.add('reveal'); t.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(t); });
  }

  /* Évszakváltó */
  const season = document.querySelector('[data-season]');
  if (season) season.querySelectorAll('[data-season-btn]').forEach(b => b.addEventListener('click', () => {
    season.dataset.season = b.dataset.seasonBtn;
    season.querySelectorAll('[data-season-btn]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  }));

  /* Ragadós foglalás gomb: a hero után jelenik meg, a foglalásnál eltűnik */
  const sticky = document.querySelector('[data-sticky]');
  const hero = document.querySelector('.hero');
  const booking = document.getElementById('foglalas');
  if (sticky && hero && booking) {
    const upd = () => {
      const pastHero = hero.getBoundingClientRect().bottom < 0;
      const atBooking = booking.getBoundingClientRect().top < innerHeight * .8;
      sticky.classList.toggle('is-on', pastHero && !atBooking);
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
})();

(() => {
  'use strict';

  /* ---------- Képnagyító ---------- */
  const lb = document.querySelector('[data-lb]');
  const lbImg = document.querySelector('[data-lb-img]');
  const lbCap = document.querySelector('[data-lb-cap]');
  const shots = [...document.querySelectorAll('[data-open]')];
  const order = [...new Set(shots.map(b => b.dataset.open))];
  const alts = {};
  shots.forEach(b => { alts[b.dataset.open] = alts[b.dataset.open] || b.querySelector('img').alt; });
  let cur = 0, lastFocus = null;

  const show = i => {
    cur = (i + order.length) % order.length;
    const key = order[cur];
    lbImg.src = `img/${key}.webp`;
    lbImg.alt = alts[key];
    lbCap.textContent = `${alts[key]} (${cur + 1} / ${order.length})`;
  };
  const open = key => { lastFocus = document.activeElement; show(order.indexOf(key)); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('[data-lb-close]').focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };

  shots.forEach(b => b.addEventListener('click', () => open(b.dataset.open)));
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(cur - 1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });

  /* ---------- Naptár ---------- */
  const cal = document.querySelector('[data-cal]');
  const out = document.querySelector('[data-cal-out]');
  if (!cal) return;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let offset = 0, from = null, to = null;
  const MONTHS = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  const DOW = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nice = d => `${MONTHS[d.getMonth()]} ${d.getDate()}.`;

  // Mintafoglaltság: hétvégék és néhány hosszabb blokk, determinisztikusan.
  const busy = d => {
    const n = Math.floor(d.getTime() / 864e5);
    const summer = d.getMonth() >= 5 && d.getMonth() <= 7;
    if (summer) return (n % 11) < 7;
    if (d.getDay() === 5 || d.getDay() === 6) return (n % 3) !== 0;
    return (n % 17) < 3;
  };
  // Éles mód: ha a mappában van foglaltsag.json (["2027-01-02", ...]), azt használjuk a mintaadat helyett.
  let real = null;
  fetch('foglaltsag.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
    if (j && Array.isArray(j.foglalt)) { real = new Set(j.foglalt); render(); }
  }).catch(() => {});
  const sample = busy;
  const isBusy = d => real ? real.has(iso(d)) : sample(d);
  const rangeFree = (a, b) => { for (let d = new Date(a); d < b; d.setDate(d.getDate() + 1)) if (isBusy(d)) return false; return true; };

  const render = () => {
    cal.innerHTML = '';
    for (let m = 0; m < 2; m++) {
      const first = new Date(today.getFullYear(), today.getMonth() + offset + m, 1);
      const box = document.createElement('div'); box.className = 'month';
      const h = document.createElement('h3'); h.textContent = `${first.getFullYear()}. ${MONTHS[first.getMonth()]}`; box.append(h);
      const grid = document.createElement('div'); grid.className = 'days';
      DOW.forEach(x => { const s = document.createElement('span'); s.className = 'dow'; s.textContent = x; grid.append(s); });
      const lead = (first.getDay() + 6) % 7;
      for (let i = 0; i < lead; i++) grid.append(document.createElement('span'));
      const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (let dd = 1; dd <= days; dd++) {
        const d = new Date(first.getFullYear(), first.getMonth(), dd);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'day'; b.textContent = dd;
        const past = d < today, bz = !past && isBusy(d);
        if (past) { b.classList.add('past'); b.disabled = true; }
        else if (bz) { b.classList.add('busy'); b.disabled = true; b.setAttribute('aria-label', `${nice(d)} foglalt`); }
        else b.setAttribute('aria-label', `${nice(d)} szabad`);
        if (from && iso(d) === iso(from)) b.classList.add('sel');
        if (to && iso(d) === iso(to)) b.classList.add('sel');
        if (from && to && d > from && d < to) b.classList.add('in');
        b.addEventListener('click', () => pick(d));
        grid.append(b);
      }
      box.append(grid); cal.append(box);
    }
  };

  const fill = () => {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set('f-erk', iso(from)); set('f-tav', iso(to)); set('q-erk', iso(from)); set('q-tav', iso(to));
  };

  const pick = d => {
    if (!from || to || d <= from) { from = d; to = null; out.textContent = `Érkezés: ${nice(d)} – most válaszd ki a távozás napját.`; }
    else if (!rangeFree(from, d)) { out.textContent = 'Ebben az időszakban van foglalt nap. Válassz másik távozási napot, vagy kezdd újra.'; }
    else {
      to = d;
      const nights = Math.round((to - from) / 864e5);
      out.innerHTML = '';
      out.append(`${nice(from)} – ${nice(to)}, ${nights} éjszaka szabad. `);
      const a = document.createElement('a'); a.href = '#foglalas'; a.textContent = 'Foglalási kérés ezekre a napokra'; out.append(a);
      fill();
    }
    render();
  };

  document.querySelector('[data-cal-prev]').addEventListener('click', () => { if (offset > 0) { offset--; render(); } });
  document.querySelector('[data-cal-next]').addEventListener('click', () => { if (offset < 10) { offset++; render(); } });
  render();
})();

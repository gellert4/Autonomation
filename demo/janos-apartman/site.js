/* János Apartman demó: napszakváltó, magyar/német nyelv, naptár árszámítással, foglalási kérés mintája, képnagyító. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NIGHT = 36000, TAX = 650, MIN = 3, MAX = 5;
  let lang = 'hu';
  const T = {
    hu: {
      months: ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'],
      dow: ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'], title: (y, m) => `${y}. ${m}`, day: (m, d) => `${m} ${d}.`, free: 'szabad', busy: 'foglalt',
      start: 'Válassza ki az érkezés napját a naptárban.', end: d => `Érkezés: ${d} Most válassza ki a távozás napját.`,
      min: 'Legalább három éjszakára lehet foglalni. Válasszon későbbi távozást.', clash: 'A két nap között van foglalt éjszaka. Válasszon másik távozási napot.',
      range: (a, b) => `${a} – ${b}`, nights: n => `${n} éjszaka`, over: 'Az apartman összesen legfeljebb öt főt tud fogadni.', dates: 'A távozás legalább három éjszakával az érkezés után legyen.',
      fill: 'Kérjük, töltse ki a dátumokat, a nevet és az e-mail-címet.',
      mail: v => `Tárgy: Új foglalási kérés, ${v.a} – ${v.b}\n\nNév: ${v.name}\nE-mail: ${v.email}\nVendégek: ${v.ad} felnőtt, ${v.ch} 18 év alatti\nÉjszakák: ${v.n}\nSzállásdíj: ${v.room}\nIdegenforgalmi adó: ${v.tax}\nÖsszesen: ${v.sum}${v.msg ? `\nÜzenet: ${v.msg}` : ''}`
    },
    de: {
      months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      dow: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], title: (y, m) => `${m} ${y}`, day: (m, d) => `${d}. ${m}`, free: 'frei', busy: 'belegt',
      start: 'Wählen Sie den Anreisetag im Kalender.', end: d => `Anreise: ${d}. Wählen Sie jetzt den Abreisetag.`,
      min: 'Mindestaufenthalt: drei Nächte. Wählen Sie eine spätere Abreise.', clash: 'Dazwischen ist eine Nacht belegt. Wählen Sie einen anderen Abreisetag.',
      range: (a, b) => `${a} – ${b}`, nights: n => `${n} Nächte`, over: 'Die Wohnung bietet Platz für insgesamt höchstens fünf Personen.', dates: 'Die Abreise muss mindestens drei Nächte nach der Anreise liegen.',
      fill: 'Bitte geben Sie Reisedaten, Name und E-Mail-Adresse an.',
      mail: v => `Betreff: Neue Buchungsanfrage, ${v.a} – ${v.b}\n\nName: ${v.name}\nE-Mail: ${v.email}\nGäste: ${v.ad} Erwachsene, ${v.ch} unter 18\nNächte: ${v.n}\nUnterkunft: ${v.room}\nKurtaxe: ${v.tax}\nGesamt: ${v.sum}${v.msg ? `\nNachricht: ${v.msg}` : ''}`
    }
  };
  const L = () => T[lang];
  const ft = n => String(n).replace(/\B(?=(\d{3})+$)/g, lang === 'de' ? '.' : '\u00a0') + '\u00a0Ft';

  /* Napszak: alapból a látogató órája szerint */
  const hero = $('.hero');
  const setTime = t => { hero.dataset.ido = t; $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t))); };
  $$('[data-t]').forEach(b => b.addEventListener('click', () => setTime(b.dataset.t)));
  const h = new Date().getHours(); setTime(h >= 5 && h < 10 ? 'reggel' : h >= 10 && h < 17 ? 'delutan' : 'este');

  /* Naptár */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = d => L().day(L().months[d.getMonth()], d.getDate());
  const diff = (a, b) => Math.round((b - a) / 864e5);
  // Mintafoglaltság: nyáron sűrűbb, máskor néhány hosszú hétvége.
  const busy = d => { const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), m = d.getMonth(); return m >= 5 && m <= 7 ? n % 13 < 6 : m === 0 || m === 1 || m === 10 || m === 11 ? n % 29 < 3 : n % 19 < 4; };
  const clash = (a, b) => { for (const d = new Date(a); d < b; d.setDate(d.getDate() + 1)) if (busy(d)) return true; return false; };
  let off = 0, from = null, to = null, guests = 2, note = '';
  const cal = $('[data-cal]'), hint = $('[data-hint]');
  const price = (n, g) => ({ room: n * NIGHT, tax: n * g * TAX, sum: n * NIGHT + n * g * TAX });

  const draw = () => {
    cal.textContent = '';
    for (let k = 0; k < 2; k++) {
      const f = new Date(today.getFullYear(), today.getMonth() + off + k, 1), box = document.createElement('div'); box.className = 'month';
      const t = document.createElement('h3'); t.textContent = L().title(f.getFullYear(), L().months[f.getMonth()]);
      const g = document.createElement('div'); g.className = 'days';
      L().dow.forEach(x => { const s = document.createElement('span'); s.className = 'dow'; s.textContent = x; g.append(s); });
      for (let i = 0; i < (f.getDay() + 6) % 7; i++) g.append(document.createElement('span'));
      const len = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= len; i++) {
        const d = new Date(f.getFullYear(), f.getMonth(), i), b = document.createElement('button'), past = d < today, bz = !past && busy(d);
        // Foglalt nap délelőttjén még el lehet utazni, ezért távozásnak választható.
        const asOut = bz && from && !to && d > from && !clash(from, d);
        b.type = 'button'; b.className = 'day'; b.textContent = i; b.dataset.d = iso(d);
        if (past) b.classList.add('past'); else if (bz) b.classList.add('busy');
        b.disabled = past || (bz && !asOut);
        if (!past) b.setAttribute('aria-label', `${nice(d)}, ${bz ? L().busy : L().free}`);
        if ((from && +d === +from) || (to && +d === +to)) { b.classList.remove('busy'); b.classList.add('sel'); }
        if (from && to && d > from && d < to) b.classList.add('in');
        g.append(b);
      }
      box.append(t, g); cal.append(box);
    }
    $('[data-prev]').disabled = off === 0; $('[data-next]').disabled = off >= 11;
    const ok = from && to; $('[data-bill]').hidden = !ok; $('[data-go]').hidden = !ok;
    $('[data-guests]').textContent = guests;
    hint.textContent = note ? L()[note] : ok ? L().range(nice(from), nice(to)) : from ? L().end(nice(from)) : L().start;
    if (ok) { const n = diff(from, to), p = price(n, guests); $('[data-nights]').textContent = L().nights(n); $('[data-room]').textContent = ft(p.room); $('[data-tax]').textContent = ft(p.tax); $('[data-sum]').textContent = ft(p.sum); }
  };
  cal.addEventListener('click', e => {
    const b = e.target.closest('.day'); if (!b || b.disabled) return;
    const d = parse(b.dataset.d); note = '';
    if (!from || to || d <= from) { from = d; to = null; }
    else if (diff(from, d) < MIN) note = 'min';
    else if (clash(from, d)) note = 'clash';
    else { to = d; $('#f-erk').value = iso(from); $('#f-tav').value = iso(to); $('#f-fel').value = guests; }
    draw(); const again = $(`[data-d="${b.dataset.d}"]`); if (again) again.focus({ preventScroll: true });
  });
  $('[data-prev]').addEventListener('click', () => { off--; draw(); });
  $('[data-next]').addEventListener('click', () => { off++; draw(); });
  const setG = n => { guests = Math.min(MAX, Math.max(1, n)); $('#f-fel').value = guests; draw(); };
  $('[data-minus]').addEventListener('click', () => setG(guests - 1));
  $('[data-plus]').addEventListener('click', () => setG(guests + 1));

  /* Foglalási kérés: nem küld semmit, megmutatja a szállásadó e-mailjét */
  const form = $('[data-ask]'), err = $('[data-err]'), mail = $('[data-mail]');
  form.addEventListener('submit', e => {
    e.preventDefault(); mail.hidden = true;
    const val = id => $(id).value.trim();
    const a = val('#f-erk') && parse(val('#f-erk')), b = val('#f-tav') && parse(val('#f-tav')), ad = +val('#f-fel'), ch = +val('#f-gy');
    const bad = !a || !b || !val('#f-nev') || !$('#f-em').checkValidity() ? 'fill' : a < today || diff(a, b) < MIN ? 'dates' : clash(a, b) ? 'clash' : !(ad >= 1) || ch < 0 || ad + ch > MAX ? 'over' : '';
    err.hidden = !bad; if (bad) { err.textContent = L()[bad]; return; }
    const n = diff(a, b), p = price(n, ad);
    $('[data-mailtext]').textContent = L().mail({ a: nice(a), b: nice(b), n, ad, ch, name: val('#f-nev'), email: val('#f-em'), msg: val('#f-uz'), room: ft(p.room), tax: ft(p.tax), sum: ft(p.sum) });
    mail.hidden = false; mail.focus();
  });

  /* Nyelv */
  const tr = $$('[data-de]'), alts = $$('[data-de-alt]');
  tr.forEach(el => { el._hu = el.innerHTML; }); alts.forEach(el => { el._hu = el.alt; });
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; document.documentElement.lang = lang;
    tr.forEach(el => { el.innerHTML = lang === 'de' ? el.dataset.de : el._hu; }); alts.forEach(el => { el.alt = lang === 'de' ? el.dataset.deAlt : el._hu; });
    $$('[data-lang]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    mail.hidden = true; err.hidden = true; draw();
  }));
  draw();

  /* Képnagyító */
  const lb = $('[data-lb]'), li = $('img', lb), lc = $('figcaption', lb), shots = $$('[data-open]'); let cur = 0, last = null;
  const show = i => { cur = (i + shots.length) % shots.length; const im = $('img', shots[cur]); li.src = im.src; li.alt = im.alt; lc.textContent = im.alt; };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
  shots.forEach((s, i) => s.addEventListener('click', () => { last = s; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-x').focus(); }));
  $('.lb-x').addEventListener('click', close); $('.lb-p').addEventListener('click', () => show(cur - 1)); $('.lb-n').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'Tab') { const f = $$('button', lb), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
})();

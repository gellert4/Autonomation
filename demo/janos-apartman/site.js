/* János Apartman demó: napszakváltó, magyar/német nyelv, időpontválasztó árszámítással, foglalási kérés és visszaigazolás mintája, képnagyító. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NIGHT = 36000, TAX = 650, MIN = 3, MAX = 5;
  let lang = 'hu';
  const T = {
    hu: {
      months: ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'],
      dow: ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'], title: (y, m) => `${y}. ${m}`, day: (m, d) => `${m} ${d}.`,
      start: 'Válassza ki az érkezés napját a naptárban.', end: d => `Érkezés: ${d} Most válassza ki a távozás napját.`,
      min: 'Legalább három éjszakára lehet foglalni. Válasszon későbbi távozást.',
      range: (a, b) => `${a} – ${b}`, nights: n => `${n} éjszaka`, over: 'Az apartman összesen legfeljebb öt főt tud fogadni.', dates: 'A távozás legalább három éjszakával az érkezés után legyen.',
      fill: 'Kérjük, töltse ki a dátumokat, a nevet és az e-mail-címet.',
      total: (n, x) => `${n} éjszaka, idegenforgalmi adóval együtt ${x}`,
      auto: v => `Tárgy: Megkaptuk a kérését\n\nKedves ${v.name}!\n\nKöszönjük, megkaptuk a kérését: ${v.a} – ${v.b}, ${v.n} éjszaka, várhatóan ${v.sum}.\n\n24 órán belül megírjuk, hogy szabad-e az apartman. Ez még nem végleges foglalás.\n\nJános Apartman, Csopak`,
      yes: v => `Tárgy: Szabad az apartman\n\nKedves ${v.name}!\n\nÖrömmel várjuk Önöket: ${v.a} – ${v.b}, ${v.n} éjszaka, összesen ${v.sum}.\n\nKérdés esetén: +36 30 544 2270\n\nJános Apartman, Csopak`,
      no: v => `Tárgy: Másik időpontot ajánlunk\n\nKedves ${v.name}!\n\nA kért napokon sajnos már foglalt az apartman. Helyette ezt tudjuk ajánlani: ${v.a2} – ${v.b2}, ${v.n} éjszaka, összesen ${v.sum}.\n\nHa megfelel, kérjük, válaszoljon erre az e-mailre.\n\nJános Apartman, Csopak`
    },
    de: {
      months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      dow: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], title: (y, m) => `${m} ${y}`, day: (m, d) => `${d}. ${m}`,
      start: 'Wählen Sie den Anreisetag im Kalender.', end: d => `Anreise: ${d}. Wählen Sie jetzt den Abreisetag.`,
      min: 'Mindestaufenthalt: drei Nächte. Wählen Sie eine spätere Abreise.',
      range: (a, b) => `${a} – ${b}`, nights: n => `${n} Nächte`, over: 'Die Wohnung bietet Platz für insgesamt höchstens fünf Personen.', dates: 'Die Abreise muss mindestens drei Nächte nach der Anreise liegen.',
      fill: 'Bitte geben Sie Reisedaten, Name und E-Mail-Adresse an.',
      total: (n, x) => `${n} Nächte, inklusive Kurtaxe ${x}`,
      auto: v => `Betreff: Ihre Anfrage ist angekommen\n\nGuten Tag ${v.name},\n\nvielen Dank für Ihre Anfrage: ${v.a} – ${v.b}, ${v.n} Nächte, voraussichtlich ${v.sum}.\n\nInnerhalb von 24 Stunden schreiben wir Ihnen, ob die Wohnung frei ist. Dies ist noch keine feste Buchung.\n\nJános Apartman, Csopak`,
      yes: v => `Betreff: Die Wohnung ist frei\n\nGuten Tag ${v.name},\n\nwir freuen uns auf Sie: ${v.a} – ${v.b}, ${v.n} Nächte, insgesamt ${v.sum}.\n\nBei Fragen: +36 30 544 2270\n\nJános Apartman, Csopak`,
      no: v => `Betreff: Ein anderer Termin für Sie\n\nGuten Tag ${v.name},\n\nan den gewünschten Tagen ist die Wohnung leider schon belegt. Wir können Ihnen stattdessen anbieten: ${v.a2} – ${v.b2}, ${v.n} Nächte, insgesamt ${v.sum}.\n\nWenn Ihnen der Termin passt, antworten Sie bitte auf diese E-Mail.\n\nJános Apartman, Csopak`
    }
  };
  const L = () => T[lang];
  const ft = (n, l = lang) => String(n).replace(/\B(?=(\d{3})+$)/g, l === 'de' ? '.' : '\u00a0') + '\u00a0Ft';

  /* Napszak: alapból a látogató órája szerint */
  const hero = $('.hero');
  const setTime = t => { hero.dataset.ido = t; $$('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t))); };
  $$('[data-t]').forEach(b => b.addEventListener('click', () => setTime(b.dataset.t)));
  const h = new Date().getHours(); setTime(h >= 5 && h < 10 ? 'reggel' : h >= 10 && h < 17 ? 'delutan' : 'este');

  /* Naptár */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const nice = (d, l = L()) => l.day(l.months[d.getMonth()], d.getDate());
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diff = (a, b) => Math.round((b - a) / 864e5);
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
        const d = new Date(f.getFullYear(), f.getMonth(), i), b = document.createElement('button'), past = d < today;
        b.type = 'button'; b.className = 'day'; b.textContent = i; b.dataset.d = iso(d);
        if (past) b.classList.add('past');
        b.disabled = past; b.setAttribute('aria-label', nice(d));
        if ((from && +d === +from) || (to && +d === +to)) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); }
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
    else { to = d; $('#f-erk').value = iso(from); $('#f-tav').value = iso(to); $('#f-fel').value = guests; total(); }
    draw(); const again = $(`[data-d="${b.dataset.d}"]`); if (again) again.focus({ preventScroll: true });
  });
  $('[data-prev]').addEventListener('click', () => { off--; draw(); });
  $('[data-next]').addEventListener('click', () => { off++; draw(); });
  const setG = n => { guests = Math.min(MAX, Math.max(1, n)); $('#f-fel').value = guests; draw(); total(); };
  $('[data-minus]').addEventListener('click', () => setG(guests - 1));
  $('[data-plus]').addEventListener('click', () => setG(guests + 1));

  /* Foglalási kérés: nem küld semmit, végigmutatja a kérés és a visszaigazolás útját */
  const form = $('[data-ask]'), err = $('[data-err]'), flow = $('[data-flow]'), sumLine = $('[data-total]');
  let req = null, answer = '';
  const val = id => $(id).value.trim();
  const read = () => ({ a: val('#f-erk') && parse(val('#f-erk')), b: val('#f-tav') && parse(val('#f-tav')), ad: +val('#f-fel'), ch: +val('#f-gy') });
  const okDates = v => v.a && v.b && v.a >= today && diff(v.a, v.b) >= MIN;
  const okGuests = v => Number.isInteger(v.ad) && Number.isInteger(v.ch) && v.ad >= 1 && v.ch >= 0 && v.ad + v.ch <= MAX;
  const total = () => { const v = read(), ok = okDates(v) && okGuests(v); sumLine.hidden = !ok; if (ok) { const n = diff(v.a, v.b); sumLine.textContent = L().total(n, ft(price(n, v.ad).sum)); } };
  $('#f-erk').min = iso(today); $('#f-tav').min = iso(add(today, MIN));
  // Az űrlapon átírt dátum és létszám a naptárban is megjelenik.
  ['#f-erk', '#f-tav', '#f-fel', '#f-gy'].forEach(id => $(id).addEventListener('change', () => {
    const v = read(); $('#f-tav').min = iso(add(v.a && v.a >= today ? v.a : today, MIN));
    if (okDates(v)) { from = v.a; to = v.b; note = ''; }
    if (v.ad >= 1 && v.ad <= MAX) guests = v.ad;
    draw(); total();
  }));

  const showFlow = () => {
    if (!req) return;
    const { a, b, ad, ch, name, email, msg } = req, n = diff(a, b), p = price(n, ad), hu = T.hu;
    const v = { name, n, a: nice(a), b: nice(b), a2: nice(add(a, 7)), b2: nice(add(b, 7)), sum: ft(p.sum) };
    const dates = `${nice(a, hu)} – ${nice(b, hu)}`, who = `${ad} felnőtt${ch ? `, ${ch} gyerek` : ''}`, sumHu = ft(p.sum, 'hu');
    $('[data-auto]').textContent = L().auto(v);
    $('[data-owner]').textContent = `Tárgy: Új kérés, ${dates}\n\nNév: ${name}\nE-mail: ${email}\nNyelv: ${lang === 'de' ? 'német' : 'magyar'}\nVendégek: ${who}\nÉjszakák: ${n}\nSzállásdíj: ${ft(p.room, 'hu')}\nIdegenforgalmi adó: ${ft(p.tax, 'hu')}\nÖsszesen: ${sumHu}${msg ? `\nÜzenet: ${msg}` : ''}`;
    $('[data-yes]').setAttribute('aria-pressed', String(answer === 'yes')); $('[data-no]').setAttribute('aria-pressed', String(answer === 'no'));
    $('[data-wait]').hidden = !!answer; $('[data-reply]').hidden = !answer; $('[data-reply]').textContent = answer ? L()[answer](v) : '';
    const row = $('[data-row]'); row.textContent = '';
    [name, nice(a, hu), nice(b, hu), who, sumHu, answer === 'yes' ? 'Visszaigazolva' : answer === 'no' ? 'Másik időpont ajánlva' : 'Válaszra vár'].forEach(x => { const c = document.createElement('td'); c.textContent = x; row.append(c); });
  };
  form.addEventListener('submit', e => {
    e.preventDefault(); flow.hidden = true; req = null;
    const v = read(), bad = !v.a || !v.b || !val('#f-nev') || !val('#f-em') || !$('#f-em').checkValidity() ? 'fill' : !okDates(v) ? 'dates' : !okGuests(v) ? 'over' : '';
    err.hidden = !bad; if (bad) { err.textContent = L()[bad]; return; }
    req = { ...v, name: val('#f-nev'), email: val('#f-em'), msg: val('#f-uz') }; answer = '';
    showFlow(); flow.hidden = false; flow.focus({ preventScroll: true }); flow.scrollIntoView();
  });
  const decide = x => { answer = x; showFlow(); };
  $('[data-yes]').addEventListener('click', () => decide('yes'));
  $('[data-no]').addEventListener('click', () => decide('no'));

  /* Nyelv */
  const tr = $$('[data-de]'), alts = $$('[data-de-alt]');
  tr.forEach(el => { el._hu = el.innerHTML; }); alts.forEach(el => { el._hu = el.alt; });
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; document.documentElement.lang = lang;
    tr.forEach(el => { el.innerHTML = lang === 'de' ? el.dataset.de : el._hu; }); alts.forEach(el => { el.alt = lang === 'de' ? el.dataset.deAlt : el._hu; });
    $$('[data-lang]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    err.hidden = true; draw(); total(); showFlow();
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

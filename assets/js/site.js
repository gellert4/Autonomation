/* VEYRO – vanilla JS, nincs függőség. Minden rész önállóan hibatűrő. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const safe = (name, fn) => { try { fn(); } catch (err) { console.warn(`VEYRO: ${name} kihagyva`, err); } };

  /* Év a láblécben */
  safe('year', () => { const y = $('#year'); if (y) y.textContent = String(new Date().getFullYear()); });

  /* Fejléc árnyék és mobilmenü */
  safe('header', () => {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const nav = $('#site-nav');
    const label = toggle ? $('span', toggle) : null;
    const setOpen = open => {
      if (!nav || !toggle) return;
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Bezárás' : 'Menü';
    };
    toggle?.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    nav?.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { header?.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  });

  /* Görgetésre haladó folyamat (rögzített vizuál + lépések) */
  safe('flow', () => {
    const stage = $('.flow-stage');
    const steps = $$('.flow-step');
    const progress = $$('.flow-progress li');
    const layers = $$('.flow-stage .mock');
    if (!stage || !steps.length) return;
    let current = -1;

    const render = step => {
      if (step === current) return;
      current = step;
      stage.dataset.step = String(step);
      const shown = Math.max(step, 1); // a weboldal-réteg már az első lépés előtt látszik
      layers.forEach(layer => {
        const n = Number(layer.dataset.layer);
        layer.classList.toggle('is-on', n === shown);
        layer.classList.toggle('is-past', n < shown);
      });
      steps.forEach(el => el.classList.toggle('is-current', Number(el.dataset.step) === step));
      progress.forEach((li, i) => {
        li.classList.toggle('is-current', i + 1 === step);
        li.classList.toggle('is-past', i + 1 < step);
      });
    };

    // A lépésváltást egy vízszintes „vonal” jelzi a nézetben: ami épp átlépi, az az aktív lépés.
    // Az IntersectionObserver aszinkron, így görgetés közben nincs kényszerített layout.
    let observer = null;
    const desktop = window.matchMedia('(min-width: 960px)');
    const build = () => {
      observer?.disconnect();
      // Százalékos rootMargin: nem kell méretet olvasni, így betöltéskor sincs kényszerített layout.
      const pct = desktop.matches ? 55 : 75;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const n = Number(entry.target.dataset.step);
          if (entry.isIntersecting) render(n);
          else if (n === 1 && entry.rootBounds && entry.boundingClientRect.top > entry.rootBounds.top) render(0);
        }
      }, { rootMargin: `-${pct}% 0px -${99 - pct}% 0px`, threshold: 0 });
      steps.forEach(el => observer.observe(el));
    };
    desktop.addEventListener('change', build);
    render(0);
    if ('IntersectionObserver' in window) build();
    else render(5);
  });

  /* Horgonyok: a content-visibility miatt a még nem kirajzolt szekciók becsült magasságúak,
     ezért a görgetés végén egyszer pontosítjuk a célpozíciót. */
  safe('anchors', () => {
    const settle = target => {
      let tries = 0;
      const fix = () => {
        const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const delta = target.getBoundingClientRect().top - offset;
        if (Math.abs(delta) > 4 && tries++ < 3) {
          window.scrollBy({ top: delta, behavior: 'instant' });
          requestAnimationFrame(fix);
        }
      };
      const onEnd = () => { window.removeEventListener('scrollend', onEnd); fix(); };
      if ('onscrollend' in window) window.addEventListener('scrollend', onEnd);
      else setTimeout(fix, 900);
    };
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.getAttribute('href').length < 2) return;
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (target) settle(target);
    });
  });

  /* Időkalkulátor */
  safe('calc', () => {
    const hours = $('#calc-hours');
    const rate = $('#calc-rate');
    if (!hours || !rate) return;
    const fmt = new Intl.NumberFormat('hu-HU');
    const run = () => {
      const h = Number(hours.value);
      const r = Number(rate.value);
      const monthlyHours = Math.round(h * 0.5 * 4.33);
      $('#calc-hours-out').textContent = `${h} óra`;
      $('#calc-rate-out').textContent = `${fmt.format(r)} Ft`;
      $('#calc-time').textContent = `${monthlyHours} óra`;
      $('#calc-value').textContent = `${fmt.format(Math.round(monthlyHours * r / 1000) * 1000)} Ft`;
    };
    hours.addEventListener('input', run);
    rate.addEventListener('input', run);
    run();
  });

  /* GYIK: egyszerre egy nyitott kérdés */
  safe('faq', () => {
    const items = $$('.faq-list details');
    items.forEach(d => d.addEventListener('toggle', () => {
      if (d.open) items.forEach(o => { if (o !== d) o.open = false; });
    }));
  });

  /* Csomaggomb: előre kiválasztja a szolgáltatást az űrlapon */
  safe('plan-select', () => {
    const select = $('#f-service');
    $$('[data-plan]').forEach(btn => btn.addEventListener('click', () => {
      if (!select) return;
      const wanted = btn.dataset.plan;
      const option = Array.from(select.options).find(o => o.text === wanted);
      if (option) { select.value = option.value; select.dispatchEvent(new Event('change')); }
    }));
  });

  /* Űrlap: érthető hibaüzenetek, fókusz az első hibára, küldés közbeni állapot.
     A mezőnevek, az action és a method nem változnak. JS nélkül a böngésző saját ellenőrzése fut. */
  safe('form', () => {
    const form = $('.lead-form');
    if (!form) return;
    form.setAttribute('novalidate', '');
    const status = $('.form-status', form);
    const textarea = $('#f-problem');
    const counter = $('#f-problem-count');

    const messages = {
      name: el => el.validity.valueMissing ? 'Add meg a neved vagy a cégneved.' : '',
      email: el => el.validity.valueMissing ? 'Add meg az e-mail-címed, erre válaszolok.'
        : (el.validity.typeMismatch ? 'Ez nem tűnik e-mail-címnek. Példa: nev@ceged.hu' : ''),
      service: el => el.validity.valueMissing ? 'Válaszd ki, miben segíthetek.' : '',
      problem: el => el.validity.valueMissing ? 'Írj pár mondatot arról, mi a cél vagy a gond.'
        : (el.validity.tooShort ? `Írj legalább ${el.minLength} karaktert, hogy érdemben tudjak válaszolni.` : ''),
      privacy_consent: el => el.validity.valueMissing ? 'A küldéshez fogadd el az adatkezelési tájékoztatót.' : ''
    };
    const fields = Object.keys(messages).map(name => form.elements.namedItem(name)).filter(Boolean);

    const check = (el, showOk) => {
      const field = el.closest('.field');
      const errorEl = field ? $('.field-error', field) : null;
      // tooShort csak felhasználói bevitelnél jelez, ezért kézzel is ellenőrizzük
      let msg = messages[el.name](el);
      if (!msg && el.minLength > 0 && el.value.trim().length > 0 && el.value.trim().length < el.minLength) {
        msg = `Írj legalább ${el.minLength} karaktert, hogy érdemben tudjak válaszolni.`;
      }
      field?.classList.toggle('has-error', Boolean(msg));
      field?.classList.toggle('is-valid', !msg && showOk && el.type !== 'checkbox' && el.value !== '');
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (errorEl) errorEl.textContent = msg;
      return !msg;
    };

    fields.forEach(el => {
      el.addEventListener('blur', () => { if (el.value !== '' || el.closest('.field')?.classList.contains('has-error')) check(el, true); });
      el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (el.closest('.field')?.classList.contains('has-error')) check(el, true);
      });
    });

    const updateCount = () => { if (textarea && counter) counter.textContent = `${textarea.value.length} / ${textarea.maxLength}`; };
    textarea?.addEventListener('input', updateCount);
    updateCount();

    form.addEventListener('submit', e => {
      const invalid = fields.filter(el => !check(el, true));
      if (invalid.length) {
        e.preventDefault();
        if (status) status.textContent = invalid.length === 1 ? 'Egy mezőt még javítani kell.' : `${invalid.length} mezőt még javítani kell.`;
        invalid[0].focus();
        return;
      }
      if (status) status.textContent = '';
      form.classList.add('is-busy');
      form.setAttribute('aria-busy', 'true');
    });
    // Visszalépéskor (bfcache) ne ragadjon be a „küldés folyamatban” állapot
    window.addEventListener('pageshow', () => { form.classList.remove('is-busy'); form.removeAttribute('aria-busy'); });
  });

})();

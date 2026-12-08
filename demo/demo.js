/* Bemutató oldalak – 47N Digital. Az űrlapok semmit nem küldenek el, csak megmutatják, mi történne. */
(() => {
  'use strict';
  document.querySelectorAll('form[data-demo]').forEach(form => {
    const out = form.querySelector('[data-demo-out]');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (out) {
        out.hidden = false;
        out.textContent = 'Bemutató: az űrlap nem küld adatot. Egy valódi oldalon most visszaigazoló e-mailt kapnál, a vállalkozás pedig értesítést, és a kérés bekerülne a nyilvántartásba.';
        out.focus();
      }
    });
  });
  const toggle = document.querySelector('[data-menu]');
  const nav = document.getElementById('demo-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); } });
  }
})();

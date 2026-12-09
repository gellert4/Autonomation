# 47N Digital (korábban VEYRO)

Weboldal és automatizálás Veszprém megyei és balatoni kisvállalkozásoknak – Szalai Gellért, Alsóörs.

Élő oldal: https://47ndigital.hu/ (korábban https://gellert4.github.io/Autonomation/)

## Felépítés
- `index.html` – főoldal (egyoldalas, magyar)
- `privacy.html`, `terms.html`, `security.html`, `thanks.html`, `404.html` – kiegészítő oldalak ugyanazzal a design rendszerrel
- `en/` – az angol változat ugyanezekkel az oldalakkal, közös CSS-sel és JS-sel. Minden oldalpár `hreflang`-gel (hu, en, x-default) hivatkozik egymásra, a fejlécben HU / EN váltó van. Ha egy magyar oldal szövege változik, az angol párját is frissíteni kell.
- `assets/css/site.css` – teljes stíluslap (design tokenek a fájl elején, lásd `DESIGN.md`)
- `assets/js/site.js` – vanilla JS, függőség nélkül (menü, görgetett folyamat, kalkulátor, űrlap UX)
- `assets/fonts/` – Schibsted Grotesk (SIL OFL 1.1), saját tárhelyről
- `research/` – piackutatás és audit
- `DESIGN.md` – design rendszer, `REPORT.md` – a redesign jelentése

## Űrlap
Az űrlap a FormSubmit szolgáltatáson keresztül küld (`action`, `method`, rejtett mezők és mezőnevek: `name`, `email`, `service`, `problem`, `privacy_consent`, `_honey`). Erre élő automatizálás épül: **ezeket ne nevezd át.** Az angol űrlap ugyanezeket küldi; a `service` értékei ott is a magyar szövegek (csak a látható felirat angol), a `_next` az `en/thanks.html`-re mutat. Mindkét űrlapban van egy rejtett `lang` mező (`hu` / `en`).

## Helyi futtatás
```
npx serve .
```
Majd: http://localhost:3000

A `404.html` a produkciós URL-ről tölti a stílusokat (`<base>`), hogy a GitHub Pages bármely útvonalán működjön; helyben ezért stílus nélkül jelenik meg. A GitHub Pages mindig a gyökér `404.html`-t adja; az `en/404.html` a nyelvváltóból érhető el.

## GitHub Pages
A `main` ágra pusholt változást a `pages.yml` workflow a `gh-pages` ágra tükrözi. Settings → Pages → Deploy from a branch → `gh-pages` → `/(root)`.

## Élesítés előtt
A `terms.html` és a `privacy.html` jelölt helyein pótolni kell a vállalkozás hivatalos adatait (név, székhely, nyilvántartási szám, adószám). Ne becsült értékeket használj.

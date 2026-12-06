# VEYRO

Weboldal és automatizálás Veszprém megyei és balatoni kisvállalkozásoknak – Szalai Gellért, Alsóörs.

Élő oldal: https://gellert4.github.io/Autonomation/

## Felépítés
- `index.html` – főoldal (egyoldalas, magyar)
- `privacy.html`, `terms.html`, `security.html`, `thanks.html`, `404.html` – kiegészítő oldalak ugyanazzal a design rendszerrel
- `assets/css/site.css` – teljes stíluslap (design tokenek a fájl elején, lásd `DESIGN.md`)
- `assets/js/site.js` – vanilla JS, függőség nélkül (menü, görgetett folyamat, kalkulátor, űrlap UX)
- `assets/fonts/` – Schibsted Grotesk (SIL OFL 1.1), saját tárhelyről
- `research/` – piackutatás és audit
- `DESIGN.md` – design rendszer, `REPORT.md` – a redesign jelentése

## Űrlap
Az űrlap a FormSubmit szolgáltatáson keresztül küld (`action`, `method`, rejtett mezők és mezőnevek: `name`, `email`, `service`, `problem`, `privacy_consent`, `_honey`). Erre élő automatizálás épül: **ezeket ne nevezd át.**

## Helyi futtatás
```
npx serve .
```
Majd: http://localhost:3000

A `404.html` a produkciós URL-ről tölti a stílusokat (`<base>`), hogy a GitHub Pages bármely útvonalán működjön; helyben ezért stílus nélkül jelenik meg.

## GitHub Pages
A `main` ágra pusholt változást a `pages.yml` workflow a `gh-pages` ágra tükrözi. Settings → Pages → Deploy from a branch → `gh-pages` → `/(root)`.

## Élesítés előtt
A `terms.html` és a `privacy.html` jelölt helyein pótolni kell a vállalkozás hivatalos adatait (név, székhely, nyilvántartási szám, adószám). Ne becsült értékeket használj.

# Éjszakai munka – 2026-12-08

Ág: `ejszakai-munka-2026-12-08` (a `main`-ből, 4d3a449). Mergelni nem szabad, a végén PR.
Újraindításkor: olvasd el ezt és a `BLOCKERS.md`-t, és a „Folyamatban” résztől folytasd.

## Állapot

| # | Feladat | Állapot |
|---|---|---|
| 1 | Előkészítés (klón, ág, dokumentumok átolvasása) | kész |
| 2 | Weboldal-audit és javítások | folyamatban |
| 3 | „Munkáim” oldal (HU + EN) | hátra van |
| 4 | Iparági aloldalak (4 × HU + EN) | hátra van |
| 5 | Bemutató oldalak (`demo/`) | hátra van |
| 6 | Tudástár, 4 cikk (`blog/`) | hátra van |
| 7 | Ügyfélszerző rendszer (`tools/outreach/`) | hátra van |
| 8 | n8n (`n8n/`) | hátra van |
| 9 | Közösségi média tartalom (`content/`) | hátra van |
| 10 | Automatikus posztolás előkészítése (`tools/social/`) | hátra van |
| 11 | Üzleti dokumentumok (`docs/`) | hátra van |
| 12 | Domain-átállás ellenőrzése, `DNS-BEALLITAS.md` | hátra van |
| 13 | Reggeli jelentés, ellenőrzések, push, PR | hátra van |

## Döntések
- **Abszolút URL-ek az új oldalakon:** a `main` jelenlegi címét (`https://gellert4.github.io/Autonomation/`) használják, hogy az ág a `main`-nel konzisztens maradjon. A PR #3 (`custom-domain-47ndigital`) ezeket az új fájlokat nem ismeri, ezért ha a PR #3 bekerül, a `tools/domain-switch.py` egy lépésben átírja őket a https://47ndigital.hu/ címre.
- **Kapcsolati e-mail az új oldalakon:** ugyanaz, mint a `main`-en (a PR #3 cseréli `info@47ndigital.hu`-ra); a `domain-switch.py` ezt is kezeli. Az űrlap `action` címéhez nem nyúl.
- **Az űrlap `_subject` mezője még „Új VEYRO érdeklődés”.** A 4. kemény szabály miatt nem módosítom; a jelentésben javaslatként szerepel.

## Napló
- 21:50 Repó klónozva, ág létrehozva, README / DESIGN / REPORT / audit / piackutatás átolvasva.

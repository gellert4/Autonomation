# Éjszakai munka – 2026-12-08

Ág: `ejszakai-munka-2026-12-08` (a `main`-ből, 4d3a449). Mergelni nem szabad, a végén PR.
Újraindításkor: olvasd el ezt és a `BLOCKERS.md`-t, és a „Folyamatban” résztől folytasd.

## Állapot

| # | Feladat | Állapot |
|---|---|---|
| 1 | Előkészítés (klón, ág, dokumentumok átolvasása) | kész |
| 2 | Weboldal-audit és javítások | kész (a végső mérés a 13. feladatnál) |
| 3 | „Munkáim” oldal (HU + EN) | kész |
| 4 | Iparági aloldalak (4 × HU + EN) | kész (sitemap a 6. feladattal együtt) |
| 5 | Bemutató oldalak (`demo/`) | kész |
| 6 | Tudástár, 4 cikk (`blog/`) | kész |
| 7 | Ügyfélszerző rendszer (`tools/outreach/`) | kész |
| 8 | n8n (`n8n/`) | kész |
| 9 | Közösségi média tartalom (`content/`) | kész |
| 10 | Automatikus posztolás előkészítése (`tools/social/`) | kész |
| 11 | Üzleti dokumentumok (`docs/`) | kész |
| 12 | Domain-átállás ellenőrzése, `DNS-BEALLITAS.md` | kész |
| 13 | Reggeli jelentés, ellenőrzések, push, PR | kész |

## Döntések
- **Abszolút URL-ek az új oldalakon:** a `main` jelenlegi címét (`https://gellert4.github.io/Autonomation/`) használják, hogy az ág a `main`-nel konzisztens maradjon. A PR #3 (`custom-domain-47ndigital`) ezeket az új fájlokat nem ismeri, ezért ha a PR #3 bekerül, a `tools/domain-switch.py` egy lépésben átírja őket a https://47ndigital.hu/ címre.
- **Kapcsolati e-mail az új oldalakon:** ugyanaz, mint a `main`-en (a PR #3 cseréli `info@47ndigital.hu`-ra); a `domain-switch.py` ezt is kezeli. Az űrlap `action` címéhez nem nyúl.
- **Az űrlap `_subject` mezője még „Új VEYRO érdeklődés”.** A 4. kemény szabály miatt nem módosítom; a jelentésben javaslatként szerepel.

## Napló
- 21:50 Repó klónozva, ág létrehozva, README / DESIGN / REPORT / audit / piackutatás átolvasva.
- 22:10 Audit kész (Lighthouse helyett Playwright, lásd BLOCKERS). ARIA-javítások.
- 22:30 Munkáim oldal: Rózsa Apartman (helyi repó, képernyőkép a helyi másolatról), MotoQueue (helyi repó README), Sherlock (csak a feladatleírás alapján, kép és link nélkül), 47N.
- 22:50 Iparági oldalak HU + EN, lábléc-navigáció minden oldalon, 360 px-es túlcsordulás és fejlécgomb-tördelés javítva.
- **Döntés:** a tudástár csak magyar (a feladat magyar cikkeket kér); a blog oldalain az EN váltó az angol főoldalra visz.
- **Döntés:** a demóoldalak `noindex`-esek és nincsenek a sitemapben, hogy a kitalált cégek ne jelenjenek meg a Google-ben.
- 23:05 Demók (3 + listaoldal), tudástár (4 cikk + lista), sitemap (23 URL), `tools/domain-switch.py`.
- 23:20 Ügyfélszerző eszközök. **Döntés:** egy kiegészítő `cegforma` oszlop került a CSV-be; egyéni vállalkozónál a vázlat figyelmeztetést kap (Grt. 6. §). A `leads.csv` és a `drafts/` gitignore-ban.
- 23:40 n8n: compose (`docker compose config` rendben), 3 workflow (JS-szintaxis ellenőrizve, az űrlaplevél-feldolgozó mintaadattal tesztelve), DEPLOY, CRM-SEMA. **Döntés:** az 1. workflow a FormSubmit e-mailjét figyeli Gmailben, így az űrlaphoz nem kell nyúlni.
- 00:05 Közösségi tartalom: naptár, 6 karusszel (36 PNG, `content/render.py`), 8 reels-forgatókönyv, bio. A logók `assets/brand/` alá kerültek.
- 00:25 `tools/social/`: TERV.md (Meta + TikTok, források), dry-run ütemező (élesen nem fut), MotoQueue-elemzés (a motoqueue repó csak olvasva). **Döntés:** Meta automatizálva, TikTok kézzel (audit nélkül csak privát poszt).
- 00:55 `docs/`: árlista (karbantartási díj JAVASLAT-ként: 9 900 / 19 900 Ft/hó a piaci 8–25 ezer Ft/hó sáv alapján), ajánlatsablon, szerződéstervezet (ügyvédi ellenőrzésre), onboarding, EGYENI-VALLALKOZAS.md. Nyomtatható HTML: `tools/docs_html.py` → `docs/nyomtathato/`.
- 01:10 PR #3 átnézve (`research/pr3-attekintes.md`): CNAME, URL-ek, security.txt rendben, az űrlap action/method változatlan; nincs mergelve. Próba-merge: csak a `sitemap.xml` ütközik. `DNS-BEALLITAS.md` kész; a Cloudflare-dokumentációk MX-eltérése a BLOCKERS-ben.
- 01:40 Végső audit (31 oldal), validate.yml helyben, REGGELI-JELENTES.md, README. Ág pusholva, **PR #4** megnyitva (https://github.com/gellert4/Autonomation/pull/4), nincs mergelve.
- 02:00 Friss szemmel: a fejléc keskeny telefonon (320–519 px) javítva; a részletek a REGGELI-JELENTES.md végén.

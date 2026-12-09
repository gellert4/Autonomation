# Reggeli jelentés – éjszakai munka, 2026. december 8.

Ág: `ejszakai-munka-2026-12-08` (a `main` `4d3a449` commitjáról indult). **Semmi nincs mergelve, a `main`-re semmi nem ment.** Levelet nem küldtem, nem posztoltam, nem regisztráltam sehova, és nem fizettem semmit.

## 5 perces összefoglaló

Mind a 13 feladat elkészült. Ami **neked** kell, sorrendben:

1. **Nézd át ezt a PR-t** (az ágat), és ha rendben van, mergeld. A végén lévő listát érdemes kattintgatva végignézni.
2. **Domain:** állítsd be a DNS-t a `DNS-BEALLITAS.md` szerint, mergeld a PR #3-at, majd futtasd a `python tools/domain-switch.py --write` szkriptet (a részletek a `research/pr3-attekintes.md`-ben). Egyetlen ütközés lesz, a `sitemap.xml`-ben: az éjszakai ág változatát tartsd meg.
3. **Az űrlap `_subject` mezőjében még „VEYRO” áll.** A szabály miatt nem nyúltam hozzá: egy kis commit az átírásra.
4. **Képek:** a Sherlockhoz és a MotoQueue-hoz nincs képernyőkép (a „Munkáim” oldalon „KÉP HIÁNYZIK” helyőrző van). A Sherlock repóját nem találtam.
5. **Mielőtt hideg levelet küldesz,** olvasd el a `tools/outreach/JOGI-MEGJEGYZES.md`-t: egyéni vállalkozónak e-mailben hozzájárulás nélkül nem szabad reklámot küldeni.
6. **Egyéni vállalkozás:** a `docs/EGYENI-VALLALKOZAS.md` alapján egyeztess a munkáltatóddal és egy könyvelővel.

Minden elakadás a `BLOCKERS.md`-ben van, a döntések a `PROGRESS.md`-ben.

## Mi készült el

| # | Feladat | Eredmény | Hol |
|---|---|---|---|
| 1 | Előkészítés | Ág, PROGRESS.md, BLOCKERS.md | gyökér |
| 2 | Audit és javítások | Playwright-mérés (a Lighthouse futtatását a gép letiltotta), ARIA-javítások, belső linkek | `research/audit-2026-12-08.md` |
| 3 | Munkáim | 4 valódi projekt: Rózsa Apartman, MotoQueue, Sherlock, maga a 47N oldal; HU + EN | `munkaim.html`, `en/work.html` |
| 4 | Iparági oldalak | Fodrászat, panzió, autószerviz, étterem; HU + EN, Service JSON-LD, GYIK | `weboldal-*.html`, `en/websites-*.html` |
| 5 | Bemutatóoldalak | Kökény Hajszalon, Nádirigó Apartmanház, Csavarkulcs Autószerviz: kitalált nevek (ellenőrizve, hogy nincs ilyen valódi cég), „Bemutató” sáv, `noindex`, az űrlap nem küld | `demo/` |
| 6 | Tudástár | 4 cikk forráslistával + listaoldal | `blog/` |
| 7 | Ügyfélszerzés | Weboldal-audit, levélvázlat-készítő (**nem küld**), sablonok (első levél, 2 utánkövetés, válasz), jogi jegyzet | `tools/outreach/` |
| 8 | n8n | Compose (n8n + Postgres + Caddy), 3 workflow (új érdeklődő, heti összefoglaló, utánkövetés), Hetzner-útmutató, CRM-séma | `n8n/` |
| 9 | Közösségi tartalom | 4 hetes naptár (12 poszt), 6 karusszel (36 PNG, 1080×1350, újragenerálható), 8 reels-forgatókönyv, bio a 3 platformra | `content/` |
| 10 | Posztolás előkészítése | API-terv (Meta, TikTok), dry-run ütemező, MotoQueue-elemzés (a MotoQueue-hoz nem nyúltam) | `tools/social/` |
| 11 | Dokumentumok | Árlista, ajánlatsablon, szerződéstervezet, onboarding-lista, egyéni vállalkozás jegyzet; nyomtatható HTML a logóval | `docs/`, `docs/nyomtathato/` |
| 12 | Domain | PR #3 átnézve (rendben, az űrlap action változatlan), DNS-útmutató | `research/pr3-attekintes.md`, `DNS-BEALLITAS.md` |
| 13 | Lezárás | Végső audit mind a 31 oldalon, a `validate.yml` lépései helyben, ez a jelentés | `research/audit-2026-12-08.md` |

## Fontos döntések, amiket érdemes tudni

- **Az új oldalak a `gellert4.github.io/Autonomation` címmel készültek**, ugyanúgy, mint a main ág, hogy a PR #3 előtt is helyesek legyenek. A domainváltás után a `tools/domain-switch.py` állítja át őket (a FormSubmit-címhez nem nyúl).
- **A meglévő oldalak CSS-verziószámát nem emeltem** (`?v=20261207`), hogy kevesebb legyen az ütközés a PR #3-mal; az új oldalak már a `?v=20261208` változatot töltik. Aki a régi CSS-t a gyorsítótárában tartja, egy ideig a meglévő oldalak láblécében az új „Iparágak” oszlopot kevésbé rendezetten láthatja. Ha zavar: a PR #3 után egy közös commitban emeld a régi oldalakon is a `?v=` értéket.
- **A tudástár csak magyarul készült.** Az angol nyelvváltó ott az angol főoldalra visz.
- **A karbantartási díj (9 900 / 19 900 Ft/hó) csak javaslat** a `docs/arlista.md`-ben. A weboldalon továbbra is „ajánlat alapján” szerepel.
- **TikTokra kézzel posztolj:** audit nélkül az API csak privát posztot enged. Az Instagram és a Facebook automatizálható.
- **n8n:** az 1. workflow a FormSubmit e-mailjét figyeli a Gmailben, így az űrlapot nem kell módosítani.

## Amit nem tudtam ellenőrizni

- A Lighthouse-pontszámot (a futtatását a gép letiltotta): élesítés után futtasd a PageSpeed Insightsot.
- A FormSubmit-levél pontos szerkezetét (valódi űrlapküldés kellett volna).
- Hogy az élő rozsaapartman.com már az új változatot mutatja-e.
- A ruházati webshop pontos ÖVTJ-kódját.

## Végignézendő lista (kattintgatva)

Helyben: `python -m http.server 8080` a repó gyökeréből, majd:

- http://localhost:8080/munkaim.html és http://localhost:8080/en/work.html
- http://localhost:8080/weboldal-panzio-apartman.html (és a másik három)
- http://localhost:8080/blog/
- http://localhost:8080/demo/
- http://localhost:8080/docs/nyomtathato/ajanlat-sablon.html (Ctrl+P-vel PDF)
- `content/karusszelek/*/` – a PNG-k
- A főoldal láblécében az új „Iparágak” oszlop

## Utólagos átnézés

Lásd a fájl végén, a „Friss szemmel” részt.

## Friss szemmel (a PR megnyitása után)

Az egész ágat még egyszer átnéztem, ezúttal nem a feladatlista, hanem a látogató szemével.

**Javítottam:**
- **Fejléc 320–519 px-en:** a „DIGITAL” felirat kilógott a dobozából, és 360 px-en rácsúszott a nyelvváltóra, 430 px körül pedig az egész fejléc túllógott a képernyőn. Az ok az volt, hogy a fejléc gombját egysorosra állítottam (`nowrap`), és ezért a logó szorult össze. Javítás: a logó nem zsugorodhat; 380 px alatt csak a 47N jel látszik (a „Digital” szó a képernyőolvasónak megmarad); 420–519 px-en ugyanaz a tömör fejléc, mint 419 px alatt. 320 és 980 px között 20 px-es lépésekben, 4 oldalon ellenőrizve: nincs átfedés és nincs túllógás.

**Ellenőriztem, rendben van:**
- Az új fájlokban nincs „VEYRO” (csak a jelentésekben és a régi `_subject` mezőben), nincs emoji, és nincs titokra hasonlító karaktersor (token, kulcs).
- Mindhárom demóban többször szerepel a „Bemutató” jelölés.
- A főoldal hero-értesítője 960 px fölött 8 px-szel túlnyúlik, de a `body { overflow-x: clip }` levágja: görgetés nem keletkezik. Ez nem az éjszakai munka része, és nem hiba.

**Amit még javasolnék, de nem csináltam meg (ízlés vagy döntés kérdése):**
- A `draft_emails.py` demólinkjei a `47ndigital.hu` címre mutatnak. Amíg a domain nem él, kézzel kell cserélni őket (a README leírja).
- A tudástár cikkei csak magyarul vannak. Ha az angol oldal fontos, egy-két cikk fordítása jó belső link lehetne.
- A meglévő oldalak CSS-verziószámát (`?v=20261207`) a PR #3 után érdemes `20261208`-ra emelni.

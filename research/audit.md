# Audit: a jelenlegi VEYRO oldal (redesign-v2, b701a90)

Dátum: 2026. december 6. Eszközök: Playwright (Chrome, 390 px és 1440 px), Lighthouse 13 (mobil emuláció), kézi kódátnézés.

## Lighthouse alapmérés (mobil)

| Kategória | Pont |
|---|---|
| Performance | **66** |
| Accessibility | 95 |
| Best Practices | 96 |
| SEO | 100 |

Fő teljesítményproblémák: Total Blocking Time **4 370 ms**, Speed Index 5,3 s, Time to Interactive 5,4 s, főszál-munka 5,5 s. Ezt nem a JS mérete okozza (7,5 KB), hanem a sok végtelen CSS-animáció (`heroGlow`, `glassSweep`, `ambientPulse`, `marqueeGlow`, `stageFloat`, `arrowPulse`) nagy, elmosott (`filter: blur(20px)`, `backdrop-filter`) rétegeken, amelyek folyamatos újrafestést okoznak.

## Prioritás szerint

### P0 – üzleti/bizalmi problémák
1. **A hero nem mondja meg, mit kap a kisvállalkozó.** „Építsünk gyorsabban.” – egy szervizes vagy panziós nem tudja meg belőle, hogy több megkeresést és kevesebb adminisztrációt kap. A jobb oldali vizuál angol („WEBSITES. SYSTEMS. GROWTH.”, „YOUR NEXT SYSTEM”, „Designed to convert”).
2. **Megalapozatlan állítások.** „100% egyedi rendszer”, „24/7 digitális működés” – üres számok, épp az a fajta, amit a piackutatás szerint a célközönség nem hisz el (lásd 2K Web „0+ ügyfél” példáját).
3. **Nincs arc, nincs hely.** Sehol nem szerepel Szalai Gellért neve, Alsóörs, Veszprém megye, a háttér (szoftverfejlesztő, informatikatanár). Egyszemélyes szolgáltatásnál ez a legerősebb bizalmi elem, és teljesen hiányzik.
4. **A csomagok nem válaszolják meg a fő kérdéseket:** mennyi idő, hány oldal, mi a havidíj, ki fizeti a tárhelyet/domaint, kié lesz az oldal. Angol címkék („FOUNDATION”, „MOST REQUESTED”, „CUSTOM”), a harmadik csomag neve „System”, holott a kontextusban „Custom”.
5. **Nincs konkrét automatizálási példa.** „Az ismétlődő adminisztrációt folyamatok és intelligens integrációk végzik el” – absztrakt. A célközönségnek „a foglalási kérés bekerül a naptárba, és a vendég automatikus visszaigazolást kap” típusú mondat kell.
6. **Nincs garancia** és nincs szó tulajdonjogról, számlázásról, GDPR-ról a GYIK-ban (csak 3 kérdés).

### P1 – szöveg és hangnem
7. Vegyes nyelv: „Build & launch”, „scope”, „brief”, „HOW IT WORKS”, „TIME BACK”, „NEXT MOVE”, „WEBSITES / SYSTEMS / GROWTH”. Fordításízű mondatok: „A digitális működésed következő verziója.”, „Kevesebb zaj. Több lendület.”
8. A hangnem tegező („Írj pár mondatot”), ezt megtartjuk, de egységesen.
9. A HU/EN váltó félkész: a csomagok, az űrlap és a kalkulátor egy része nem fordul. Kétnyelvű karbantartás egy emberrel nem reális; a célközönség magyar. **Döntés: az EN váltó megszűnik**, az oldal egynyelvű magyar.
10. A kalkulátor eredménye („256 000 Ft havi időérték”) félrevezetően nagy szám becslésként; heti 8 óra × 4 hét × 8 000 Ft – jó ötlet, de óvatosabb keretezés kell.

### P1 – szerkezet és vizuális rendszer
11. Az oldal szerkezete általános ügynökségi sablon (hero → 4 kártya → 3 lépés → árak → kalkulátor → GYIK → űrlap), semmi nem kötődik a helyi KKV-khoz.
12. Neonzöld (#21f27a) sötét alapon, glow, üveg, grid háttér: a 2024-es „AI SaaS” esztétika, ami generikus, és nem a „megbízható helyi szakember” érzetét kelti.
13. Hat CSS-fájl van a repóban (styles.css, veyro.css, premium.css, production.css, stability.css, motion-enhancements.css) + három JS (script.js, site.js, veyro-behavior.js), ebből csak premium.css, stability.css és site.js töltődik be. Halott kód, zavaros karbantartás.
14. Mobil hero (390 px): a három statisztika 2+1 elrendezésben tördelődik, a vizuál a hajtás alá esik, a „WEBSITES.” felirat túl nagy.
15. A jogi oldalak (privacy, terms, security, thanks, 404) külön, eltérő stílust használnak (Trebuchet MS, más méretek).

### P1 – teljesítmény
16. Lásd Lighthouse: végtelen animációk + blur rétegek. Fix: statikus háttér, animáció csak belépéskor és görgetésre, `transform`/`opacity` alapon.
17. Cache-busting query stringek kézzel (`?v=20260916-3`) – maradhat, de egységesen.

### P2 – akadálymentesség
18. Lighthouse: `label-content-name-mismatch` (a „Beszéljünk” / ikonos gombok aria-labelje eltér a látható szövegtől), `label` (a honeypot inputnak nincs labelje).
19. A téma- és menügomb Unicode-szimbólum (☼ ☰), képernyőolvasón furcsa lehet.
20. A fókuszállapot nincs egységesen megtervezve; a `letter-spacing:0!important` globális felülírás jelzi, hogy korábban kapkodó javítások voltak.
21. A reduced-motion kezelés létezik, de csak részben (a hero parallax JS-ben le van tiltva, a CSS-animációk egy része nem).

### P2 – SEO
22. A JSON-LD angol leírású, nincs benne cím (Alsóörs, Veszprém megye), `areaServed` csak „HU”, nincs `founder`, `priceRange`, `makesOffer`.
23. A meta description általános; nincs Open Graph kép; `twitter:card` summary kép nélkül.
24. A sitemap-ből hiányzik a security.html; nincs `lastmod`.
25. A manifest még „Szalai Automation” nevű.
26. CSP `frame-ancestors` meta-ban hatástalan, és konzolhibát okoz (Best Practices –4 pont).

### Ami jó, és megmarad
- Statikus, gyors alap, minimális JS, nincs tracker.
- Az űrlap: FormSubmit, honeypot, hidden mezők, `_next` a köszönőoldalra – **ehhez a redesign nem nyúl** (lásd 1. kemény szabály).
- CSP, security.txt, robots.
- Az átlátható „Ft-tól” árak – a piacon ez nem magától értetődő.
- A kalkulátor ötlete.

## Képernyőképek
A képernyőképek a munkamenet ideiglenes könyvtárában készültek (`shots/audit/index-390-*.png`, `index-1440-*.png`), a repóba nem kerültek be, hogy ne hízzon a GitHub Pages kiadás.

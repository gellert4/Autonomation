# VEYRO redesign – jelentés

Ág: `redesign-v2` (nincs pusholva). Dátum: 2026. december 6.

## Röviden
A régi, sötét-neonzöld „AI SaaS” oldal helyett világos, nyugodt, a Balaton-felvidék színeire épülő oldal készült. Ez egyetlen mondatban megmondja, mit kap a kisvállalkozó, egy görgetésre összeálló példán megmutatja, hogyan működik a rendszer, és árakkal, átfutással, havidíjjal, tulajdonjoggal és garanciával válaszol a bizalmi kérdésekre. Az űrlap működése nem változott.

## Commitok
| Commit | Tartalom |
|---|---|
| `ebec053` | Piackutatás (`research/piaci-kutatas.md`) |
| `4c4f4e2` | Audit (`research/audit.md`) |
| `1b1dbc8` | Design rendszer (`DESIGN.md`) |
| `2190beb` | 4. fázis: az oldal újraépítése, jogi oldalak, SEO, OG-kép |
| `796b33d` | QA 1. kör: teljesítmény, görgetett folyamat, betűtöltés |
| `6a36980` | QA 2. kör: térkép, csomagok, jogi kiemelés, sortörések |
| `f7367fa` | QA 2b: kezdeti layout-költség csökkentése |
| `058638a` | QA 3. kör: horgonyok pontossága, jogi oldalak sorhossza, README |

## Mi változott és miért

### Üzenet és szerkezet
- **Hero:** „Több megkeresés a weboldaladról, kevesebb adminisztráció utána.” Egy fő gomb („Ajánlatot kérek”) az űrlapra visz, alatta három tény (149 000 Ft-tól, 1–3 hét, nincs kötelező havidíj). A jobb oldalon példa-értesítések mutatják a kézzelfogható eredményt. *Miért:* az audit szerint a régi „Építsünk gyorsabban.” nem mondta meg, mit kap a vállalkozó.
- **„Így működik, amikor elkészült”:** rögzített (sticky) vizuál, amely görgetésre öt lépésben halad: a weboldal összeáll → az érdeklődő kitölti az űrlapot → bekerül a nyilvántartásba → értesítést kapsz → az ügyfél visszaigazolást kap. Haladásjelzővel. A vizuál HTML/CSS-ből készült, fotó nélkül, egy egyértelműen kitalált „Minta Autószerviz” példán.
- **Példák iparáganként** (autószerviz, szalon, panzió, étterem, építőipar, bolt): „Ma / Utána / Becslés” szerkezetben, a megtakarítás mindenhol „Becslés” jelöléssel és lábjegyzettel. Mellette a kalkulátor óvatosabb keretezéssel (a heti idő felével számol).
- **Csomagok:** mindegyiknél ott van, mi van benne, mennyi az átfutás, mennyi az ár és a havidíj, alatta pedig „Mi jön még az árhoz?” (domain, tárhely, későbbi gondozás). Az árak nem változtak.
- **Folyamat** (4 lépés időtartammal), **Amit vállalok** (fix ár, minden a tiéd, nincs hűségidő, 30 nap hibajavítás), **Rólam** (személyes szöveg, Balaton-térkép Alsóörssel), **Referenciák** helyőrzője, **GYIK** (11 kérdés: számlázás, fizetés, tulajdonjog, tárhely, domain, havidíj, GDPR, induláshoz kellő anyagok, módosítás, AI, mi történik küldés után).
- **Egyes szám első személy**, tegező hangnem, emoji és angol címkék nélkül.

### Vizuális rendszer (részletek: `DESIGN.md`)
- Mészkő alap (`#F2F3EF`), bazalt szöveg (`#1F2528`), jáde akció (`#0F6E5C`), halvány tó- és napfény-akcentus. Kontraszt: minden szöveg megfelel az AA szintnek.
- Schibsted Grotesk, saját tárhelyről (latin és latin-ext részhalmaz, ő/ű).
- Új, lapos logójel (V és nyíl), neonfény nélkül.
- **Az impeccable jelzései:** a régi oldal 31 hibáját (alacsony kontraszt, neonfényes árnyékok, 7–10 px-es szövegek, csupa nagybetűs feliratok, végtelenített animációk, Inter) az új dizájn megszüntette. Egyiket sem némítottam el. Az élő főoldal végső vizsgálata: **0 hiba**. Később felmerült és javított tételek: a jogi oldalak oldalsávos kiemelése tónusos blokk lett, a túl hosszú sorok a jogi oldalakon rövidebbek lettek, a makettgomb belső margót kapott.

### Mozgás
- **Egyetlen hangsúlyos mozgás** van, a görgetett folyamat. A hero kártyái egyszer beúsznak, minden más csak interakcióra reagál.
- **GSAP nélkül:** vanilla JS (`IntersectionObserver`) és CSS `position: sticky`. Gyorsabb és kisebb, mint egy 70 KB-os könyvtár.
- **prefers-reduced-motion:** minden átmenet kikapcsol, a lépések azonnal váltanak, a folyamat így is használható (ellenőrizve).
- **JavaScript nélkül:** a vizuál a végállapotot mutatja, minden szöveg olvasható, az űrlap a böngésző saját ellenőrzésével működik (ellenőrizve).

### Űrlap (1. kemény szabály)
- **Változatlan:** `action="https://formsubmit.co/szalai2003@gmail.com"`, `method="POST"`, a rejtett mezők (`_subject`, `_template`, `_captcha`, `_next`), a mezőnevek (`name`, `email`, `service`, `problem`, `privacy_consent`, `_honey`), a választható szolgáltatások pontos szövege, a `required`, `minlength` és `maxlength` értékek. Ezt egy Playwright-szkript minden QA-körben ellenőrizte.
- **Jobb UX:** látható címkék és súgószöveg, magyar nyelvű hibaüzenet a mező alatt (`aria-live`, `aria-invalid`), küldéskor fókusz az első hibás mezőre, karakterszámláló, „Küldés folyamatban…” állapot. Mobilon `inputmode`, `autocomplete`, `enterkeyhint` és `autocapitalize`, 16 px-es betűméret, így iOS-en nincs zoom. A csomaggombok előre kiválasztják a megfelelő szolgáltatást.
- A JS a `novalidate` attribútumot csak futás közben teszi rá, JS nélkül a natív ellenőrzés marad.

### SEO és technika
- Title, meta description, canonical és Open Graph minden indexelt oldalon, saját OG-képpel (`assets/og-image.png`, 1200×630).
- `ProfessionalService` JSON-LD: Alsóörs, 8226, Veszprém megye, `areaServed` (Veszprém megye, Balaton-felvidék, városok), alapító, árkategória, ajánlatkatalógus.
- Sitemap `lastmod`-dal és a `security.html` oldallal. A jogi oldalak indexelhetők lettek, a `thanks.html` és a `404.html` maradt `noindex`.
- Webmanifest frissítve (név, szín, ikon), CSP kiegészítve (`font-src`). A meta-tagben hatástalan `frame-ancestors` kikerült, mert konzolhibát okozott (a `vercel.json` fejlécben megmaradt).
- **Törölt halott fájlok:** `styles.css`, `veyro.css`, `premium.css`, `production.css`, `stability.css`, `motion-enhancements.css`, `script.js`, `site.js` (a gyökérben), `veyro-behavior.js`, `legal.css`, `logo.svg`. A CI-ellenőrzés (`validate.yml`) követi az új útvonalakat.
- **Döntések:** az angol nyelvváltó és a világos/sötét témaváltó megszűnt. Mindkettő félkész volt, a közönség magyar, és egy ember nem tud két nyelvet és két témát igényesen karbantartani.

## Lighthouse (mobil, helyi szerver)

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Régi oldal (audit) | 66 | 95 | 96 | 100 |
| **Új főoldal**, 3 futás | **98 / 94 / 92** | **100** | **100** | **100** |
| privacy / terms / security | 100 | 100 | 100 | 100 |
| thanks | 100 | 100 | 100 | 66 (szándékos `noindex`) |

Főoldal: LCP 0,8 s, CLS 0, TBT 170–360 ms.

**Fontos mérési megjegyzés:** a gép teljesítménye a munkamenet közben láthatóan ingadozott. Ugyanaz a korábbi commit (`796b33d`) az elején 95-öt, később 80–85-öt kapott. Ezért a döntéseket egy determinisztikusabb mérésre is alapoztam (Chrome-trace, a kezdeti layout ideje): a `content-visibility` a kezdeti layoutot ~340 ms-ról ~155 ms-ra csökkentette. Az utolsó körben, azonos időablakban az új oldal 92–98 pontot kapott, a referencia 85-öt. Élesítés után érdemes a PageSpeed Insightsszal is megmérni.

## QA-körök
Minden körben lefutott: Playwright-képernyőképek 390, 768 és 1440 px-en, a konzolhibák és a vízszintes görgetés vizsgálata, Lighthouse, az űrlap-szerződés ellenőrzése, billentyűzetes bejárás (skip link, menü Escape-pel, fókuszgyűrűk), reduced motion és JS nélküli nézet. Mindhárom körben: **0 konzolhiba, nincs vízszintes görgetés.**

| Kör | Talált és javított hibák |
|---|---|
| 1. | A hero túl nagy volt asztali nézetben. A folyamat mobilos ritmusa nem volt jó (üres sáv, lépésszöveg a rögzített vizuál alatt). A makett alja üres volt. A korábbi rétegek túl erősek voltak. Teljesítmény: a `js` osztály utólagos hozzáadása és a layout-olvasások kényszerített újraszámolást okoztak, ezért `@media (scripting: enabled)` és `IntersectionObserver` lett helyettük, és mindkét betűrészhalmaz előtöltődik. |
| 2. | A Balaton-térképet valódi koordinátákból rajzoltam újra. Megszűnt a Custom csomag sorainak megnyúlása, asztalon ragadós szekciócímek kerültek be, a jogi kiemelés másképp néz ki. A `content-visibility` a belső konténerekre került, mert a szekciószintű változat a sötét szekcióknál hamis kontraszthibát adott. |
| 3. | A horgonylinkek a `content-visibility` miatt rossz helyre ugrottak, most görgetés után pontosítanak (mind a hat cél 80 px-en, a fejléc alatt). A jogi oldalak sorhossza 80 karakter alá került. |

## Nyitott TODO-k (Gellértnek kell pótolnia vagy megerősítenie)
A HTML-ben `<!-- TODO -->` megjegyzések jelölik őket.

**Pótolni kell:**
1. **Valódi referenciák** (név, település, mi készült, link, írásos hozzájárulással). A „Referenciák” blokk jelenleg egyértelműen jelölt helyőrző.
2. **Fotó rólad** a „Rólam” részbe (`assets/img/gellert.webp`, 4:5 arány, legfeljebb 80 KB). Addig a térkép áll ott.
3. **Hivatalos vállalkozási adatok** (név, székhely, nyilvántartási szám, adószám) a `privacy.html` és a `terms.html` oldalra.
4. **ÁFA-helyzet:** alanyi mentes vagy +ÁFA. Jelölni kell a csomagoknál és a GYIK-ban.

**Meg kell erősíteni, mert ígéretként szerepel az oldalon** (ha valamelyik nem igaz, írd át):
5. Fizetési ütemezés: 50% induláskor, 50% átadáskor.
6. Két módosítási kör az árban, és 30 nap ingyenes hibajavítás átadás után.
7. Válasz az űrlapra általában 1–2 munkanapon belül, az írásos ajánlat „néhány napon belül”.
8. Személyes találkozó Veszprémben, Balatonalmádiban és Balatonfüreden.
9. A csomagok tartalma. A Start „egy oldal vagy legfeljebb 5 aloldal”, ezt én pontosítottam. A Growthba bekerült a „Megkeresések egy rendezett táblázatban” sor. Az átfutás a Startnál 1–2 hét, a Growthnál 2–3 hét.
10. Fix havi gondozási díj: ha lesz, a „Mi jön még az árhoz?” blokkba kerüljön.
11. A Google Search Console-ba be kell küldeni a sitemapet, és be kell állítani a Google Cégprofilt (Alsóörs).

## Árazási és csomagjavaslatok (a piackutatás alapján, az oldalon NEM változtattam)
- **A helyzet:** a regionális bemutatkozó oldalak 180–280 ezer Ft-ba kerülnek (Nebaweb, HHX, Growthbox, Apex, Reelweb), a bővebbek SEO-val 300–470 ezer Ft-ba. A Start (149 000 Ft) ez alatt van, ami jó belépő ár.
- **Growth:** 249 000 Ft-ért a piacon általában automatizálás nélküli bemutatkozó oldalt adnak. Javaslat: emeld **290 000–350 000 Ft-tól**-ra, vagy maradjon 249 000 Ft, de egyértelműen „1 automatizált folyamat” korláttal.
- **Belépő automatizálási termék:** fix áras „Folyamat-átvilágítás” 29 000–49 000 Ft-ért, ami megrendeléskor beszámít. A Nyugat AI (49 000 Ft) és az AutIQ (250 000 Ft, beszámítva) modellje szerint a piac elfogadja.
- **Opcionális havi gondozás:** 9 900–14 900 Ft/hó (frissítés, mentés, kisebb módosítás, automatizálás-felügyelet). A piaci sáv 8 000–25 000 Ft/hó.
- **Pozicionálás:** „helyi fejlesztő, fix ár, minden a tiéd, nincs hűségidő”. Ez a legerősebb érv a havidíjas, 12 hónapos szerződéssel dolgozó helyi versenytársakkal szemben (39 000–90 000 Ft/hó).

## A következő 5 javasolt fejlesztés
1. **Valódi esettanulmány** az első ügyfélről: előtte és utána, mért (nem becsült) időmegtakarítással. Ez lesz a legerősebb bizalmi elem.
2. **Saját domain** (pl. veyro.hu) a `github.io` helyett, `hu` nyelvű Google Cégprofillal. A helyi kereséshez sokat számít.
3. **Iparági aloldalak** („Weboldal és foglalás panzióknak a Balatonon” stb.) a helyi SEO-hoz, ugyanarra a design rendszerre építve.
4. **Időpontfoglalás az első beszélgetésre** (például Google Naptár foglalási oldal), az űrlap mellett második lehetőségként.
5. **Adatvédelmi tájékoztató véglegesítése** szakemberrel, és saját, EU-s űrlapfeldolgozás (pl. n8n webhook) a FormSubmit helyett. Az átállás csak úgy történjen, hogy a meglévő élő automatizálás mezőnevei megmaradnak.

## Megtekintés helyben
```
cd C:\dev\veyro-site
npx serve .
```
Utána a böngészőben: http://localhost:3000 (az `npx serve` kiírja a pontos címet). A `404.html` helyben stílus nélkül jelenik meg, mert szándékosan az éles URL-ről tölti az erőforrásait.

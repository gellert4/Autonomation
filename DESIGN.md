# 47N Digital design rendszer

## Kiindulópont
A közönség Veszprém megyei és balatoni kisvállalkozó: szervizes, fodrász, panziós, vendéglős, burkoló, boltos. Nem fejlesztő. Azt akarja látni, hogy (1) egy valódi, elérhető ember dolgozik neki a közelben, (2) pontosan tudja, mit kap és mennyiért, (3) a rendszer kézzelfoghatóan levesz terhet a válláról.

Az előző verzió fekete alapú, neonzöld, üveghatású „AI SaaS” esztétikát használt. Ez generikus, és nem a „megbízható helyi szakember” érzetét kelti. Az új irány: **világos, nyugodt, anyagszerű, a Balaton-felvidék színeiből**, egyetlen erős vizuális pillanattal (a görgetésre összeálló rendszer).

## Logó
- **Jel:** 47N monogram egyetlen alakzatban (`47n-mark.svg`, viewBox 478×232). A 7-es negatív térként jelenik meg a 4 és az N között.
- **Geometria:** betűnként párhuzamos átlók, 56 egység függőleges és 48 egység vízszintes vonalvastagság. Ne torzítsd, ne rajzold újra; csak a színe változhat.
- **Vízszintes változat (fejléc):** jel + „DIGITAL” (Schibsted Grotesk 700, nagybetű, 0,22em betűköz), a jel magassága a felirat versal-magasságának kb. kétszerese.
- **Színváltozatok:** bazalt mészkövön (alap), mészkő bazalton, mészkő jádén (favikon, profilkép), neon menta csak sötét alapon.
- **Szabad tér:** a jel körül legalább a 4-es szárvastagságának megfelelő üres hely.

## Szín
A paletta a tájból jön: mészkő, bazalt (Badacsony, Szent György-hegy), a Balaton tejes jádezöldje, és napfény a kis jelzésekhez.

| Név | Hex | Szerep |
|---|---|---|
| Mészkő | `#F2F3EF` | oldalháttér (hideg tört fehér, nem krém) |
| Papír | `#FFFFFF` | felületek: űrlap, UI-makettek |
| Bazalt | `#1F2528` | szöveg, sötét szekciók háttere |
| Kő | `#5B6560` | másodlagos szöveg (AA kontraszt mészkövön: 5,6:1) |
| Jáde | `#0F6E5C` | fő akció, linkek, aktív állapot (AA fehérrel: 6,1:1) |
| Tó | `#BFE3D6` | halvány jáde felület, kiemelés sötét alapon |
| Neon menta | `#3CF2A6` | csak a fő akciógomb („Ajánlatot kérek”, „Elküldöm”) sötét szöveggel; máshol nem |
| Napfény | `#F2C14E` | apró állapotjelzők a folyamatábrán (új tétel, értesítés) – szövegre nem |
| Vonal | `#D5D9D3` | elválasztók, keretek |

Sötét szekció (a görgetett folyamat): bazalt háttér, mészkő szöveg, tó/jáde akcentus.

## Tipográfia
- **Schibsted Grotesk** (változtatható súly, 400–900), saját tárhelyről, `latin` + `latin-ext` (ő, ű) részhalmazzal. Egy család: újsággroteszk, egyenes és megbízható, nem a megszokott Inter.
- Címek: 750–800 súly, szoros sorköz (1,02–1,1), enyhén negatív betűköz nagy méreten. A címsor a vizuál: a hero mondata nagy, és nincs benne színnel kiemelt szó.
- Szöveg: 400, 1,6 sorköz, max. ~68 karakter sorhossz.
- Skála (mobil → asztali, `clamp`): 14 / 16–17 / 20 / 26–30 / 36–52 / 44–84 px.
- Nincs csupa nagybetűs címke, nincs „eyebrow” minden cím fölött. Címkét csak ott használunk, ahol információt hordoz (pl. „Becslés”, lépésszám a valódi sorrendnél).

## Térköz és elrendezés
- 4 px alapegység; használt értékek: 4, 8, 12, 16, 24, 32, 48, 72, 112.
- Tartalomszélesség: max. 1180 px, balra zárt szöveg. Aszimmetrikus rács asztalon (pl. 5/7 oszlop).
- Szekciók között 72 px (mobil) – 112 px (asztali).
- Mobil az elsődleges: minden szekció egyoszlopos, 20 px oldalmargóval.

```
HERO (asztali)                     ÍGY MŰKÖDIK (asztali, pinned)
+---------------------+--------+   +--------------+----------------+
| Nagy mondat         | értesí-|   | 1 lépés szöv.| [sticky vizuál]|
| alcím               | tések  |   | 2 lépés szöv.|  weboldal →    |
| [Ajánlatot kérek]   | kártyái|   | 3 ...        |  űrlap → CRM → |
+---------------------+--------+   | 5 ...        |  e-mail → SMS  |
                                   +--------------+ [haladásjelző] +
```

## Komponensek
- **Gomb:** jáde kitöltött (fő) és keretes (másodlagos), 999 px lekerekítés, min. 48 px magas. Szövegük azt mondja, mi történik („Ajánlatot kérek”, „Elküldöm”), nyíl nélkül.
- **UI-makettek** (a folyamatábrán): fehér felület, 12 px sarok, finom árnyék. Csak itt van árnyék, mert ezek „képernyők”. A lap többi része lapos, vonalakkal tagolt.
- **Csomagok:** három oszlop azonos sorokkal (Mi van benne / Átfutás / Ár / Havidíj), mobilon egymás alatt. Nem azonos kártyakészlet, hanem összehasonlító táblázat jellegű.
- **Példák:** iparáganként egy sor: mi történik ma, mi történik utána, becsült megtakarítás „Becslés” jelöléssel.
- **GYIK:** natív `<details>`, + / – jelzéssel.
- **Űrlap:** nagy, címkézett mezők, súgószöveg, élő hibaüzenet a mező alatt, karakterszámláló, küldés közbeni állapot.

## Mozgás
- **Egy orkesztrált pillanat:** a „Így működik” szekció. A vizuál rögzített (CSS `position: sticky`), a görgetés halad lépésről lépésre: a weboldal összeáll → érdeklődő kitölti az űrlapot → bekerül a nyilvántartásba → értesítést kapsz → az ügyfél visszaigazolást kap. Haladásjelző mutatja, hol tartasz.
- **Hero:** egyetlen betöltési sorrend (az értesítéskártyák egymás után beúsznak).
- Minden más: csak interakcióra reagál (hover, fókusz, nyitás).
- **Technika:** vanilla JS + CSS, GSAP nélkül. A sticky + egy görgetéshez kötött, `requestAnimationFrame`-mel fojtott állapotváltó kisebb és gyorsabb (Lighthouse), mint egy 70 KB-os animációs könyvtár. Csak `transform` és `opacity` animálódik.
- **prefers-reduced-motion:** minden átmenet kikapcsol, a lépések állapota azonnal vált, a hero kártyái mozgás nélkül jelennek meg. JavaScript nélkül a vizuál a végállapotot mutatja, a lépések szövege olvasható.

## Döntések
- **Csak magyar.** A félkész angol váltó megszűnt: a célközönség magyar, és egy ember két nyelvet nem tud igényesen karbantartani.
- **Csak világos téma.** Egy jól megcsinált téma többet ér két félig kidolgozottnál; a sötét szín a folyamat-szekció ritmusát adja.
- **Egyes szám első személy.** Egy ember dolgozik, ezért „építek”, „átnézem”, nem „építünk”.
- **Nincs hamis bizonyíték.** Referencia helyett folyamat, garancia, tulajdonjog és árak; a referenciák helye jelölt helyőrző.

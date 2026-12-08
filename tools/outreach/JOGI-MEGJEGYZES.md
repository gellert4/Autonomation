# Hideg levelek cégeknek: mit kell betartani Magyarországon?

> **Ez nem jogi tanácsadás.** A jegyzet a nyilvános jogszabályszövegek és hatósági anyagok alapján készült (2026. december 8.), hogy lásd, mire figyelj. Mielőtt rendszeresen küldesz hideg leveleket, nézesd át adatvédelmi szakemberrel vagy ügyvéddel. A jogszabályok és a hatósági gyakorlat változhat.

## A legfontosabb: kinek írsz?

| Címzett | Mi vonatkozik rá | Mit jelent a gyakorlatban |
|---|---|---|
| **Gazdasági társaság** (Kft., Bt., Zrt.) általános címe, pl. `info@ceg.hu` | A Grt. 6. §-ának hozzájárulási szabálya a természetes személyekre vonatkozik. Egy cég általános címe jellemzően nem személyes adat. | Küldhető üzleti megkeresés, de legyen azonosítható a feladó, és legyen benne leiratkozási lehetőség. |
| **Cégnél dolgozó, néven nevezett ember** címe, pl. `kovacs.janos@ceg.hu` | Ez **személyes adat**, rá a GDPR vonatkozik. | Jogalap kell (jellemzően jogos érdek, előzetes érdekmérlegeléssel), tájékoztatni kell az adatforrásról, és a tiltakozást azonnal tiszteletben kell tartani. |
| **Egyéni vállalkozó** (e.v.) | Az egyéni vállalkozó **természetes személy**. A Grt. 6. § (1) szerint természetes személynek elektronikus levélben közvetlen üzletszerzési céllal reklám csak az ő **előzetes, egyértelmű és kifejezett hozzájárulásával** küldhető. | **Óvatos olvasat: egyéni vállalkozónak ne küldj hideg e-mailt.** Helyette: személyes megkeresés, postai levél (ezt a Grt. hozzájárulás nélkül is megengedi, amíg a címzett meg nem tiltja), vagy várd meg, hogy ő keressen meg. A `draft_emails.py` ezért figyelmeztet az `ev` cégformánál. |

A célcsoportban (fodrászat, panzió, szerviz, büfé) **sok az egyéni vállalkozó**. Küldés előtt nézd meg a cégformát (például a cégnév utáni „e.v.” jelölésből, a Céginformációs Szolgálatnál vagy a vállalkozó saját oldalán). Ha nem egyértelmű, kezeld egyéni vállalkozóként.

## Ha GDPR alá eső címre írsz (jogos érdek)

1. **Jogalap: jogos érdek** (GDPR 6. cikk (1) bekezdés f) pont). A rendelet (47) preambulumbekezdése szerint a közvetlen üzletszerzés is lehet jogos érdek, de ezt **előzetes érdekmérlegeléssel** kell alátámasztani: mi a te érdeked, mit vár az érintett, és mennyire avatkozik be a levél a magánszférájába. Készíts erről egy egyoldalas, írásos érdekmérlegelést.
2. **Csak a szükséges adat:** név, munkahelyi e-mail, cégnév, település, és honnan van az adat. Semmi más.
3. **Tájékoztatás az adatforrásról** (GDPR 14. cikk): ha nem közvetlenül az érintettől kaptad az adatot, legkésőbb az első kapcsolatfelvételkor tájékoztatni kell, többek között arról, honnan származik az adat, és hogy tiltakozhat. A vázlatok végén ezért szerepel az adatforrás, és mutass egy linket az adatkezelési tájékoztatódra is.
4. **Tiltakozás = azonnali leállás** (GDPR 21. cikk (2)–(3) bekezdés): ha valaki tiltakozik a közvetlen üzletszerzés ellen, az adatát erre a célra többé nem használhatod. Vezess egy „ne keresd” listát, és minden küldés előtt ellenőrizd.
5. **Megőrzés:** ha 30–60 napon belül nincs válasz, töröld az adatot a listából (a „ne keresd” bejegyzés maradhat, hogy ne írj neki újra).

## Minden hideg levélre érvényes gyakorlat

- A feladó valódi neve, vállalkozása és elérhetősége szerepeljen.
- Legyen benne egyértelmű, egyszerű leiratkozás („elég egy »leiratkozom« válasz”), és ezt tartsd is be.
- Ne használj megtévesztő tárgysort.
- Ne vásárolt listáról dolgozz. Nyilvános, a cég által üzleti célra közzétett elérhetőséget használj, és jegyezd fel a forrást (`forras` oszlop).
- Kis mennyiség, személyre szabva: a levelek egyenként, kézzel átnézve menjenek ki, ne tömegesen.
- Utánkövetés legfeljebb kétszer, utána nincs több levél.

## Források

- 2008. évi XLVIII. törvény a gazdasági reklámtevékenység alapvető feltételeiről és egyes korlátairól (Grt.), különösen a 6. §: https://njt.jog.gov.hu/jogszabaly/2008-48-00-00
- Az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR), 6. cikk (1) f), 14. cikk, 21. cikk, (47) preambulumbekezdés: https://eur-lex.europa.eu/legal-content/HU/TXT/?uri=CELEX:32016R0679
- Európai Bizottság: Felhasználhatók-e harmadik féltől kapott adatok marketingcélokra? https://commission.europa.eu/law/law-topic/data-protection/rules-business-and-organisations/legal-grounds-processing-data/can-data-received-third-party-be-used-marketing_hu
- Nemzeti Adatvédelmi és Információszabadság Hatóság (NAIH): https://naih.hu (a hatóság állásfoglalásai iránymutató jellegűek)
- NMHH határozat hozzájárulás nélküli e-mailes reklám miatt (példa a hatósági gyakorlatra): https://nmhh.hu/dokumentum/165596/ef194662014_saldo_birsag.pdf

**Nyitott kérdés, amit szakemberrel érdemes tisztázni:** az egyéni vállalkozó üzleti célra közzétett e-mail-címére küldött megkeresésnél a Grt. 6. § hozzájárulási követelményét kell-e alkalmazni. A fenti táblázat az óvatosabb olvasatot követi.

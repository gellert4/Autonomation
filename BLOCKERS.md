# Akadályok

Ide kerül minden, ami elakadt, vagy amihez Gellért kézi lépése kell.

## 2. feladat – Lighthouse
- Az `npx -y lighthouse` futtatását (csomagletöltés) a gép engedélykezelője letiltotta. Helyette Playwright-mérés készült (`research/audit-2026-12-08.md`). **Teendő:** élesítés után futtasd a PageSpeed Insightsot (https://pagespeed.web.dev/) a főoldalra és az új aloldalakra, vagy engedélyezd az `npx lighthouse` futtatását, és indítsd el helyben.

## 3. feladat – Munkáim
- **Sherlock:** sem helyben, sem a GitHubon nem találtam a repót, ezért csak a technológiai lista szerepel, „KÉP HIÁNYZIK” helyőrzővel. **Teendő:** egy képernyőkép és 2–3 mondat arról, mit csinál (`munkaim.html#sherlock`, `en/work.html`).
- **MotoQueue:** nincs képernyőkép („KÉP HIÁNYZIK”). **Teendő:** egy kép a futó eszközről.
- **Rózsa Apartman:** a képernyőkép a helyi repó új változatáról készült (commit `05bb117`). **Teendő:** nézd meg, hogy az élő rozsaapartman.com már az új változatot mutatja-e; ha nem, a kártya linkje a régi oldalra visz.

## 7. feladat – Hideg levelek
- A célcsoportban sok az **egyéni vállalkozó**, akinek a Grt. 6. § szerint e-mailben csak előzetes hozzájárulással küldhető reklám. A `draft_emails.py` figyelmeztet (`cegforma = ev`), de a cégformát neked kell kitölteni. **Teendő:** küldés előtt olvasd el a `tools/outreach/JOGI-MEGJEGYZES.md`-t, és tisztáztasd szakemberrel a nyitott kérdést.

## 8. feladat – n8n
- A FormSubmit „table” sablonú levelének pontos HTML-szerkezetét nem tudtam ellenőrizni (ehhez egy valódi űrlapküldés kellett volna, ami tilos volt). A feldolgozó kód mintaadattal tesztelve van. **Teendő:** az első éles teszt után nézd meg, minden mező bekerült-e a táblázatba (`n8n/DEPLOY.md` 7. pont).

## 11. feladat – Egyéni vállalkozás
- A **ruházati webshop ÖVTJ'25-kódja** nem biztos: a régi 47.91 megszűnt, a termék szerinti 47.71 csoport valamelyik hatjegyű kódja kell. **Teendő:** KSH-kereső vagy könyvelő.
- A **munkáltatód típusát** nem ismerem (állami köznevelés → Púétv. előzetes bejelentés; egyházi, alapítványi vagy magán → Mt. és a munkaszerződés). Mindkét változat le van írva.
- A karbantartási díj (9 900 / 19 900 Ft/hó) **csak javaslat**, a weboldalon továbbra is „ajánlat alapján” szerepel.

## 12. feladat – DNS
- **Eltérés a Cloudflare hivatalos dokumentációiban:** az Email Service oldala `route1/2/3.mx.cloudflare.net` MX-hostokat mutat, az Email Routing postmaster oldala viszont más példanevekkel (`amir`, `linda`, `isaac.mx.cloudflare.net`) és más prioritásokkal szerepel. A Cloudflare-ben nem állítottam át semmit. **Teendő:** azokat az MX-értékeket használd, amelyeket az Email Routing varázsló a te fiókodban létrehoz (`DNS-BEALLITAS.md`).
- Ingyenes Gmailből küldve a levelek nem kapnak 47ndigital.hu DKIM-aláírást (a Google a gmail.com kulcsával ír alá). DMARC `p=none` mellett ez működik, de a kézbesíthetőség gyengébb lehet.
- A rejtett `_subject` mezőben még „VEYRO” szerepel. A kemény szabály miatt nem nyúltam hozzá. **Teendő:** egy kis commit az átírásra.

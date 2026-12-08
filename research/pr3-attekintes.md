# PR #3 („Saját domain: 47ndigital.hu”) – átnézés

Ág: `custom-domain-47ndigital`, egy commit (`9e219da`), 17 fájl. Átnézve: 2026. december 8. **Nincs mergelve**: a main ág még mindig `4d3a449`-en áll, és nem is mergeltem.

## Ellenőrzött pontok

| Pont | Eredmény |
|---|---|
| `CNAME` fájl | Rendben: egyetlen sor, `47ndigital.hu`. |
| Abszolút URL-ek (canonical, hreflang, og, JSON-LD, sitemap, robots, security.txt) | Rendben: a PR ágán a `gellert4.github.io/Autonomation` már csak a README „korábban” megjegyzésében szerepel. |
| JSON-LD e-mail | `info@47ndigital.hu`. Rendben. |
| Űrlap `action` és `method` | **Változatlan**: `https://formsubmit.co/szalai2003@gmail.com`, `POST`, mindkét nyelven. |
| Űrlap mezőnevek | Változatlanok. |
| Rejtett `_next` | A PR átírja az új domainre (`https://47ndigital.hu/thanks.html`, `/en/thanks.html`). Ez a domainváltáshoz szükséges, és a PR része, nem az éjszakai munkáé. |
| Rejtett `_subject` | Még mindig „Új VEYRO érdeklődés” / „New VEYRO enquiry”. A PR nem változtat rajta. **Javaslat:** külön, kis commitban írd át „Új 47N Digital érdeklődés”-re. (Én a kemény szabály miatt nem nyúltam hozzá.) |
| `security.txt` | Rendben: `Contact: mailto:info@47ndigital.hu`, `Canonical` és `Policy` az új domainen, lejárat 2027-09-16. |

## Ütközés az éjszakai ággal

Próba-merge (`git merge-tree`, semmi nem lett írva) a két ág között: **egyetlen ütközés, a `sitemap.xml`**. A többi fájl (a láblécbe került új navigáció és a PR fejléc-változásai) automatikusan összefésülhető.

**Javasolt sorrend reggel:**
1. Nézd át és mergeld a PR #3-at (ha a DNS kész, lásd `DNS-BEALLITAS.md`).
2. Az éjszakai ágat rebase-eld vagy mergeld rá a main-re. A `sitemap.xml` ütközésnél az **éjszakai ág változatát** tartsd meg (abban van mind a 23 URL), majd futtasd:
   ```powershell
   python tools/domain-switch.py           # megmutatja, mit cserélne
   python tools/domain-switch.py --write   # átírja az új oldalak és a sitemap URL-jeit és e-mail-címét
   ```
   A szkript a FormSubmit `action` címéhez nem nyúl, és a végén ellenőrzi is.
3. Commit, push, és nézd meg az élő oldalt.

Ha a PR #3 a munka közben mergelődött volna, az éjszakai ágat én rebase-eltem volna. Nem mergelődött, ezért nem volt rá szükség.

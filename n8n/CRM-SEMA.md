# Ügyféltábla (Google Sheets) – séma

Egy Google-táblázat, benne egy **„Érdeklődők”** nevű lap. Az első sorba pontosan ezek a fejlécek kerüljenek, ebben a sorrendben (az n8n a fejlécnév alapján írja az oszlopokat, ezért a pontos írásmód számít).

| # | Oszlop | Ki tölti | Formátum | Leírás |
|---|---|---|---|---|
| A | `ID` | n8n | `E-ÉÉÉÉHHNNóópp-123` | Egyedi azonosító. Ne írd át: az utánkövetés ez alapján frissíti a sort. |
| B | `Beérkezett` | n8n | ISO dátum-idő | Mikor jött az érdeklődés. |
| C | `Név` | n8n | szöveg | Az űrlap `name` mezője. |
| D | `E-mail` | n8n | e-mail | Az űrlap `email` mezője. |
| E | `Telefon` | te | szöveg | Az űrlapon most nincs ilyen mező; ha beszéltek, ide írd. |
| F | `Szolgáltatás` | n8n | lista | Az űrlap `service` mezője: Új weboldal / Weboldal + rendszer / Automatizálás / Egyedi fejlesztés. |
| G | `Üzenet` | n8n | szöveg | Az űrlap `problem` mezője. |
| H | `Nyelv` | n8n | `hu` / `en` | Az űrlap rejtett `lang` mezője. Ez alapján megy magyar vagy angol visszaigazolás. |
| I | `Forrás` | n8n / te | szöveg | Honnan jött: „weboldal (FormSubmit)”, „webhook”, vagy kézzel: „ajánlás”, „telefon”, „hideg levél”. |
| J | `Hozzájárulás` | n8n | `igen` / üres | Az adatkezelési hozzájárulás (`privacy_consent`) megvolt-e. |
| K | `Állapot` | te | lista | **Új** → **Visszahívva** → **Ajánlat kint** → **Megnyert** / **Elveszett** / **Nem releváns** |
| L | `Ajánlat összege` | te | szám (Ft) | Az írásos ajánlat összege. |
| M | `Ajánlat küldve` | te | `ÉÉÉÉ-HH-NN` | Mikor ment ki az ajánlat. **Ebből számol az utánkövetés.** |
| N | `Utolsó kapcsolat` | te | `ÉÉÉÉ-HH-NN` | Utolsó levél vagy hívás dátuma. Ha frissíted, az emlékeztető ettől számít. |
| O | `Következő lépés` | n8n / te | szöveg | Rövid teendő, pl. „telefon csütörtökön”. |
| P | `Emlékeztető küldve` | n8n | `ÉÉÉÉ-HH-NN` | A 3. workflow tölti ki, hogy ne küldjön kétszer. Ha új emlékeztetőt szeretnél, töröld ki. |
| Q | `Megjegyzés` | te | szöveg | Bármi más. |

## Beállítási tippek

- **Adatérvényesítés** (Adatok → Adatérvényesítés) a `K` oszlopra: legördülő lista a hat állapottal. Így nem lesz elírás, amitől az utánkövetés nem találná meg a sort.
- **Dátum** oszlopok (`M`, `N`, `P`): Formátum → Szám → Dátum, `ÉÉÉÉ-HH-NN` alakban.
- **Feltételes formázás:** a `K` oszlopban az „Új” sárga, az „Ajánlat kint” világoskék. Ránézésre látszik, mi vár rád.
- **Szűrőnézet** a „nyitott” ügyekre: Állapot = Új, Visszahívva vagy Ajánlat kint.

## Adatvédelem (GDPR)

- A táblázat személyes adatot tartalmaz: csak a te Google-fiókod érje el, megosztás nélkül.
- **Megőrzés:** a lezárt (Elveszett / Nem releváns) érdeklődéseket 6–12 hónap után töröld, ha nem lett belőlük megbízás. A megnyert ügyeknél a szerződés és a számla a számviteli szabályok szerinti ideig marad meg, de a táblázatban nem kell tovább tartani az üzenetet. A pontos megőrzési időt írd bele az adatkezelési tájékoztatóba is.
- Az n8n a futások adatait 14 napig őrzi (`EXECUTIONS_DATA_MAX_AGE` a `docker-compose.yml`-ben), utána törli.

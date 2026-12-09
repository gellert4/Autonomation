# DNS beállítása: 47ndigital.hu (Cloudflare)

Ezt a lépéssort **neked kell elvégezned** a Cloudflare felületén. Én semmit nem állítottam át.
Ellenőrizve a hivatalos dokumentációkban: 2026. december 8.

**Sorrend:** 1) weboldal-rekordok → 2) a PR #3 mergelése (ezzel kerül a `CNAME` fájl a main ágra) → 3) GitHub Pages beállítás → 4) e-mail-rekordok. Az e-mail rész független, előbb is mehet.

## 1. Weboldal (GitHub Pages)

Cloudflare → `47ndigital.hu` → **DNS → Records**. Ha van régi `A`, `AAAA` vagy `CNAME` rekord a `@` vagy `www` névre, **előbb töröld** (a regisztrátor parkolóoldala gyakran ilyen).

Mindegyiknél **Proxy status: DNS only** (szürke felhő). Proxy mellett a GitHub nem tud tanúsítványt kiadni a domainre.

| Típus | Név | Érték | Proxy | TTL |
|---|---|---|---|---|
| A | `@` | `185.199.108.153` | DNS only | Auto |
| A | `@` | `185.199.109.153` | DNS only | Auto |
| A | `@` | `185.199.110.153` | DNS only | Auto |
| A | `@` | `185.199.111.153` | DNS only | Auto |
| AAAA | `@` | `2606:50c0:8000::153` | DNS only | Auto |
| AAAA | `@` | `2606:50c0:8001::153` | DNS only | Auto |
| AAAA | `@` | `2606:50c0:8002::153` | DNS only | Auto |
| AAAA | `@` | `2606:50c0:8003::153` | DNS only | Auto |
| CNAME | `www` | `gellert4.github.io` | DNS only | Auto |

**Ne** vegyél fel `*` (wildcard) rekordot: a GitHub szerint ez domain-átvételi kockázat.

### A GitHub oldalán

1. **Domain igazolása (ajánlott, a merge előtt):** GitHub → jobb felső sarok → *Settings* → *Pages* → *Add a domain* → `47ndigital.hu`. A GitHub ad egy TXT rekordot (`_github-pages-challenge-gellert4` névvel). Vedd fel a Cloudflare-ben (DNS only), majd kattints a *Verify* gombra. Így más GitHub-fiók nem tudja a domainedet a saját oldalára kötni.
2. A PR #3 mergelése után: repó → *Settings* → *Pages* → *Custom domain*: `47ndigital.hu` (a `CNAME` fájl miatt ez magától kitöltődhet) → *Save*.
3. Várj, amíg a DNS-ellenőrzés zöld lesz és a tanúsítvány elkészül (néhány perc, de akár 24 óra is lehet), majd pipáld be az **Enforce HTTPS** lehetőséget.

### Ellenőrzés (PowerShell)

```powershell
Resolve-DnsName 47ndigital.hu -Type A
Resolve-DnsName 47ndigital.hu -Type AAAA
Resolve-DnsName www.47ndigital.hu -Type CNAME
```

Utána a böngészőben: `https://47ndigital.hu`, `https://www.47ndigital.hu` (a www-nek a csupasz domainre kell átirányítania), és a régi `https://gellert4.github.io/Autonomation/` címnek is át kell irányítania.

## 2. E-mail

A terv: **fogadás Cloudflare Email Routinggal** (`info@` és `gellert@` → a saját Gmail-fiókod), **küldés Gmailből** („Levél küldése más címről” funkcióval).

### Cloudflare Email Routing bekapcsolása

Cloudflare → `47ndigital.hu` → **Email → Email Routing → Get started**. A varázsló felajánlja a szükséges MX-, SPF- és DKIM-rekordokat: fogadd el őket (**Add records and enable**). Utána a *Routing rules* alatt: `info@47ndigital.hu` és `gellert@47ndigital.hu` → a Gmail-címed (a célcímet egy megerősítő levéllel igazolni kell).

A varázsló ezeket hozza létre:

| Típus | Név | Érték | Prioritás |
|---|---|---|---|
| MX | `@` | `route1.mx.cloudflare.net` | a Cloudflare adja |
| MX | `@` | `route2.mx.cloudflare.net` | a Cloudflare adja |
| MX | `@` | `route3.mx.cloudflare.net` | a Cloudflare adja |
| TXT | `cf2024-1._domainkey` | `v=DKIM1; h=sha256; k=rsa; p=…` (a kulcsot a Cloudflare adja) | – |
| TXT | `@` | SPF (lásd lent) | – |

> **Figyelem:** a Cloudflare két dokumentációs oldala eltérő MX-hostneveket mutat példaként (lásd BLOCKERS.md). **Mindig azt használd, amit a te fiókodban az Email Routing beállítási oldala mutat**, ne a fenti táblázatot másold kézzel.

### SPF – csak egy legyen!

Egy domainnek **csak egy** `v=spf1` kezdetű TXT rekordja lehet. Mivel Gmailből is küldesz, a Cloudflare által létrehozott SPF-et **szerkeszd át** erre:

| Típus | Név | Érték |
|---|---|---|
| TXT | `@` | `v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all` |

### DMARC

| Típus | Név | Érték |
|---|---|---|
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:info@47ndigital.hu` |

A `p=none` csak figyel, nem utasít el semmit. Néhány hét után, ha a jelentések rendben vannak, szigorítható `p=quarantine`-re.

### Küldés Gmailből a saját címről

Gmail → *Beállítások* → *Fiókok és importálás* → *Levél küldése más címről* → `gellert@47ndigital.hu`. SMTP-kiszolgáló: `smtp.gmail.com`, port 587, felhasználónév: a Gmail-címed, jelszó: egy **alkalmazásjelszó** (kétlépcsős azonosítás kell hozzá: Google-fiók → Biztonság → Alkalmazásjelszavak).

**Fontos korlát:** ingyenes Gmail-fiókból küldve a levelet a Google a saját (gmail.com) DKIM-kulcsával írja alá, nem a 47ndigital.hu-éval. Az SPF így átmegy, és a `p=none` DMARC mellett a levelek kézbesíthetők, de a hideg leveleknél a kézbesíthetőség gyengébb lehet. Ha ez gond lesz: Google Workspace (havidíjas) vagy egy tranzakciós e-mail-szolgáltató saját domaines DKIM-mel. Ezt most nem kell eldönteni.

### Ellenőrzés

```powershell
Resolve-DnsName 47ndigital.hu -Type MX
Resolve-DnsName 47ndigital.hu -Type TXT
Resolve-DnsName _dmarc.47ndigital.hu -Type TXT
Resolve-DnsName cf2024-1._domainkey.47ndigital.hu -Type TXT
```

Küldj egy levelet egy másik címről az `info@47ndigital.hu` címre, és nézd meg, megérkezik-e a Gmailbe. Aztán küldj egyet a `gellert@` címről egy külső címre, és a levél fejlécében (*Eredeti megjelenítése*) nézd meg: `SPF: PASS`, `DMARC: PASS`.

## 3. n8n (később)

Ha a `n8n/DEPLOY.md` szerint elindítod a szervert: `A` rekord, név `n8n`, érték a szerver IPv4-címe, **DNS only**. (IPv6 esetén egy `AAAA` rekord is.)

## Források

- GitHub – Managing a custom domain for your GitHub Pages site: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- GitHub – Verifying your custom domain: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- GitHub – Troubleshooting custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages
- Cloudflare – Email Routing DNS records: https://developers.cloudflare.com/email-routing/setup/email-routing-dns-records/
- Cloudflare – Email Routing postmaster: https://developers.cloudflare.com/email-routing/postmaster/
- Cloudflare – Email DNS records (SPF, DKIM, DMARC): https://developers.cloudflare.com/dns/manage-dns-records/how-to/email-records/

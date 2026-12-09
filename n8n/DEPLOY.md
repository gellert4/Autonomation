# n8n indítása Hetzner VPS-en (n8n.47ndigital.hu)

Ez egy lépésről lépésre útmutató. **Semmi nincs még telepítve**: a lépéseket neked kell végrehajtanod. A becsült idő kb. 1–1,5 óra, ha először csinálod.

Mi fut a szerveren: **n8n** (automatizálás), **Postgres** (az n8n adatbázisa), **Caddy** (automatikus HTTPS a Let's Encrypttől). Mindhárom Dockerben, a `docker-compose.yml` szerint.

## 0. Amit előre eldöntöttem (és miért)

- **Szerverméret:** egy kis, 2 vCPU / 4 GB RAM-os gép elég néhány tucat workflow-hoz. Az n8n dokumentációja szerint a memóriaigény a workflow-k és az adatmennyiség függvénye, ezért később lehet növelni. Válassz EU-s helyszínt (Németország vagy Finnország), hogy az ügyféladatok az EU-ban maradjanak.
- **Postgres** SQLite helyett: stabilabb mentés és több egyidejű futás.
- **Caddy** Nginx + Certbot helyett: egy négysoros konfig, és magától megújítja a tanúsítványt.

## 1. A szerver létrehozása (Hetzner Cloud Console)

1. https://console.hetzner.cloud → új projekt („47N”) → **Add Server**.
2. Location: Falkenstein vagy Nuremberg (DE) vagy Helsinki (FI). Image: **Ubuntu 24.04**. Type: a 2 vCPU / 4 GB-os osztás valamelyike.
3. **SSH key:** add hozzá a saját nyilvános kulcsodat. Ha nincs, Windowson PowerShellben: `ssh-keygen -t ed25519`, majd a `C:\Users\<név>\.ssh\id_ed25519.pub` tartalmát másold be.
4. Firewall: hozz létre egy tűzfalat, ami csak a **22 (SSH), 80 és 443 (TCP)** és a **443 (UDP)** portot engedi be. Rendeld a szerverhez.
5. Jegyezd fel a szerver **IPv4** (és IPv6) címét.

## 2. DNS a Cloudflare-en

1. Cloudflare → `47ndigital.hu` → DNS → **Add record**:
   - Type `A`, Name `n8n`, IPv4: a szerver címe, **Proxy status: DNS only** (szürke felhő).
   - Ha van IPv6: Type `AAAA`, Name `n8n`, a szerver IPv6 címe, szintén DNS only.
2. Miért DNS only: így a Caddy közvetlenül kér tanúsítványt. (Proxy mellett is működhet, de akkor a Cloudflare SSL-beállításait is igazítani kell; az egyszerűbb út a DNS only.)
3. Ellenőrzés a saját gépeden: `nslookup n8n.47ndigital.hu` → a szerver IP-címét kell mutatnia.

## 3. A szerver előkészítése

```bash
ssh root@A_SZERVER_IP_CIME

# frissítés
apt update && apt -y upgrade

# nem root felhasználó
adduser gellert
usermod -aG sudo gellert
rsync --archive --chown=gellert:gellert ~/.ssh /home/gellert

# Docker a hivatalos tárolóból (https://docs.docker.com/engine/install/ubuntu/)
apt -y install ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
apt update && apt -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker gellert

# automatikus biztonsági frissítések
apt -y install unattended-upgrades
dpkg-reconfigure -plow unattended-upgrades
```

Ezután jelentkezz be újra a saját felhasználóddal: `ssh gellert@A_SZERVER_IP_CIME`. Ha minden működik, érdemes az SSH-ban letiltani a root- és a jelszavas bejelentkezést (`/etc/ssh/sshd_config`: `PermitRootLogin no`, `PasswordAuthentication no`, majd `sudo systemctl restart ssh`).

## 4. A fájlok felmásolása

A saját gépedről (PowerShell, a repó `n8n` mappájából):

```powershell
scp docker-compose.yml Caddyfile .env.example gellert@A_SZERVER_IP_CIME:~/n8n/
```

(Előtte a szerveren: `mkdir ~/n8n`.)

## 5. A titkos értékek

A szerveren:

```bash
cd ~/n8n
cp .env.example .env
openssl rand -base64 32   # → POSTGRES_PASSWORD
openssl rand -hex 32      # → N8N_ENCRYPTION_KEY
nano .env                 # írd be az értékeket
chmod 600 .env
```

**Az `N8N_ENCRYPTION_KEY`-t mentsd el a jelszókezelődbe.** Ha elveszik, az n8n-ben mentett hitelesítő adatok (Gmail, Sheets, Telegram) nem állíthatók vissza.

## 6. Indítás

```bash
cd ~/n8n
docker compose up -d
docker compose ps          # mindhárom szolgáltatás "running" / "healthy"
docker compose logs -f caddy   # itt látszik, ha megvan a tanúsítvány
```

Nyisd meg: **https://n8n.47ndigital.hu**. Az első indításkor az n8n létrehozza a tulajdonosi fiókot: erős jelszót adj meg, és kapcsold be a kétlépcsős azonosítást (Settings → Personal → 2FA).

## 7. A workflow-k importálása és beállítása

1. n8n → **Workflows → Import from File** → a `workflows/` mappa három JSON-ja egyenként.
2. **Hitelesítő adatok** (Credentials → Add credential):
   - **Gmail OAuth2** és **Google Sheets OAuth2**: Google Cloud Console-ban egy projekt, a Gmail API és a Google Sheets API bekapcsolása, OAuth-kliens (Web application), az n8n által mutatott **redirect URL** megadása. Részletek: https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/
   - **Telegram**: a @BotFather-rel hozz létre egy botot, a kapott tokent add meg. A saját chat ID-dat úgy kapod meg, hogy írsz a botnak, majd megnyitod: `https://api.telegram.org/bot<TOKEN>/getUpdates`, és kikeresed a `chat.id` értéket.
3. Minden workflow-ban cseréld ki a helyőrzőket:
   - `IDE_A_GOOGLE_SHEETS_TABLAZAT_AZONOSITOJA` → a táblázat azonosítója (a táblázat URL-jében a `/d/` és a `/edit` közötti rész);
   - `IDE_A_TELEGRAM_CHAT_ID` → a chat ID-d;
   - a nodes-okon a „– állítsd be” nevű hitelesítő adatot cseréld a sajátodra.
4. A táblázat szerkezete: `CRM-SEMA.md`. Az első sorba pontosan ezek a fejlécek kerüljenek.
5. **Teszt:** töltsd ki a weboldal űrlapját egy saját címmel, és nézd meg az 1. workflow futását (Executions). Ellenőrizd, hogy a FormSubmit levélből minden mező bekerült-e a táblázatba. A FormSubmit levelének pontos HTML-szerkezetét nem tudtam ellenőrizni; ha valamelyik mező üres, a „Mezők kinyerése” node-ot kell igazítani.
6. Ha minden rendben, kapcsold **Active**-ra a workflow-kat.

**Az űrlaphoz nem kell nyúlni:** az 1. workflow a FormSubmit által küldött e-mailt figyeli. A webhook-ág arra az esetre van, ha később saját űrlapfeldolgozásra álltok át; addig maradhat kikapcsolva. Ha bekapcsolod, tegyél rá hitelesítést (Header Auth).

## 8. Mentés

A legegyszerűbb, napi mentés a szerveren (cron), 14 napos megőrzéssel:

```bash
mkdir -p ~/backup
crontab -e
# és add hozzá:
15 3 * * * cd ~/n8n && docker compose exec -T postgres pg_dump -U n8n n8n | gzip > ~/backup/n8n-$(date +\%F).sql.gz && find ~/backup -name 'n8n-*.sql.gz' -mtime +14 -delete
```

Emellett kapcsold be a Hetzner **Backups** funkcióját a szerveren (díja a szerverár százaléka), és időnként exportáld a workflow-kat JSON-ba ide, a repóba (hitelesítő adatok nélkül).

## 9. Frissítés

```bash
cd ~/n8n
# előtte mentés (8. pont)
nano .env                       # N8N_VERSION=új verzió
docker compose pull && docker compose up -d
docker compose logs -f n8n
```

Frissítés előtt olvasd el a kiadási jegyzeteket: https://docs.n8n.io/release-notes/

## Ha valami nem működik

| Tünet | Mit nézz meg |
|---|---|
| A böngésző nem éri el az oldalt | `nslookup n8n.47ndigital.hu` a jó IP-t adja-e; a Hetzner-tűzfalon nyitva van-e a 80 és 443; `docker compose ps` |
| Tanúsítványhiba | `docker compose logs caddy`. A Let's Encryptnek a 80-as porton is el kell érnie a szervert, és a rekord legyen „DNS only”. |
| Az n8n újraindul | `docker compose logs n8n`: jellemzően rossz Postgres-jelszó vagy hiányzó `N8N_ENCRYPTION_KEY` |
| A Gmail-trigger nem fut | A workflow aktív-e; a Gmail OAuth-hitelesítés lejárt-e (Google „Testing” módban 7 nap után lejárhat, ezért az OAuth-alkalmazást állítsd „In production”-re) |

## Források

- n8n Docker Compose telepítés: https://docs.n8n.io/hosting/installation/server-setups/docker-compose/
- n8n környezeti változók: https://docs.n8n.io/hosting/configuration/environment-variables/
- Caddy reverse proxy: https://caddyserver.com/docs/quick-starts/reverse-proxy
- Docker Engine Ubuntu-ra: https://docs.docker.com/engine/install/ubuntu/

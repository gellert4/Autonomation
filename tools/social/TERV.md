# Automatikus posztolás: terv (Instagram, Facebook, TikTok)

> Állapot: **terv és váz.** A `scheduler.py` csak `--dry-run` módban fut, éles API-hívást nem tartalmaz. Semmilyen fiók, alkalmazás vagy regisztráció nem készült.
> A leírtakat 2026. december 8-án ellenőriztem a hivatalos fejlesztői dokumentációkban. Az API-k gyakran változnak, élesítés előtt nézd meg újra a forrásokat.

## Röviden

| Platform | Mi lehetséges API-n keresztül | Fő akadály | Javaslat |
|---|---|---|---|
| **Instagram** | Kép, karusszel (legfeljebb 10 elem), Reels, story; konténer alapú, kétlépcsős publikálás | Professional (üzleti vagy alkotói) fiók és egy Meta-alkalmazás kell. A saját fiókodhoz nem kell App Review, ha az alkalmazás fejlesztői módban marad, és te vagy benne a szerepkörrel rendelkező felhasználó. | **Igen, ezzel kezdd.** |
| **Facebook-oldal** | Szöveges, képes, videós és Reels poszt az oldalra | Oldaltoken a `pages_manage_posts` jogosultsággal | **Igen**, ugyanazzal a Meta-alkalmazással. |
| **TikTok** | Videó és fotó (Content Posting API, Direct Post) | **Audit nélkül csak privát (SELF_ONLY) poszt**, legfeljebb 5 felhasználó / 24 óra. A nyilvános posztoláshoz a TikTok auditja kell. | **Egyelőre kézzel posztolj**, vagy töltsd fel vázlatként (Upload / „inbox” mód), és a telefonon tedd közzé. |

Az időbefektetés és a kockázat alapján az ésszerű sorrend: **1. Meta (Instagram + Facebook) automatizálva, 2. TikTok kézzel**, és csak akkor auditra adni, ha a posztolás már rendszeres.

## Instagram (Meta Graph API)

**Kétféle bejelentkezés létezik**:
- *Instagram API Facebook-bejelentkezéssel* (`graph.facebook.com`): az Instagram-fióknak egy Facebook-oldalhoz kell kapcsolódnia. Jogosultságok: `instagram_basic`, `instagram_content_publish`, `pages_read_engagement` (és az oldal kiválasztásához `pages_show_list`).
- *Instagram API Instagram-bejelentkezéssel* (`graph.instagram.com`): nem kell hozzá Facebook-oldal. Jogosultság: `instagram_business_basic`, `instagram_business_content_publish`.

A MotoQueue már a Facebook-bejelentkezéses változatot használja (`graph.facebook.com`), és mivel a Facebook-oldalra is posztolni szeretnénk, **ezt javaslom**: egy alkalmazás, egy oldaltoken, két platform.

**Publikálás menete (karusszel):**
1. Minden képhez egy elem-konténer: `POST /{ig-user-id}/media` a `image_url` és `is_carousel_item=true` paraméterrel. **A képnek nyilvánosan elérhető URL-en kell lennie** a hívás pillanatában. Erre jó a GitHub Pages (`https://47ndigital.hu/content/...`), de ott minden kép nyilvános lesz, ezért csak a posztolandó képek kerülhetnek oda.
2. Karusszel-konténer: `POST /{ig-user-id}/media` a `media_type=CAROUSEL`, `children=<id1,id2,...>` (legfeljebb 10) és `caption` paraméterekkel.
3. Közzététel: `POST /{ig-user-id}/media_publish` a `creation_id=<konténer>` paraméterrel.

**Korlát:** fiókonként 24 óra alatt legfeljebb **50** API-n keresztül közzétett poszt (a karusszel egynek számít). Heti 3 poszthoz ez bőven elég.

**Képformátum:** a dokumentáció a JPEG-et adja meg képformátumként. A `render.py` PNG-t ad, ezért feltöltés előtt át kell alakítani JPEG-be (a váz ezt jelzi). Élesítés előtt nézd meg az aktuális követelményt a referenciában.

## Facebook-oldal

- Képes poszt: `POST /{page-id}/photos` (`url` vagy feltöltés, `caption`). Több kép: először `published=false` fotók, majd `POST /{page-id}/feed` az `attached_media` paraméterrel.
- Reels: `POST /{page-id}/video_reels` (start → feltöltés → finish); ezt a MotoQueue `meta_reels.py` már megvalósítja.
- Jogosultság: `pages_manage_posts`, `pages_read_engagement`, oldaltoken.

## TikTok (Content Posting API)

- Két mód: **Direct Post** (közvetlen közzététel, `video.publish` scope) és **Upload** (a tartalom a felhasználó TikTok-postafiókjába kerül vázlatként, ott kell befejezni, `video.upload` scope).
- **Audit nélkül** a Direct Post csak **privát** (SELF_ONLY) láthatósággal működik, és 24 óra alatt legfeljebb 5 felhasználó posztolhat az alkalmazáson keresztül. A hiba ilyenkor: `unaudited_client_can_only_post_to_private_accounts`.
- Fotóposzt: `POST /v2/post/publish/content/init/` a `media_type=PHOTO` paraméterrel, a képek URL-ről (`PULL_FROM_URL`). Az URL-ek domainjét a TikTok fejlesztői portálján igazolni kell.
- Létrehozónként naponta nagyjából 15 poszt a felső határ (az összes alkalmazáson keresztül együtt).
- Az audit során a TikTok a felhasználói felületet is vizsgálja (a felhasználó választhassa ki a láthatóságot, lássa az előnézetet, és kifejezetten hozzá kell járulnia). Egy belső, egyszemélyes eszköznek ez aránytalanul sok munka.

## Amit neked kell kézzel megcsinálnod (Meta)

| # | Lépés | Becsült idő |
|---|---|---|
| 1 | Instagram-fiók átállítása **Professional** (üzleti) fiókra: Instagram → Beállítások → Fióktípus és eszközök | 5 perc |
| 2 | **Facebook-oldal** létrehozása (47N Digital), és az Instagram-fiók összekapcsolása vele (Meta Business Suite → Beállítások → Fiókok) | 15 perc |
| 3 | **Meta-fejlesztői fiók**: https://developers.facebook.com, bejelentkezés a saját Facebook-fiókoddal; telefonszám-ellenőrzés kellhet | 10 perc |
| 4 | **Alkalmazás létrehozása** (típus: Business), a termékek közül az *Instagram* (Facebook-bejelentkezéssel) hozzáadása | 15 perc |
| 5 | **Token**: a Graph API Explorerben a fenti jogosultságokkal felhasználói token, cseréje hosszú élettartamú tokenre, abból oldaltoken (a MotoQueue `META-BEALLITAS.md` lépései szerint) | 20–30 perc |
| 6 | A `tools/social/.env` kitöltése a `.env.example` alapján (a `.env` a `.gitignore` miatt nem kerül a gitbe) | 5 perc |
| 7 | Próba `--dry-run`-nal, majd az éles hívások megírása után egy saját, privát teszt | – |

**Jóváhagyási idők:**
- Ha csak a saját oldaladra és Instagram-fiókodra posztolsz, és az alkalmazás **fejlesztői módban** marad, **nem kell App Review**: a szerepkörrel rendelkező felhasználók (te) fiókjaival a jogosultságok működnek.
- Ha mások fiókjára is posztolnál (például ügyfeleknek szolgáltatásként), **App Review** és üzleti ellenőrzés (Business Verification) kell. Ennek időtartama változó; a Meta nem ad rá garantált határidőt, a fejlesztői közösségben jellemzően napok–hetek.
- A TikTok-audit időtartama szintén nincs garantálva. A TikTok a beküldött anyagok alapján dönt, és el is utasíthatja.

## Mit lehet újrahasznosítani a MotoQueue / MotoSync kódból

A helyi `programming/motoqueue` repót **csak olvastam, nem módosítottam** (a mappában vannak más, nem commitolt változások, azokhoz sem nyúltam).

| MotoQueue-elem | Mire jó itt | Hogyan |
|---|---|---|
| `meta_reels.py` – `load_settings`, `MetaSettings`, `redact`, `checked`, `MetaError` (átmeneti hibakódok listájával) | A Meta-hívások hibakezelése, a token kitakarása a naplóból, újrapróbálható hibák felismerése | **Átvehető szinte változatlanul.** Ez a legértékesebb rész. |
| `meta_reels.py` – `InstagramReels`, `FacebookReels` (feltöltés, állapot kivárása, közzététel) | Reels-posztolás a 47N-fiókokra | Átvehető. A karusszelhez egy új `InstagramCarousel` osztály kell (lásd fent: elem-konténerek → karusszel-konténer → közzététel). |
| `config.py` – `load_env` | `.env` beolvasása külső függőség nélkül | Átvehető (a váz már egy hasonló, egyszerűsített változatot használ). |
| `config.py` – TOML-konfig, időpontok ellenőrzése | Posztolási időpontok beállítása | Részben: itt elég egy CSV-alapú terv (`plan.example.csv`). |
| `core.py` – SQLite-állapot, `ellenőrizd` állapot a publikálás előtt, fájlzár | Hogy egy poszt ne menjen ki kétszer | **Az ötlet átvehető**, a kód nem: a `lock()` csak Windowson fut (`msvcrt`), és a séma TikTok-videókra szól. |
| `platforms.py` – YouTube OAuth | – | Nem kell. |
| `galleries.py`, `media.py`, yt-dlp letöltés | – | Nem kell: itt a tartalom saját, nem TikTokról jön. |
| `archive.py` – dry-run jelentés | Dry-run kimenet formája | Ötletként. |

**Javasolt út:** amikor élesítesz, a `meta_reels.py`-t **másold át** ide (`tools/social/meta.py` néven), ne importáld a MotoQueue mappájából. Így a két projekt függetlenül változhat, és a MotoQueue-hoz nem kell nyúlni.

## A váz használata

```powershell
cd "C:\Users\Gellért Szalai\programming\Autonomation\tools\social"
Copy-Item .env.example .env        # kitölteni csak élesítéskor kell
python scheduler.py --dry-run      # a plan.example.csv alapján megmutatja, mi menne ki, és mikor
python scheduler.py --dry-run --plan sajat-terv.csv --today 2026-12-14
```

A `--dry-run` nélkül a program leáll, és kiírja, hogy az éles hívások még nincsenek megírva. Ez szándékos.

## Források

- Instagram tartalompublikálás: https://developers.facebook.com/docs/instagram-platform/content-publishing/
- IG User Media referencia (karusszel, `children`): https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
- Instagram API Instagram-bejelentkezéssel: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing
- Facebook-oldal Reels: https://developers.facebook.com/docs/video-api/guides/reels-publishing
- Meta App Review: https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review
- TikTok Content Posting API – kezdés: https://developers.tiktok.com/doc/content-posting-api-get-started
- TikTok Direct Post referencia: https://developers.tiktok.com/doc/content-posting-api-reference-direct-post
- TikTok fotóposzt: https://developers.tiktok.com/doc/content-posting-api-reference-photo-post
- TikTok tartalommegosztási irányelvek (audit, korlátok): https://developers.tiktok.com/doc/content-sharing-guidelines
- TikTok médiaátvitel (URL-domain igazolása): https://developers.tiktok.com/doc/content-posting-api-media-transfer-guide

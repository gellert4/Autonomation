# Ügyfélszerző eszközök (levelet nem küldenek)

| Fájl | Mire jó |
|---|---|
| `audit_site.py` | Egy weboldal gyors ellenőrzése: HTTPS, mobil viewport, betöltési idő, cím, meta description, űrlap, elérhetőségek. JSON + magyar összefoglaló. |
| `draft_emails.py` | CSV-ből személyre szabott hideglevél-**vázlatokat** ír a `drafts/` mappába. Nem küld semmit. |
| `leads.example.csv` | Minta a CSV oszlopaihoz, kitalált sorokkal. |
| `sablonok.md` | Első levél, két utánkövetés, válasz érdeklődőnek. |
| `JOGI-MEGJEGYZES.md` | Mit kell betartani (GDPR, Grt.). **Olvasd el küldés előtt.** |

Csak a Python standard könyvtárát használják, nem kell semmit telepíteni.

## Futtatás Windowson

1. Python 3.10 vagy újabb kell. Ellenőrzés PowerShellben:
   ```powershell
   python --version
   ```
   Ha nincs: https://www.python.org/downloads/ (telepítéskor pipáld be az „Add python.exe to PATH” lehetőséget).
2. Lépj a mappába:
   ```powershell
   cd "C:\Users\Gellért Szalai\programming\Autonomation\tools\outreach"
   ```
3. Egy oldal ellenőrzése:
   ```powershell
   python audit_site.py https://www.rozsaapartman.com
   ```
4. Saját lista: másold le a mintát `leads.csv` néven, és töltsd ki (Excelben is lehet, mentéskor „CSV UTF-8” formátumot válassz):
   ```powershell
   Copy-Item leads.example.csv leads.csv
   ```
   Oszlopok: `cegnev, iparag, telepules, weboldal, email, telefon, forras, megjegyzes`, és egy kiegészítő `cegforma` oszlop (`kft`, `bt`, `ev` …). A `forras` oszlopba írd be, honnan van az elérhetőség (például „a cég weboldalának kapcsolati oldala, 2026.12.10.”).
5. Vázlatok:
   ```powershell
   python draft_emails.py leads.csv
   ```
   Az eredmény a `drafts\` mappában van: cégenként egy `.txt` vázlat és egy `.audit.json`. Ha csak a formátumot akarod kipróbálni internet nélkül: `python draft_emails.py leads.example.csv --no-audit`.
6. **Minden vázlatot olvass át**, írd át, ami nem stimmel, és kézzel küldd el a gellert@47ndigital.hu címről.

A `leads.csv` és a `drafts\` mappa a `.gitignore` miatt nem kerül fel a GitHubra, mert valódi cégek adatai vannak benne.

## Mire figyelj

- A vázlat elején álló **FIGYELEM** sorokat (egyéni vállalkozó, hiányzó adatforrás) nem szabad figyelmen kívül hagyni.
- Az ellenőrzés csak a nyitóoldalt nézi, és a „betöltési idő” csak a HTML letöltése, nem egy teljes Lighthouse-mérés. Ha egy észrevétel nem stimmel, töröld a levélből.
- A demólinkek a `https://47ndigital.hu/demo/...` címre mutatnak. Amíg a domain nem él, a `https://gellert4.github.io/Autonomation/demo/...` címet használd.

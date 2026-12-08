# Közösségi posztolás (terv + váz)

- `TERV.md` – mit tud a Meta és a TikTok API-ja, mit kell kézzel beállítani, mennyi a jóváhagyási idő, mit lehet a MotoQueue-ból újrahasznosítani. **Ezt olvasd el először.**
- `scheduler.py` – ütemezővázlat. Csak `--dry-run` módban fut, éles API-hívás nincs benne.
- `plan.example.csv` – posztolási terv mintája (dátum, idő, típus, platformok, média, szöveg).
- `.env.example` – a szükséges kulcsok helyőrzőkkel. A valódi `.env` nem kerül a gitbe.

Futtatás Windowson (csak Python kell, külső csomag nem):

```powershell
cd "C:\Users\Gellért Szalai\programming\Autonomation\tools\social"
python scheduler.py --dry-run
```

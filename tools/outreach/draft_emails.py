#!/usr/bin/env python3
"""Hideglevél-VÁZLATOK készítése egy CSV-ből. Levelet NEM küld.

Minden sorhoz:
  1. ha van weboldal, lefuttatja az audit_site.py ellenőrzését,
  2. kiválaszt 1–2 valódi, konkrét észrevételt,
  3. rövid, személyre szabott vázlatot ír a drafts/ mappába (.txt).

A vázlatot mindig olvasd át és javítsd kézzel, mielőtt bárkinek elküldöd.
Egyéni vállalkozónak (cegforma = ev) a program figyelmeztetést ír a vázlat elejére:
a JOGI-MEGJEGYZES.md szerint neki e-mailben csak előzetes hozzájárulással szabad reklámot küldeni.

Használat:
    python draft_emails.py leads.csv
    python draft_emails.py leads.csv --no-audit     # weboldal-ellenőrzés nélkül (offline próba)
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys
import unicodedata
from pathlib import Path

from audit_site import audit

SENDER_NAME = "Szalai Gellért"
SENDER_MAIL = "gellert@47ndigital.hu"
SITE = "https://47ndigital.hu"
DEMOS = {
    "fodrászat": "demo/kokeny-hajszalon/",
    "szépségszalon": "demo/kokeny-hajszalon/",
    "panzió": "demo/nadirigo-apartmanhaz/",
    "apartman": "demo/nadirigo-apartmanhaz/",
    "szállás": "demo/nadirigo-apartmanhaz/",
    "autószerviz": "demo/csavarkulcs-autoszerviz/",
    "szerviz": "demo/csavarkulcs-autoszerviz/",
}
# Az audit üzeneteiből levélbe illő, emberi mondatok (legfeljebb kettő kerül be)
OBSERVATIONS = [
    ("Nincs működő HTTPS", "a weboldalatok nem nyílik meg biztonságos (https) kapcsolattal, ezért egyes böngészők „Nem biztonságos” figyelmeztetést mutatnak a látogatóknak"),
    ("nem irányít át a biztonságos", "a http:// címről nem irányít át az oldal a biztonságos https:// változatra, így néhány látogató a figyelmeztetős változatot látja"),
    ("Nincs mobilra állított viewport", "telefonon az oldal kicsinyítve jelenik meg, nagyítani kell, hogy olvasható legyen"),
    ("Nincs kapcsolatfelvételi", "a nyitóoldalon nincs ajánlatkérő vagy időpontkérő űrlap, így aki este nézelődik, csak telefonon vagy e-mailben tud jelentkezni"),
    ("nem kattintható", "a telefonszám mobilon nem kattintható, ezért nem lehet egy érintéssel felhívni benneteket"),
    ("Lassú betöltés", "az oldal lassan töltődik be, mobilneten ez sok látogatót elriaszt"),
    ("Nincs meta description", "a Google-találat alatti rövid leírást nem ti adjátok meg, hanem a Google választ helyette szöveget"),
    ("Nagyon rövid oldalcím", "a Google-találat címéből nem derül ki, mivel foglalkoztok és hol"),
    ("Nincs oldalcím", "az oldalnak nincs címe, ami a Google-találatban megjelenne"),
]
SOLE_TRADER = {"ev", "e.v.", "egyéni vállalkozó", "egyeni vallalkozo"}


def slug(text: str) -> str:
    t = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-") or "ceg"


def article(name: str) -> str:
    """Határozott névelő: magánhangzóval kezdődő név előtt „az”."""
    return "az" if name[:1].lower() in "aáeéiíoóöőuúüű" else "a"


def pick_observations(result: dict | None) -> list[str]:
    if not result or not result.get("reachable"):
        return []
    found = []
    for key, sentence in OBSERVATIONS:
        if any(key in issue for issue in result.get("issues", [])):
            found.append(sentence)
        if len(found) == 2:
            break
    return found


def demo_link(industry: str) -> str | None:
    industry = industry.lower()
    for key, path in DEMOS.items():
        if key in industry:
            return f"{SITE}/{path}"
    return None


def subject_for(row: dict, obs: list[str]) -> str:
    name = row["cegnev"].strip()
    if not row.get("weboldal"):
        return f"Weboldal {article(name)} {name} számára – ingyenes bemutatóoldal"
    if obs:
        return f"{name}: {'két apróság' if len(obs) > 1 else 'egy apróság'} a weboldalatokon, amit gyorsan lehet javítani"
    return f"{name}: ötlet az online ajánlatkéréshez"


def body_for(row: dict, obs: list[str], result: dict | None) -> str:
    name = row["cegnev"].strip()
    town = row.get("telepules", "").strip()
    industry = row.get("iparag", "").strip()
    demo = demo_link(industry)
    lines = ["Jó napot!", ""]
    intro = f"Szalai Gellért vagyok, Alsóörsön élek, és {('Veszprém megyei' if town else 'helyi')} kisvállalkozásoknak készítek weboldalt és egyszerű automatizálást."
    lines.append(intro)
    if not row.get("weboldal"):
        lines.append(f"Kerestem {article(name)} {name} weboldalát, de nem találtam saját oldalt.")
    elif result is None:
        lines.append(f"Megnéztem {article(name)} {name} weboldalát, és [ÍRJ IDE 1–2 KONKRÉT, VALÓDI ÉSZREVÉTELT AZ OLDALUKRÓL].")
    elif obs:
        lines.append(f"Megnéztem {article(name)} {name} weboldalát, és {'két dolgot' if len(obs) > 1 else 'egy dolgot'} vettem észre:")
        for o in obs:
            lines.append(f"  – {o[0].upper() + o[1:]}.")
    else:
        lines.append(f"Megnéztem {article(name)} {name} weboldalát. Rendben van, de szerintem az ajánlatkérést és a visszaigazolást még egyszerűbbé lehetne tenni.")
    lines.append("")
    offer = "Szívesen készítek nektek egy ingyenes, kötelezettségmentes bemutatóoldalt, hogy lássátok, hogyan nézhetne ki, és hogyan jönnének be rajta az időpont- vagy ajánlatkérések."
    lines.append(offer)
    if demo:
        lines.append(f"Egy hasonló, kitalált vállalkozásnak készült példa itt látható: {demo}")
    lines += ["", "Ha érdekel benneteket, elég egy rövid válasz, és egyeztetünk egy 15 perces telefont. Ha nem, semmi gond.", "",
              "Üdvözlettel:", SENDER_NAME, "47N Digital – weboldal és automatizálás", f"{SENDER_MAIL} · {SITE}", "",
              "—",
              f"Az e-mail-címet ebből a forrásból vettem: {row.get('forras', '').strip() or '(add meg a forrást!)'}. "
              "Ha nem szeretnétek több levelet tőlem, elég egy „leiratkozom” válasz, és több üzenetet nem küldök."]
    return "\n".join(lines)


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Hideglevél-vázlatok készítése CSV-ből. Levelet nem küld.")
    ap.add_argument("csv")
    ap.add_argument("--out", default=str(Path(__file__).with_name("drafts")))
    ap.add_argument("--no-audit", action="store_true", help="ne ellenőrizze a weboldalakat")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    with open(args.csv, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    required = {"cegnev", "iparag", "telepules", "weboldal", "email", "telefon", "forras", "megjegyzes"}
    missing = required - set(rows[0].keys() if rows else [])
    if missing:
        print(f"Hiányzó oszlop(ok) a CSV-ben: {', '.join(sorted(missing))}", file=sys.stderr)
        return 1

    for row in rows:
        result = None
        if row.get("weboldal") and not args.no_audit:
            try:
                result = audit(row["weboldal"])
            except Exception as e:  # noqa: BLE001
                result = {"reachable": False, "issues": [f"Hiba az ellenőrzésnél: {e}"]}
        obs = pick_observations(result)
        header = [f"Címzett: {row.get('email', '').strip() or '(nincs e-mail)'}",
                  f"Tárgy: {subject_for(row, obs)}",
                  f"Feladó: {SENDER_NAME} <{SENDER_MAIL}>"]
        warnings = []
        if row.get("cegforma", "").strip().lower() in SOLE_TRADER:
            warnings.append("FIGYELEM: egyéni vállalkozó (természetes személy). A Grt. 6. § szerint e-mailben csak "
                            "előzetes, kifejezett hozzájárulással kaphat reklámot. Ezt a vázlatot NE küldd el e-mailben; "
                            "lásd JOGI-MEGJEGYZES.md.")
        if not row.get("forras", "").strip():
            warnings.append("FIGYELEM: hiányzik az adatforrás. Küldés előtt add meg, honnan van az e-mail-cím.")
        if result and not result.get("reachable") and row.get("weboldal"):
            warnings.append("Megjegyzés: a weboldal nem volt elérhető az ellenőrzéskor, nézd meg kézzel.")
        text = "\n".join(warnings + ([""] if warnings else []) + header + ["", body_for(row, obs, result), ""])
        name = slug(row["cegnev"])
        (out / f"{name}.txt").write_text(text, encoding="utf-8")
        if result:
            (out / f"{name}.audit.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"vázlat: {out / (name + '.txt')}" + ("  [FIGYELMEZTETÉS]" if warnings else ""))
    print("Kész. Levél nem ment ki: a vázlatokat kézzel nézd át és küldd el.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

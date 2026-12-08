#!/usr/bin/env python3
"""Posztütemező VÁZ (Instagram, Facebook, TikTok). Csak --dry-run módban fut, éles hívást NEM tartalmaz.

Beolvassa:
  - a .env fájlt (minta: .env.example). Csak azt nézi meg, mely kulcsok vannak kitöltve, értéket nem ír ki.
  - a posztolási tervet (CSV, minta: plan.example.csv).
Kiírja, mi menne ki, mikor, melyik platformra, és mi hiányzik hozzá.

Használat:
    python scheduler.py --dry-run
    python scheduler.py --dry-run --plan sajat-terv.csv --today 2026-12-14
"""
from __future__ import annotations

import argparse
import csv
import os
import re
import sys
from datetime import date, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent

REQUIRED = {
    "instagram": ["META_GRAPH_VERSION", "META_IG_USER_ID", "META_PAGE_ACCESS_TOKEN", "PUBLIC_MEDIA_BASE_URL"],
    "facebook": ["META_GRAPH_VERSION", "META_PAGE_ID", "META_PAGE_ACCESS_TOKEN", "PUBLIC_MEDIA_BASE_URL"],
    "tiktok": ["TIKTOK_CLIENT_KEY", "TIKTOK_ACCESS_TOKEN"],
}
LIMITS = {"instagram": 50, "facebook": None, "tiktok": 15}   # poszt / 24 óra (lásd TERV.md)
PLACEHOLDER = re.compile(r"^(|IDE_.*|CSERELD.*|xxx+)$", re.I)


def load_env(path: Path) -> dict[str, str]:
    """Egyszerű KEY=VALUE olvasó, külső csomag nélkül (a MotoQueue config.load_env mintájára)."""
    env: dict[str, str] = {}
    if not path.is_file():
        return env
    for raw in path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        value = value.strip().strip('"').strip("'")
        env[key.strip()] = value
    return env


def media_files(row: dict) -> list[Path]:
    src = (REPO / row["media"]).resolve()
    if src.is_dir():
        return sorted(src.glob("*.png")) + sorted(src.glob("*.jpg")) + sorted(src.glob("*.mp4"))
    return [src] if src.exists() else []


def check_row(row: dict, env: dict[str, str]) -> list[str]:
    problems = []
    files = media_files(row)
    if not files:
        problems.append(f"nincs ilyen média: {row['media']}")
    kind = row["tipus"].strip().lower()
    if kind == "karusszel":
        if len(files) > 10:
            problems.append(f"{len(files)} kép: az Instagram-karusszel legfeljebb 10 elemű")
        if any(f.suffix.lower() == ".png" for f in files):
            problems.append("PNG-képek: Instagramhoz JPEG-be kell alakítani feltöltés előtt")
    if kind == "reels" and not any(f.suffix.lower() == ".mp4" for f in files):
        problems.append("reelshez MP4 videó kell")
    if not row.get("szoveg", "").strip():
        problems.append("üres posztszöveg")
    for platform in [p.strip() for p in row["platformok"].split("+") if p.strip()]:
        if platform not in REQUIRED:
            problems.append(f"ismeretlen platform: {platform}")
            continue
        missing = [k for k in REQUIRED[platform] if PLACEHOLDER.match(env.get(k, "") or "")]
        if missing:
            problems.append(f"{platform}: hiányzó .env-kulcs(ok): {', '.join(missing)}")
        if platform == "tiktok":
            problems.append("tiktok: audit nélkül csak privát poszt lehetséges (lásd TERV.md); ezt kézzel posztold")
    return problems


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Posztütemező váz. Csak --dry-run módban fut.")
    ap.add_argument("--dry-run", action="store_true", help="csak kiírja, mi történne (kötelező)")
    ap.add_argument("--plan", default=str(HERE / "plan.example.csv"))
    ap.add_argument("--env", default=str(HERE / ".env"))
    ap.add_argument("--today", help="ÉÉÉÉ-HH-NN; alapértelmezés: a mai nap")
    args = ap.parse_args()

    if not args.dry_run:
        print("Az éles posztolás még nincs megírva (szándékosan). Futtasd --dry-run kapcsolóval. Lásd TERV.md.", file=sys.stderr)
        return 2

    env = load_env(Path(args.env))
    filled = sorted(k for k, v in env.items() if not PLACEHOLDER.match(v))
    print(f".env: {args.env} – {'nem található, a kulcsok hiányoznak' if not env else f'{len(filled)} kitöltött kulcs'}")
    if filled:
        print("  kitöltve: " + ", ".join(filled))   # csak a kulcsok neve, érték soha

    today = date.fromisoformat(args.today) if args.today else date.today()
    with open(args.plan, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    rows.sort(key=lambda r: (r["datum"], r["ido"]))
    per_day: dict[tuple[str, str], int] = {}
    print(f"Terv: {args.plan} – {len(rows)} poszt; mai nap: {today.isoformat()}\n")
    for row in rows:
        when = datetime.fromisoformat(f"{row['datum']}T{row['ido']}")
        status = "MÚLT" if when.date() < today else ("MA" if when.date() == today else "jövő")
        platforms = [p.strip() for p in row["platformok"].split("+") if p.strip()]
        for p in platforms:
            per_day[(row["datum"], p)] = per_day.get((row["datum"], p), 0) + 1
        files = media_files(row)
        print(f"[{status:4}] {when:%Y-%m-%d %H:%M}  {row['tipus']:9} → {', '.join(platforms)}")
        print(f"        média: {row['media']} ({len(files)} fájl)")
        print(f"        szöveg: {row['szoveg'][:90]}{'…' if len(row['szoveg']) > 90 else ''}")
        for prob in check_row(row, env):
            print(f"        ! {prob}")
        print(f"        → DRY-RUN: nem ment ki semmi.")
    for (day, p), n in per_day.items():
        if LIMITS.get(p) and n > LIMITS[p]:
            print(f"! {day} {p}: {n} poszt, több mint a napi korlát ({LIMITS[p]})")
    return 0


if __name__ == "__main__":
    sys.exit(main())

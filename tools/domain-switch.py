#!/usr/bin/env python3
"""Átírja az oldal abszolút címeit és a nyilvános kapcsolati e-mailt a saját domainre.

Miért kell: a PR #3 (custom-domain-47ndigital) a régi oldalakat már átírja a https://47ndigital.hu/ címre,
de az azután készült oldalakat (munkáim, iparági oldalak, tudástár, sitemap-bejegyzések) nem ismeri.
Ha a PR #3 bekerült a main-be, rebase után futtasd le ezt a szkriptet.

Az űrlap action címéhez (https://formsubmit.co/...) NEM nyúl: az élő automatizálás arra épül.

Használat (a repó gyökeréből):
    python tools/domain-switch.py           # csak kiírja, mit változtatna
    python tools/domain-switch.py --write   # végrehajtja
"""
import pathlib
import re
import sys

OLD_BASE = "https://gellert4.github.io/Autonomation/"
NEW_BASE = "https://47ndigital.hu/"
OLD_MAIL = "szalai2003@gmail.com"
NEW_MAIL = "info@47ndigital.hu"
# Az e-mail cserébe nem tartozik bele a FormSubmit action címe
MAIL_RE = re.compile(r"(?<!formsubmit\.co/)" + re.escape(OLD_MAIL))
SKIP_DIRS = {".git", "node_modules", "tools", "n8n", "docs", "content", "research"}
EXTS = {".html", ".xml", ".txt", ".webmanifest"}


def main() -> int:
    write = "--write" in sys.argv
    root = pathlib.Path(__file__).resolve().parent.parent
    changed = 0
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.suffix not in EXTS:
            continue
        if any(part in SKIP_DIRS for part in path.relative_to(root).parts):
            continue
        text = path.read_text(encoding="utf-8")
        new = text.replace(OLD_BASE, NEW_BASE)
        new = MAIL_RE.sub(NEW_MAIL, new)
        if new != text:
            changed += 1
            n_url = text.count(OLD_BASE)
            n_mail = len(MAIL_RE.findall(text))
            print(f"{path.relative_to(root)}: {n_url} URL, {n_mail} e-mail")
            if write:
                path.write_text(new, encoding="utf-8", newline="\n")
    print(f"{changed} fájl {'módosítva' if write else 'változna (futtasd --write kapcsolóval)'}")
    # Biztonsági ellenőrzés: az űrlap action címe maradjon érintetlen
    for form_page in ("index.html", "en/index.html"):
        p = root / form_page
        if p.exists() and f"formsubmit.co/{OLD_MAIL}" not in p.read_text(encoding="utf-8"):
            print(f"FIGYELEM: {form_page}: az űrlap action címe megváltozott!", file=sys.stderr)
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

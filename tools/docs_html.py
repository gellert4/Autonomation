#!/usr/bin/env python3
"""A docs/*.md fájlokból nyomtatható HTML-t készít (docs/nyomtathato/*.html), a vízszintes 47N-logóval.

Csak a Python standard könyvtárát használja. A Markdown-támogatás szándékosan egyszerű:
címsorok, bekezdések, felsorolások (pipálható is), táblázatok, idézet, félkövér, dőlt, kód, linkek, vízszintes vonal.

Futtatás (a repó gyökeréből):
    python tools/docs_html.py
Nyomtatás / PDF: nyisd meg a HTML-t böngészőben → Ctrl+P → „Mentés PDF-ként”.
"""
from __future__ import annotations

import html
import re
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SRC = REPO / "docs"
OUT = SRC / "nyomtathato"

CSS = """
@font-face { font-family: "Schibsted Grotesk"; font-weight: 400 900; font-display: swap;
  src: url("../../assets/fonts/schibsted-grotesk-latin-ext-wght-normal.woff2") format("woff2"); unicode-range: U+0100-02AF; }
@font-face { font-family: "Schibsted Grotesk"; font-weight: 400 900; font-display: swap;
  src: url("../../assets/fonts/schibsted-grotesk-latin-wght-normal.woff2") format("woff2"); }
:root { --bazalt:#1F2528; --meszko:#F2F3EF; --jade:#0F6E5C; --to:#BFE3D6; }
* { box-sizing: border-box; }
body { font-family: "Schibsted Grotesk", system-ui, sans-serif; color: var(--bazalt); background: #fff; margin: 0; font-size: 11pt; line-height: 1.5; }
.page { max-width: 190mm; margin: 0 auto; padding: 14mm 12mm 18mm; }
header.doc { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--jade); padding-bottom: 6mm; margin-bottom: 8mm; }
header.doc img { height: 12mm; }
header.doc span { font-size: 9pt; color: #4b5459; text-align: right; }
h1 { font-size: 22pt; line-height: 1.15; margin: 0 0 4mm; letter-spacing: -.01em; }
h2 { font-size: 14pt; margin: 8mm 0 3mm; color: var(--jade); break-after: avoid; }
h3 { font-size: 12pt; margin: 6mm 0 2mm; break-after: avoid; }
p, li { margin: 0 0 2.5mm; }
ul, ol { padding-left: 6mm; margin: 0 0 3mm; }
li.task { list-style: none; margin-left: -6mm; }
li.task::before { content: "☐  "; }
li.task.done::before { content: "☑  "; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 5mm; font-size: 10pt; break-inside: auto; }
th, td { border: 1px solid #cfd4cf; padding: 2mm 2.5mm; text-align: left; vertical-align: top; }
th { background: var(--meszko); }
tr { break-inside: avoid; }
blockquote { margin: 3mm 0 5mm; padding: 3mm 4mm; background: var(--meszko); border-left: 4px solid var(--jade); }
blockquote p:last-child { margin: 0; }
code { font-family: ui-monospace, Consolas, monospace; font-size: 9.5pt; background: var(--meszko); padding: 0 1mm; }
a { color: var(--jade); }
hr { border: 0; border-top: 1px solid #cfd4cf; margin: 6mm 0; }
footer.doc { margin-top: 10mm; padding-top: 3mm; border-top: 1px solid #cfd4cf; font-size: 8.5pt; color: #4b5459; }
@page { size: A4; margin: 12mm; }
@media print { .page { padding: 0; max-width: none; } a { color: inherit; text-decoration: none; } }
"""


def inline(text: str) -> str:
    t = html.escape(text, quote=False)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*([^*\n]+)\*(?![*\w])", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', t)
    t = re.sub(r'(?<!href=")(?<!">)(https?://[^\s<)]+[^\s<).,;:])', r'<a href="\1">\1</a>', t)
    return t


def table(lines: list[str]) -> str:
    rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in lines]
    head, body = rows[0], [r for r in rows[2:]]
    out = ["<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"]
    out += ["<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body]
    return "\n".join(out) + "</tbody></table>"


def convert(md: str) -> tuple[str, str]:
    lines = md.splitlines()
    out: list[str] = []
    title = "47N Digital"
    i = 0
    while i < len(lines):
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):
            j = i + 1
            while j < len(lines) and not lines[j].strip().startswith("```"):
                j += 1
            out.append("<pre><code>" + html.escape("\n".join(lines[i + 1:j])) + "</code></pre>")
            i = j + 1
            continue
        m = re.match(r"^(#{1,3})\s+(.*)", s)
        if m:
            level = len(m.group(1))
            if level == 1 and title == "47N Digital":
                title = re.sub(r"[*`]", "", m.group(2))
            out.append(f"<h{level}>{inline(m.group(2))}</h{level}>")
            i += 1
            continue
        if re.match(r"^(-{3,}|\*{3,})$", s):
            out.append("<hr>")
            i += 1
            continue
        if s.startswith("|"):
            j = i
            while j < len(lines) and lines[j].strip().startswith("|"):
                j += 1
            out.append(table(lines[i:j]))
            i = j
            continue
        if s.startswith(">"):
            j = i
            buf = []
            while j < len(lines) and lines[j].strip().startswith(">"):
                buf.append(lines[j].strip()[1:].strip())
                j += 1
            paras = "\n".join(buf).split("\n\n")
            out.append("<blockquote>" + "".join(f"<p>{inline(' '.join(p.split(chr(10))))}</p>" for p in paras if p.strip()) + "</blockquote>")
            i = j
            continue
        if re.match(r"^([-*]|\d+\.)\s+", s):
            ordered = bool(re.match(r"^\d+\.", s))
            tag = "ol" if ordered else "ul"
            items = []
            j = i
            while j < len(lines) and (re.match(r"^\s*([-*]|\d+\.)\s+", lines[j]) or (lines[j].startswith("   ") and lines[j].strip())):
                l = lines[j]
                if re.match(r"^\s{2,}([-*]|\d+\.)\s+", l) or (l.startswith("   ") and not re.match(r"^\s*([-*]|\d+\.)\s+", l)):
                    items[-1] += "<br>" + inline(re.sub(r"^\s*([-*]|\d+\.)\s+", "– ", l).strip())
                else:
                    text = re.sub(r"^\s*([-*]|\d+\.)\s+", "", l)
                    tm = re.match(r"^\[([ xX])\]\s+(.*)", text)
                    if tm:
                        cls = "task done" if tm.group(1).lower() == "x" else "task"
                        items.append(f'<li class="{cls}">' + inline(tm.group(2)))
                    else:
                        items.append("<li>" + inline(text))
                j += 1
            out.append(f"<{tag}>" + "".join(it + "</li>" for it in items) + f"</{tag}>")
            i = j
            continue
        j = i
        buf = []
        while j < len(lines) and lines[j].strip() and not re.match(r"^(#|\||>|```|[-*]\s|\d+\.\s|-{3,})", lines[j].strip()):
            buf.append(lines[j].strip())
            j += 1
        out.append("<p>" + "<br>".join(inline(b) for b in buf) + "</p>")
        i = j
    return title, "\n".join(out)


def page(title: str, body: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{html.escape(title)} – 47N Digital</title>
<style>{CSS}</style>
</head>
<body>
<div class="page">
<header class="doc"><img src="../../assets/brand/47N-Digital-vizszintes-bazalt.svg" alt="47N Digital"><span>Szalai Gellért · 47N Digital<br>info@47ndigital.hu · 47ndigital.hu</span></header>
<main>
{body}
</main>
<footer class="doc">47N Digital · Szalai Gellért · Alsóörs · info@47ndigital.hu · https://47ndigital.hu</footer>
</div>
</body>
</html>
"""


def main() -> int:
    OUT.mkdir(exist_ok=True)
    for md in sorted(SRC.glob("*.md")):
        title, body = convert(md.read_text(encoding="utf-8"))
        target = OUT / (md.stem.lower() + ".html")
        target.write_text(page(title, body), encoding="utf-8", newline="\n")
        print(f"{md.name} → {target.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

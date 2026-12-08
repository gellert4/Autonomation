#!/usr/bin/env python3
"""Karusszelposztok renderelése: karusszelek/karusszelek.json → HTML → PNG (1080×1350).

Újrafuttatható: a JSON átírása után elég újra lefuttatni.
Kimenet: content/karusszelek/<slug>/01.png, 02.png, ...

Telepítés (egyszer, Windows PowerShellben):
    pip install playwright
    python -m playwright install chromium
Futtatás (a repó gyökeréből):
    python content/render.py
    python content/render.py --only 03     # csak a 03-mal kezdődő karusszel
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
DATA = ROOT / "karusszelek" / "karusszelek.json"
FONT_DIR = REPO / "assets" / "fonts"
LOGO_LIGHT = REPO / "assets" / "brand" / "47N-Digital-vizszintes-meszko.svg"
LOGO_DARK = REPO / "assets" / "brand" / "47N-Digital-vizszintes-bazalt.svg"
W, H = 1080, 1350

CSS = """
@font-face { font-family: "Schibsted Grotesk"; font-weight: 400 900;
  src: url("FONT_LATIN") format("woff2"); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215; }
@font-face { font-family: "Schibsted Grotesk"; font-weight: 400 900;
  src: url("FONT_EXT") format("woff2"); unicode-range: U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }
:root { --bazalt:#1F2528; --meszko:#F2F3EF; --jade:#0F6E5C; --to:#BFE3D6; --neon:#3CF2A6; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; }
body { font-family: "Schibsted Grotesk", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.slide { width: 1080px; height: 1350px; padding: 96px 96px 88px; display: flex; flex-direction: column; position: relative; overflow: hidden; }
.dark { background: var(--bazalt); color: var(--meszko); }
.light { background: var(--meszko); color: var(--bazalt); }
.jade { background: var(--jade); color: var(--meszko); }
.top { display: flex; justify-content: space-between; align-items: center; font-size: 26px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; opacity: .78; }
.body { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 40px; }
.kicker { display: inline-block; align-self: flex-start; font-size: 30px; font-weight: 700; padding: 12px 24px; border-radius: 999px; background: var(--to); color: var(--bazalt); }
h1 { font-size: 104px; line-height: 1.02; font-weight: 800; letter-spacing: -.025em; text-wrap: balance; }
h2 { font-size: 72px; line-height: 1.06; font-weight: 800; letter-spacing: -.02em; text-wrap: balance; }
p.sub { font-size: 42px; line-height: 1.3; font-weight: 500; opacity: .85; text-wrap: pretty; }
p.text { font-size: 44px; line-height: 1.32; font-weight: 450; text-wrap: pretty; }
.num { font-size: 200px; line-height: .8; font-weight: 900; color: var(--jade); letter-spacing: -.04em; }
.dark .num, .jade .num { color: var(--to); }
.bottom { display: flex; justify-content: space-between; align-items: flex-end; }
.bottom img { height: 58px; }
.swipe { font-size: 28px; font-weight: 600; opacity: .7; }
.rule { width: 120px; height: 10px; background: var(--jade); border-radius: 5px; }
.dark .rule { background: var(--to); }
ol.steps { list-style: none; display: flex; flex-direction: column; gap: 22px; counter-reset: s; }
ol.steps li { counter-increment: s; display: grid; grid-template-columns: 76px 1fr; gap: 22px; align-items: start; font-size: 40px; line-height: 1.25; font-weight: 500; }
ol.steps li::before { content: counter(s); width: 64px; height: 64px; border-radius: 50%; background: var(--jade); color: var(--meszko); display: grid; place-items: center; font-weight: 800; font-size: 34px; }
.cmp { display: grid; gap: 28px; }
.cmp div { border-radius: 28px; padding: 36px 40px; font-size: 40px; line-height: 1.28; font-weight: 500; }
.cmp b { display: block; font-size: 26px; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 12px; }
.cmp .before { background: #E2E4DE; color: #3A4246; }
.cmp .after { background: var(--jade); color: var(--meszko); }
.cta { align-self: flex-start; background: var(--neon); color: var(--bazalt); font-weight: 800; font-size: 44px; padding: 28px 52px; border-radius: 999px; }
.url { font-size: 34px; font-weight: 600; opacity: .85; }
.mark { position: absolute; right: -60px; top: 260px; width: 760px; opacity: .06; }
"""


BUILD = ROOT / "karusszelek" / "_render.html"   # ideiglenes fájl, a végén törlődik


def rel(path: Path) -> str:
    """Relatív hivatkozás az ideiglenes HTML-ből (így nem kerül abszolút, gépfüggő útvonal sehova)."""
    import os
    return os.path.relpath(path, BUILD.parent).replace("\\", "/")


def esc(s: str) -> str:
    return html.escape(s, quote=False)


def slide_html(d: dict, i: int, total: int) -> str:
    t = d["type"]
    theme = {"cover": "dark", "end": "jade", "compare": "light", "steps": "light"}.get(t, "light" if i % 2 else "dark")
    logo = LOGO_DARK if theme == "light" else LOGO_LIGHT
    top = f'<div class="top"><span>{esc(d.get("kicker", "47N Digital"))}</span><span>{i}/{total}</span></div>'
    swipe = '<span class="swipe">Lapozz →</span>' if i < total else '<span class="swipe">47ndigital.hu</span>'
    bottom = f'<div class="bottom"><img src="{rel(logo)}" alt="47N Digital">{swipe}</div>'
    if t == "cover":
        body = (f'<span class="kicker">{esc(d["kicker"])}</span><h1>{esc(d["title"])}</h1>'
                f'<div class="rule"></div><p class="sub">{esc(d["sub"])}</p>')
        top = '<div class="top"><span>47N Digital</span><span>Veszprém megye · Balaton</span></div>'
    elif t == "point":
        body = f'<div class="num">{esc(d["n"])}</div><h2>{esc(d["title"])}</h2><p class="text">{esc(d["text"])}</p>'
    elif t == "steps":
        items = "".join(f"<li>{esc(x)}</li>" for x in d["items"])
        body = f'<h2>{esc(d["title"])}</h2><ol class="steps">{items}</ol>'
    elif t == "compare":
        body = (f'<h2>{esc(d["title"])}</h2><div class="cmp"><div class="before"><b>Most</b>{esc(d["before"])}</div>'
                f'<div class="after"><b>Rendszerrel</b>{esc(d["after"])}</div></div>')
    elif t == "end":
        body = (f'<h2>{esc(d["title"])}</h2><p class="text">{esc(d["text"])}</p>'
                f'<span class="cta">{esc(d["cta"])}</span><span class="url">47ndigital.hu · link a bióban</span>')
    else:
        raise ValueError(f"ismeretlen diatípus: {t}")
    return f'<section class="slide {theme}">{top}<div class="body">{body}</div>{bottom}</section>'


def page(slide: str) -> str:
    css = (CSS.replace("FONT_LATIN", rel(FONT_DIR / "schibsted-grotesk-latin-wght-normal.woff2"))
              .replace("FONT_EXT", rel(FONT_DIR / "schibsted-grotesk-latin-ext-wght-normal.woff2")))
    return f'<!DOCTYPE html><html lang="hu"><head><meta charset="utf-8"><style>{css}</style></head><body>{slide}</body></html>'


def main() -> int:
    ap = argparse.ArgumentParser(description="Karusszelek renderelése PNG-be (1080×1350).")
    ap.add_argument("--only", help="csak az ezzel kezdődő slugú karusszel")
    args = ap.parse_args()
    from playwright.sync_api import sync_playwright  # csak itt kell

    data = json.loads(DATA.read_text(encoding="utf-8"))["karusszelek"]
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception:  # noqa: BLE001 – ha nincs letöltött Chromium, a telepített Chrome is jó
            browser = p.chromium.launch(channel="chrome")
        pg = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        for c in data:
            if args.only and not c["slug"].startswith(args.only):
                continue
            out = ROOT / "karusszelek" / c["slug"]
            out.mkdir(parents=True, exist_ok=True)
            for old in out.glob("*.png"):
                old.unlink()
            total = len(c["dias"])
            for i, d in enumerate(c["dias"], 1):
                BUILD.write_text(page(slide_html(d, i, total)), encoding="utf-8")
                pg.goto(BUILD.as_uri(), wait_until="load")
                pg.evaluate("document.fonts.ready")
                pg.screenshot(path=str(out / f"{i:02d}.png"), clip={"x": 0, "y": 0, "width": W, "height": H})
            print(f"{c['slug']}: {total} dia")
        browser.close()
    BUILD.unlink(missing_ok=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

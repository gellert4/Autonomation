#!/usr/bin/env python3
"""Gyors weboldal-átvilágítás hideg levelekhez.

Egy weboldal-címet kap, és megnézi:
  - HTTPS: elérhető-e https-en, és a http átirányít-e https-re
  - mobil viewport meta tag
  - betöltési idő (a HTML letöltése, nem a teljes oldal renderelése)
  - <title> és meta description
  - kapcsolati űrlap (form e-mail / szöveg mezővel)
  - elérhetőségek: kattintható telefonszám (tel:), e-mail (mailto: vagy szövegben), magyar telefonszám a szövegben

Csak a Python standard könyvtárát használja, telepíteni semmit nem kell.

Használat:
    python audit_site.py https://pelda.hu
    python audit_site.py https://pelda.hu --json      # csak JSON
Kimenet: JSON + rövid magyar összefoglaló.
"""
from __future__ import annotations

import argparse
import json
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from html.parser import HTMLParser
from urllib.parse import urlparse

UA = "Mozilla/5.0 (compatible; 47N-site-check/1.0)"
TIMEOUT = 15
MAX_BYTES = 2_000_000

PHONE_RE = re.compile(r"(?:\+36|06)[\s\-/]?\(?\d{1,2}\)?[\s\-/]?\d{3}[\s\-]?\d{3,4}")
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title = ""
        self._in_title = False
        self.meta_desc = None
        self.viewport = None
        self.forms = 0
        self.form_fields: list[str] = []
        self._in_form = False
        self.tel_links: list[str] = []
        self.mail_links: list[str] = []
        self.text_parts: list[str] = []
        self._skip = 0
        self.lang = None
        self._title_done = False
        self._svg = 0

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang") or None
        elif tag == "title" and not self._title_done and not self._svg:
            self._in_title = True
        elif tag == "svg":
            self._svg += 1
        elif tag == "meta":
            name = a.get("name", "").lower()
            if name == "description":
                self.meta_desc = a.get("content", "").strip()
            elif name == "viewport":
                self.viewport = a.get("content", "").strip()
        elif tag == "form":
            self.forms += 1
            self._in_form = True
        elif tag in ("input", "textarea", "select") and self._in_form:
            self.form_fields.append(tag if tag != "input" else a.get("type", "text").lower())
        elif tag == "a":
            href = a.get("href", "").strip()
            if href.lower().startswith("tel:"):
                self.tel_links.append(href[4:])
            elif href.lower().startswith("mailto:"):
                self.mail_links.append(href[7:].split("?")[0])
        elif tag in ("script", "style", "noscript"):
            self._skip += 1

    def handle_endtag(self, tag):
        if tag == "title" and self._in_title:
            self._in_title = False
            self._title_done = True
        elif tag == "svg" and self._svg:
            self._svg -= 1
        elif tag == "form":
            self._in_form = False
        elif tag in ("script", "style", "noscript") and self._skip:
            self._skip -= 1

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif not self._skip:
            self.text_parts.append(data)


def fetch(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "hu,en;q=0.8"})
    ctx = ssl.create_default_context()
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, timeout=TIMEOUT, context=ctx) as resp:
        ttfb = time.perf_counter() - t0
        body = resp.read(MAX_BYTES)
        total = time.perf_counter() - t0
        charset = resp.headers.get_content_charset() or "utf-8"
        return {"final_url": resp.geturl(), "status": resp.status, "ttfb": ttfb, "total": total,
                "bytes": len(body), "html": body.decode(charset, errors="replace")}


def normalize(url: str) -> str:
    url = url.strip()
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    return url


def audit(url: str) -> dict:
    url = normalize(url)
    host = urlparse(url).netloc
    result: dict = {"url": url, "checked_at": time.strftime("%Y-%m-%d %H:%M"), "reachable": False, "issues": [], "good": []}

    # HTTPS
    https_ok, https_error = False, None
    try:
        page = fetch(f"https://{host}{urlparse(url).path or '/'}")
        https_ok = True
    except ssl.SSLError as e:
        https_error = f"SSL-hiba: {e.reason}"
        page = None
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        https_error = str(getattr(e, "reason", e))
        page = None

    redirect_to_https = None
    try:
        plain = fetch(f"http://{host}/")
        redirect_to_https = plain["final_url"].startswith("https://")
        if page is None:
            page = plain
    except Exception:  # noqa: BLE001 – a http-próba hibája nem végzetes
        pass

    result["https"] = {"works": https_ok, "http_redirects_to_https": redirect_to_https, "error": https_error}
    if page is None:
        result["issues"].append("Az oldal nem érhető el (vagy nagyon lassú).")
        return result

    result["reachable"] = True
    result["final_url"] = page["final_url"]
    result["status"] = page["status"]
    result["load"] = {"ttfb_s": round(page["ttfb"], 2), "html_s": round(page["total"], 2), "html_kb": round(page["bytes"] / 1024)}

    p = PageParser()
    p.feed(page["html"])
    text = " ".join(" ".join(p.text_parts).split())
    phones_text = sorted(set(m.group(0).strip() for m in PHONE_RE.finditer(text)))
    emails = sorted(set(p.mail_links) | set(e for e in EMAIL_RE.findall(text) if not e.lower().endswith((".png", ".jpg", ".webp"))))
    has_contact_form = p.forms > 0 and any(f in ("email", "textarea", "tel") for f in p.form_fields)

    result.update({
        "lang": p.lang,
        "title": p.title.strip() or None,
        "meta_description": p.meta_desc or None,
        "viewport": p.viewport,
        "contact_form": has_contact_form,
        "forms": p.forms,
        "tel_links": sorted(set(p.tel_links)),
        "phones_in_text": phones_text[:5],
        "emails": emails[:5],
    })

    # Értékelés
    if not https_ok:
        result["issues"].append("Nincs működő HTTPS: a böngésző „Nem biztonságos” figyelmeztetést mutathat.")
    elif redirect_to_https is False:
        result["issues"].append("A http:// cím nem irányít át a biztonságos https:// címre.")
    else:
        result["good"].append("HTTPS rendben.")
    if not p.viewport or "width=device-width" not in p.viewport:
        result["issues"].append("Nincs mobilra állított viewport: telefonon valószínűleg kicsinyítve, nehezen olvasható.")
    else:
        result["good"].append("Mobil viewport beállítva.")
    if page["total"] > 3:
        result["issues"].append(f"Lassú betöltés: már a HTML letöltése {page['total']:.1f} mp volt.")
    if not result["title"]:
        result["issues"].append("Nincs oldalcím (title), a Google-találatban ez jelenik meg.")
    elif len(result["title"]) < 15:
        result["issues"].append(f"Nagyon rövid oldalcím: „{result['title']}”. Nem derül ki belőle, mit csinál a cég és hol.")
    if not p.meta_desc:
        result["issues"].append("Nincs meta description: a Google maga választ szöveget a találat alá.")
    if not has_contact_form:
        result["issues"].append("Nincs kapcsolatfelvételi vagy ajánlatkérő űrlap a nyitóoldalon.")
    else:
        result["good"].append("Van űrlap a nyitóoldalon.")
    if not p.tel_links:
        if phones_text:
            result["issues"].append("A telefonszám nem kattintható: mobilon nem lehet egy érintéssel hívni.")
        else:
            result["issues"].append("Nem találtam telefonszámot a nyitóoldalon.")
    else:
        result["good"].append("Kattintható telefonszám.")
    if not emails:
        result["issues"].append("Nem találtam e-mail-címet a nyitóoldalon.")
    return result


def summary_hu(r: dict) -> str:
    lines = [f"Átvilágítás: {r['url']} ({r['checked_at']})"]
    if not r.get("reachable"):
        lines.append("- Az oldal nem volt elérhető.")
        return "\n".join(lines)
    lines.append(f"- Betöltés (HTML): {r['load']['html_s']} mp, {r['load']['html_kb']} KB")
    lines.append(f"- Cím: {r.get('title') or '(nincs)'}")
    lines.append(f"- Leírás: {(r.get('meta_description') or '(nincs)')[:120]}")
    if r["issues"]:
        lines.append("Javítanivaló:")
        lines += [f"  * {i}" for i in r["issues"]]
    if r["good"]:
        lines.append("Rendben: " + " ".join(r["good"]))
    return "\n".join(lines)


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Weboldal gyors átvilágítása (HTTPS, mobil, sebesség, SEO-alapok, űrlap, elérhetőség).")
    ap.add_argument("url")
    ap.add_argument("--json", action="store_true", help="csak JSON kimenet")
    args = ap.parse_args()
    r = audit(args.url)
    print(json.dumps(r, ensure_ascii=False, indent=2))
    if not args.json:
        print()
        print(summary_hu(r))
    return 0 if r.get("reachable") else 2


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Small same-origin SEO crawler. Usage: python seo/audit.py URL [max_pages]"""
import json, re, sys, time, collections
import urllib.request, urllib.error, urllib.robotparser
from html.parser import HTMLParser
from urllib.parse import urljoin, urldefrag, urlparse

UA = "RepoSEOAudit/1.0"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

opener = urllib.request.build_opener(NoRedirect)

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with opener.open(req, timeout=20) as r:
            return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, b""
    except Exception as e:
        return 0, {}, str(e).encode()

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title, self.desc, self.canon, self.robots, self.lang = "", "", "", "", ""
        self.h1 = 0
        self.links, self.jsonld, self.no_alt = [], [], 0
        self._in, self._buf = None, ""

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")
        elif tag == "title" and not self.title:
            self._in, self._buf = "title", ""
        elif tag == "meta":
            name = a.get("name", "").lower()
            if name == "description":
                self.desc = a.get("content", "").strip()
            elif name in ("robots", "googlebot"):
                self.robots += a.get("content", "").lower() + " "
        elif tag == "link" and "canonical" in a.get("rel", "").lower():
            self.canon = a.get("href", "")
        elif tag == "h1":
            self.h1 += 1
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "img" and "alt" not in a:
            self.no_alt += 1
        elif tag == "script" and a.get("type") == "application/ld+json":
            self._in, self._buf = "ld", ""

    def handle_data(self, data):
        if self._in:
            self._buf += data

    def handle_endtag(self, tag):
        if tag == "title" and self._in == "title":
            self.title, self._in = self._buf.strip(), None
        elif tag == "script" and self._in == "ld":
            self.jsonld.append(self._buf)
            self._in = None

def main():
    start = sys.argv[1].rstrip("/") + "/"
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 200
    host = urlparse(start).netloc
    issues, seen, queue = [], set(), collections.deque([start])
    titles, descs = collections.defaultdict(list), collections.defaultdict(list)

    def add(level, url, message):
        issues.append({"level": level, "url": url, "issue": message})

    rp = urllib.robotparser.RobotFileParser()
    status, _, body = fetch(urljoin(start, "/robots.txt"))
    rp.parse(body.decode("utf-8", "replace").splitlines() if status == 200 else ["User-agent: *", "Allow: /"])
    if status != 200:
        add("P2", "/robots.txt", f"status {status}")

    sm_status, _, sm = fetch(urljoin(start, "/sitemap.xml"))
    if sm_status != 200:
        add("P1", "/sitemap.xml", f"status {sm_status}")

    def locs(xml):
        return [u.replace("&amp;", "&") for u in re.findall(r"<loc>\s*(.*?)\s*</loc>", xml.decode("utf-8", "replace"))]

    def local(u):
        part = urlparse(u)
        return urljoin(start, (part.path or "/") + ("?" + part.query if part.query else ""))

    entries = locs(sm) if sm_status == 200 else []
    if sm_status == 200 and b"<sitemapindex" in sm:
        entries = [u for child in entries for u in locs(fetch(local(child))[2])]
    listed = {local(u) for u in entries}
    linked, noindexed, broken = {start}, set(), set()
    queue.extend(sorted(listed))

    status, _, _ = fetch(urljoin(start, "/seo-audit-missing-page-check"))
    if status == 200:
        add("P1", start, "unknown URL returns 200 (soft 404)")

    while queue and len(seen) < limit:
        url = queue.popleft()
        if url in seen:
            continue
        seen.add(url)
        if not rp.can_fetch("Googlebot", url):
            add("INFO", url, "blocked by robots.txt for Googlebot")
            continue
        time.sleep(0.05)
        status, headers, body = fetch(url)
        if 300 <= status < 400:
            target = urljoin(url, headers.get("Location", ""))
            add("P2", url, f"internal link redirects ({status}) to {target}")
            if urlparse(target).netloc == host:
                queue.append(target)
            continue
        if status != 200:
            broken.add(url)
            add("P1", url, f"status {status}")
            continue
        if "text/html" not in headers.get("Content-Type", ""):
            continue
        if len(body) > 2 * 1024 * 1024:
            add("P0", url, "HTML over 2 MB; Googlebot ignores the rest")

        p = Page()
        p.feed(body.decode("utf-8", "replace"))
        robots = p.robots + " " + headers.get("X-Robots-Tag", "").lower()
        if "noindex" in robots:
            noindexed.add(url)
            add("INFO", url, "noindex (confirm this is intended)")
        else:
            if not p.title:
                add("P1", url, "missing title")
            else:
                titles[p.title].append(url)
            if not p.desc:
                add("P2", url, "missing meta description")
            else:
                descs[p.desc].append(url)
            if not p.canon:
                add("P2", url, "missing canonical")
            elif urljoin(url, p.canon) != url:
                add("INFO", url, f"canonical points to {p.canon}")
            if p.h1 == 0:
                add("P2", url, "no h1 in raw HTML")
        if not p.lang:
            add("P2", url, "missing html lang")
        if p.no_alt:
            add("P2", url, f"{p.no_alt} image(s) without alt attribute")
        for block in p.jsonld:
            try:
                json.loads(block)
            except ValueError:
                add("P1", url, "invalid JSON-LD")
        for href in p.links:
            link = urldefrag(urljoin(url, href))[0]
            if urlparse(link).scheme in ("http", "https") and urlparse(link).netloc == host:
                queue.append(link)
                if link != url:
                    linked.add(link)

    for url in sorted(listed & seen):
        if url in noindexed or url in broken:
            add("P1", url, "sitemap lists a noindex or failing URL")
        elif url not in linked:
            add("P2", url, "in sitemap but no internal link found (orphan?)")

    for label, table in (("title", titles), ("description", descs)):
        for value, urls in table.items():
            if len(urls) > 1:
                add("P2", urls[0], f"duplicate {label} on {len(urls)} pages")

    order = {"P0": 0, "P1": 1, "P2": 2, "INFO": 3}
    issues.sort(key=lambda i: (order[i["level"]], i["url"]))
    print(json.dumps({"pages_checked": len(seen), "limit_reached": bool(queue) and len(seen) >= limit,
                      "issues": issues}, indent=2))

if __name__ == "__main__":
    main()

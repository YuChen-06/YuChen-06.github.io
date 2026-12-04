"""Check public Pages output without fetching third-party resources."""
from html.parser import HTMLParser
from os import getenv
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path("dist")
DEFAULT_ORIGIN = "https://yuchen-06.github.io"
ORIGIN = getenv("BLOG_SITE_ORIGIN") or DEFAULT_ORIGIN
OLD_HOST = b"yuchen06.xyz"
FORBIDDEN = (
    OLD_HOST,
    b"astro-theme-pure-waline.arthals.ink",
    b"GITLAB_ACCESS_TOKEN",
    b"pages-ci-synthetic-not-a-credential",
    b"PRIVATE-TOKEN",
)
ENTRY_PATHS = (
    "/", "/about/", "/projects/", "/papers/", "/links/", "/blog/", "/search/", "/archives/", "/tags/", "/404.html",
    "/rss.xml", "/sitemap-index.xml", "/robots.txt", "/pagefind/pagefind.js", "/LICENSE",
)


class InternalReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = set()
        self.open_anchors = 0
        self.invalid_anchors = False
        self.canonical = []
        self.open_graph_url = []
        self.rss = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "link" and attributes.get("rel") == "canonical":
            self.canonical.append(attributes.get("href"))
        if tag == "meta" and attributes.get("property") == "og:url":
            self.open_graph_url.append(attributes.get("content"))
        if tag == "link" and attributes.get("type") == "application/rss+xml":
            self.rss.append(attributes.get("href"))
        if tag == "a":
            self.invalid_anchors |= self.open_anchors > 0
            self.open_anchors += 1
        for key, value in attrs:
            if value and (
                key in ("href", "component-url", "renderer-url")
                or (key == "src" and tag in ("script", "iframe", "img", "source"))
                or (key == "content" and ("property", "og:image") in attrs)
            ):
                self.links.add(value)

    def handle_endtag(self, tag):
        if tag == "a":
            self.invalid_anchors |= self.open_anchors == 0
            self.open_anchors = max(0, self.open_anchors - 1)


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def check_target(href, base, seen):
    url = urlsplit(urljoin(base, href))
    if url.scheme not in ("http", "https") or url.netloc != urlsplit(ORIGIN).netloc:
        return
    path = unquote(url.path)
    target = ROOT.joinpath(path.lstrip("/")).resolve()
    require(target.is_relative_to(ROOT.resolve()), "Internal path is outside dist.")
    require(
        target.is_file() or (target / "index.html").is_file(),
        f"Missing internal path {path!r}.",
    )
    seen.add(path)


def main():
    require(ORIGIN in (DEFAULT_ORIGIN, "https://ychub.xyz"), "Unsupported canonical origin.")
    require(not (ROOT / "CNAME").exists(), "The Pages workflow manages custom domains outside the artifact.")
    for file in ROOT.rglob("*"):
        if file.suffix in (".css", ".html", ".js", ".json", ".map", ".xml"):
            lower = file.read_bytes().lower()
            require(
                not any(marker.lower() in lower for marker in FORBIDDEN),
                f"Old host or credential marker in {file}.",
            )

    tested = set()
    for path in ENTRY_PATHS:
        check_target(path, ORIGIN, tested)
    html_files = sorted(ROOT.rglob("*.html"))
    for file in html_files:
        parser = InternalReferences()
        parser.feed(file.read_text(encoding="utf-8"))
        parser.close()
        require(
            not parser.invalid_anchors and parser.open_anchors == 0,
            f"Nested or unmatched link elements in {file}.",
        )
        base = ORIGIN + "/" + str(file.relative_to(ROOT)).removesuffix("index.html")
        if file.name == "404.html":
            require(not parser.canonical and not parser.open_graph_url, "Unexpected 404 canonical URL.")
        else:
            for urls in (parser.canonical, parser.open_graph_url):
                require(len(urls) == 1 and urls[0] and urls[0].rstrip("/") == base.rstrip("/"),
                        f"Incorrect page URL in {file}.")
        require(parser.rss == [f"{ORIGIN}/rss.xml"], f"Incorrect RSS discovery URL in {file}.")
        for href in parser.links:
            check_target(href, base, tested)

    channel = ElementTree.parse(ROOT / "rss.xml").find("channel")
    require(channel is not None, "Missing RSS channel.")
    require(channel.findtext("title") == "Yc", "Incorrect RSS title.")
    rss_urls = [channel.findtext("link")]
    items = channel.findall("item")
    rss_urls.extend(item.findtext("link") for item in items)
    for link in rss_urls:
        require(
            link and (link == ORIGIN or link.startswith(ORIGIN + "/")),
            "RSS must use the configured HTTPS origin.",
        )
        check_target(link, ORIGIN, tested)

    for sitemap in ROOT.glob("sitemap*.xml"):
        for entry in ElementTree.parse(sitemap).findall(".//{*}loc"):
            link = entry.text
            require(link and (link == ORIGIN or link.startswith(ORIGIN + "/")), f"Unexpected sitemap URL {link!r}.")
            check_target(link, ORIGIN, tested)

    require(f"Sitemap: {ORIGIN}/sitemap-index.xml" in (ROOT / "robots.txt").read_text(),
            "robots.txt must use the configured origin.")

    for removed in ("blog/site-relaunch", *(f"posts/post-{n}" for n in range(1, 5))):
        require(not (ROOT / removed).exists(), f"Archived article is still published: {removed}.")

    print(f"Checked {len(html_files)} HTML pages, {len(tested)} internal paths, and RSS.")


if __name__ == "__main__":
    main()

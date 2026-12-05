"""Check public Pages output without fetching third-party resources."""
from html.parser import HTMLParser
from os import getenv
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(getenv("BLOG_BUILD_DIR") or "dist")
MIRROR = getenv("BLOG_PAGES_MIRROR") == "1"
MIRROR_ORIGIN = "https://yuchen-06.github.io"
MIRROR_BASE = "/yc.github.io"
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
CREDENTIAL_PATTERN = re.compile(
    rb"(?:glpat-|cfat_|cfk_)[a-zA-Z0-9_-]{16,}|(?:remember_user_token|_gitlab_session)=",
)
LOCALIZED_PATHS = ("/", "/about/", "/projects/", "/papers/", "/links/", "/blog/", "/search/", "/archives/", "/tags/")
ENTRY_PATHS = (
    *LOCALIZED_PATHS, *("/en" + path for path in LOCALIZED_PATHS), "/404.html",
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
        self.language = None
        self.alternates = []
        self.language_switches = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "html":
            self.language = attributes.get("lang")
        if tag == "link" and attributes.get("rel") == "alternate" and "hreflang" in attributes:
            self.alternates.append((attributes["hreflang"], attributes.get("href")))
        if tag == "a" and "hreflang" in attributes:
            self.language_switches.append((attributes["hreflang"], attributes.get("href")))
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
    if url.scheme not in ("http", "https") or url.netloc not in ({urlsplit(ORIGIN).netloc, urlsplit(MIRROR_ORIGIN).netloc} if MIRROR else {urlsplit(ORIGIN).netloc}):
        return
    path = unquote(url.path)
    if MIRROR and url.netloc == urlsplit(MIRROR_ORIGIN).netloc:
        require(path.startswith(MIRROR_BASE + "/"), f"Path outside GitHub Pages mirror: {path!r}.")
        path = path.removeprefix(MIRROR_BASE)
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
            contents = file.read_bytes()
            require(
                not CREDENTIAL_PATTERN.search(contents) and
                not any(marker.lower() in contents.lower() for marker in FORBIDDEN),
                f"Old host or credential marker in {file}.",
            )

    tested = set()
    for path in ENTRY_PATHS:
        check_target(path, ORIGIN, tested)
    html_files = sorted(ROOT.rglob("*.html"))
    pages = {}
    for file in html_files:
        parser = InternalReferences()
        parser.feed(file.read_text(encoding="utf-8"))
        parser.close()
        require(
            not parser.invalid_anchors and parser.open_anchors == 0,
            f"Nested or unmatched link elements in {file}.",
        )
        base = ORIGIN + "/" + str(file.relative_to(ROOT)).removesuffix("index.html")
        pages[urlsplit(base).path.rstrip("/") or "/"] = parser
        if file.name == "404.html":
            require(not parser.canonical and not parser.open_graph_url, "Unexpected 404 canonical URL.")
        else:
            for urls in (parser.canonical, parser.open_graph_url):
                require(len(urls) == 1 and urls[0] and urls[0].rstrip("/") == base.rstrip("/"),
                        f"Incorrect page URL in {file}.")
        require(parser.rss == [f"{ORIGIN}/rss.xml"], f"Incorrect RSS discovery URL in {file}.")
        if urlsplit(base).path.startswith("/en/"):
            require(parser.language == "en", f"Incorrect English page language in {file}.")
        for href in parser.links:
            browse_url = MIRROR_ORIGIN + MIRROR_BASE + urlsplit(base).path if MIRROR else base
            check_target(href, browse_url, tested)

    for english_path, english_page in pages.items():
        if english_path != "/en" and not english_path.startswith("/en/"):
            continue
        chinese_path = english_path[3:] or "/"
        chinese_page = pages.get(chinese_path)
        require(chinese_page and chinese_page.language == "zh-CN", f"Missing Chinese pair for {english_path}.")
        expected = {"zh-CN": ORIGIN + chinese_path.rstrip("/"), "en": ORIGIN + english_path}
        for page, target in ((chinese_page, "en"), (english_page, "zh-CN")):
            require(
                len(page.alternates) == 2 and
                {locale: url.rstrip("/") for locale, url in page.alternates if url} == expected,
                f"Incorrect language alternates for {english_path}.",
            )
            require(
                (target, (MIRROR_ORIGIN + MIRROR_BASE + urlsplit(expected[target]).path if MIRROR else expected[target])) in [
                    (locale, urljoin(MIRROR_ORIGIN if MIRROR else ORIGIN, href).rstrip("/")) for locale, href in page.language_switches if href
                ],
                f"Missing language switch for {english_path}.",
            )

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

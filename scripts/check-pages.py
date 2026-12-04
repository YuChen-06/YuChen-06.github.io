"""Check public Pages output without fetching third-party resources."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path("docs")
ORIGIN = "https://yuchen-06.github.io"
OLD_HOST = b"yuchen06.xyz"
FORBIDDEN = (
    OLD_HOST,
    b"GITLAB_ACCESS_TOKEN",
    b"pages-ci-synthetic-not-a-credential",
    b"PRIVATE-TOKEN",
)
ENTRY_PATHS = ("/", "/about/", "/blog/", "/search/", "/tags/", "/rss.xml")


class InternalReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if value and (
                key in ("href", "component-url", "renderer-url")
                or (key == "src" and tag in ("script", "iframe", "img", "source"))
            ):
                self.links.add(value)


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def check_target(href, base, seen):
    url = urlsplit(urljoin(base, href))
    if url.scheme not in ("http", "https") or url.netloc != urlsplit(ORIGIN).netloc:
        return
    path = unquote(url.path)
    target = ROOT.joinpath(path.lstrip("/")).resolve()
    require(target.is_relative_to(ROOT.resolve()), "Internal path is outside docs.")
    require(
        target.is_file() or (target / "index.html").is_file(),
        f"Missing internal path {path!r}.",
    )
    seen.add(path)


def main():
    require(
        not any(Path(path).exists() for path in ("public/CNAME", "docs/CNAME")),
        "Custom domain CNAME must not ship or be regenerated.",
    )
    require((ROOT / ".nojekyll").is_file(), "Missing docs/.nojekyll.")
    lock = json.loads(Path("package-lock.json").read_text(encoding="utf-8"))
    remote_sources = [
        entry["resolved"]
        for entry in lock.get("packages", {}).values()
        if "resolved" in entry
    ]
    require(
        remote_sources
        and all(urlsplit(ref).netloc == "registry.npmjs.org" for ref in remote_sources),
        "Unexpected source in package-lock.json.",
    )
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
        base = ORIGIN + "/" + str(file.relative_to(ROOT)).removesuffix("index.html")
        for href in parser.links:
            check_target(href, base, tested)

    channel = ElementTree.parse(ROOT / "rss.xml").find("channel")
    require(channel is not None, "Missing RSS channel.")
    rss_urls = [channel.findtext("link")]
    items = channel.findall("item")
    require(items, "RSS contains no posts.")
    rss_urls.extend(item.findtext("link") for item in items)
    for link in rss_urls:
        require(
            link and link.startswith(ORIGIN + "/"),
            "RSS must use the default HTTPS Pages origin.",
        )
        check_target(link, ORIGIN, tested)

    print(f"Checked {len(html_files)} HTML pages, {len(tested)} internal paths, and RSS.")


if __name__ == "__main__":
    main()

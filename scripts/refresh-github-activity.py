"""Refresh the blog heatmap from the anonymous GitHub profile calendar."""

import json
import re
from datetime import UTC, date, datetime, timedelta
from html.parser import HTMLParser
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import Request, urlopen


URL = "https://github.com/users/YuChen-06/contributions"
SNAPSHOT = Path(__file__).resolve().parents[1] / "src/data/github-activity.json"
ONE_DAY = timedelta(days=1)


def activity_level(count):
    return sum(count >= threshold for threshold in (1, 4, 8, 16))


class Calendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.days = {}
        self.tooltips = {}
        self.tooltip = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "td" and "ContributionCalendar-day" in attrs.get("class", "").split():
            cell_id = attrs["id"]
            day = date.fromisoformat(attrs["data-date"])
            if cell_id in self.days:
                raise ValueError("duplicate date cell")
            self.days[cell_id] = day
        elif tag == "tool-tip" and attrs.get("for", "").startswith("contribution-day-"):
            self.tooltip = attrs["for"]
            if self.tooltip in self.tooltips:
                raise ValueError("duplicate count tooltip")
            self.tooltips[self.tooltip] = ""

    def handle_data(self, text):
        if self.tooltip:
            self.tooltips[self.tooltip] += text

    def handle_endtag(self, tag):
        if tag == "tool-tip":
            self.tooltip = None


def parse_calendar(html, today):
    calendar = Calendar()
    calendar.feed(html)
    calendar.close()
    if calendar.days.keys() != calendar.tooltips.keys():
        raise ValueError("incomplete calendar")
    days = {}
    for cell_id, day in calendar.days.items():
        expected_date = f"{day:%B} {day.day}(?:st|nd|rd|th)?"
        tooltip = calendar.tooltips[cell_id].strip()
        match = re.fullmatch(rf"(No|\d[\d,]*) contributions? on {expected_date}\.", tooltip)
        if not match or day in days:
            raise ValueError("invalid daily count")
        count = match.group(1)
        days[day] = 0 if count == "No" else int(count.replace(",", ""))

    if not days:
        raise ValueError("empty calendar")
    last = max(days)
    recent = [last - offset * ONE_DAY for offset in reversed(range(366))]
    if not today - ONE_DAY <= last <= today or not days.keys() >= set(recent):
        raise ValueError("incomplete or stale calendar")

    recent = [day for day in recent if day >= today - 365 * ONE_DAY]
    return {"updated": today.isoformat(), "total": sum(days[day] for day in recent), "days": [
        {"date": day.isoformat(), "level": activity_level(days[day])}
        for day in recent
    ]}


def write_snapshot(snapshot):
    # Keep one readable line per day and replace the previous snapshot only after successful parsing.
    days = ",\n".join("    " + json.dumps(day) for day in snapshot["days"])
    data = f'{{\n  "updated": "{snapshot["updated"]}",\n  "total": {snapshot["total"]},\n  "days": [\n{days}\n  ]\n}}\n'
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=SNAPSHOT.parent, delete=False) as output:
        temporary = Path(output.name)
        try:
            output.write(data)
            output.close()
            temporary.replace(SNAPSHOT)
        finally:
            temporary.unlink(missing_ok=True)


def main():
    request = Request(URL, headers={
        "Accept": "text/html",
        "Accept-Language": "en-US",
        "User-Agent": "Yc blog public contribution calendar"
    })
    try:
        with urlopen(request, timeout=15) as response:
            if response.geturl() != URL or response.headers.get_content_type() != "text/html":
                raise ValueError("unexpected response")
            html = response.read(500_001)
            if len(html) > 500_000:
                raise ValueError("unexpected calendar size")
        snapshot = parse_calendar(html.decode("utf-8"), datetime.now(UTC).date())
        write_snapshot(snapshot)
    except (KeyError, OSError, ValueError):
        raise SystemExit("Could not refresh GitHub contributions. The existing snapshot is unchanged.")
    print(f'Refreshed GitHub profile contributions through {snapshot["days"][-1]["date"]}.')


if __name__ == "__main__":
    main()

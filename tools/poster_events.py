#!/usr/bin/env python3
"""
Read FBLA's yearly "Competitive Events Overview" poster (PDF) into the site's event list.

    python3 tools/poster_events.py POSTER.pdf            # prints a summary and checks
    python3 tools/poster_events.py POSTER.pdf --csv OUT  # writes sheet-template/events.csv format
    python3 tools/poster_events.py POSTER.pdf --ts       # prints rows for src/content/events.ts

How it works: the poster's X marks are real text, so `pdftotext -bbox` gives each word's position.
The header row (CAREER CLUSTER · COMPETITIVE EVENT · TEAM SIZE · ELIGIBLE GRADES · OT PROD PJA ...)
tells us where each column is; every X is assigned to the nearest element column on its row.
Needs poppler's pdftotext (apt-get install poppler-utils). Always check the summary it prints:
the X count it read must equal the X count it placed, and every row needs a team size and grades.
"""
import html, re, subprocess, sys
from collections import defaultdict

CODES = ["OT", "PROD", "PJA", "PRES", "T", "S", "I", "RP"]
TITLE = {  # poster's capitalised cluster names -> the site's style
    "AGRICULTURE": "Agriculture", "ARTS, ENTERTAINMENT, & DESIGN": "Arts, Entertainment & Design",
    "CAREER READY PRACTICE": "Career Ready Practice", "DIGITAL TECHNOLOGY": "Digital Technology",
    "EDUCATION": "Education", "FINANCIAL SERVICES": "Financial Services",
    "HEALTHCARE & HUMAN SERVICES": "Healthcare & Human Services",
    "HOSPITALITY, EVENTS, & TOURISM": "Hospitality, Events & Tourism",
    "MANAGEMENT & ENTREPRENEURSHIP": "Management & Entrepreneurship", "MARKETING & SALES": "Marketing & Sales",
    "PUBLIC SERVICE & SAFETY": "Public Service & Safety", "SUPPLY CHAIN & TRANSPORTATION": "Supply Chain & Transportation",
    "FBLA": "FBLA",
}


def words(pdf):
    out = subprocess.run(["pdftotext", "-bbox", pdf, "-"], capture_output=True, text=True, check=True).stdout
    rx = re.compile(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>')
    return [(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in rx.findall(out)]


def lines(ws, tol=4.0):
    rows = defaultdict(list)
    for w in ws:
        y = (w[1] + w[3]) / 2
        key = next((k for k in rows if abs(k - y) <= tol), y)
        rows[key].append(w)
    return [(y, sorted(r)) for y, r in sorted(rows.items())]


def titled(c):
    c = re.sub(r"\s+", " ", c.strip().upper())
    return TITLE.get(c, c.title().replace(" And ", " & "))


def parse(pdf):
    ls = lines(words(pdf))
    head = next((y, r) for y, r in ls if [w[4] for w in r][:2] == ["CAREER", "CLUSTER"])
    hy, hr = head
    find = lambda t: next(w for w in hr if w[4].upper().replace("0", "O") == t)
    ev_x, team_x, grade_x = find("COMPETITIVE")[0], find("TEAM")[0], find("ELIGIBLE")[0]
    cols = {}
    for w in hr:
        t = w[4].upper().replace("0", "O")  # the 2026-27 poster spells it PR0D
        if t in CODES and w[0] > grade_x:
            cols[t] = (w[0] + w[2]) / 2
    if set(cols) != set(CODES):
        sys.exit(f"Header columns not found: got {sorted(cols)}; the poster layout may have changed.")
    first_col = min(cols.values()) - 30
    events, cluster, read_x, placed_x, problems = [], "", 0, 0, []
    for y, r in ls:
        if y <= hy + 2:
            continue
        cl = " ".join(w[4] for w in r if w[2] <= ev_x - 2)
        name = " ".join(w[4] for w in r if ev_x - 2 <= w[0] < team_x - 6)
        mid = [w for w in r if team_x - 6 <= w[0] < first_col]
        xs = [w for w in r if w[4] == "X" and w[0] >= first_col - 5]
        read_x += len(xs)
        if not name:
            if cl:
                cluster = cl  # a cluster name on its own line
            continue
        if cl:
            cluster = cl
        team = "".join(w[4] for w in mid if w[0] < grade_x - 4).replace("-", "–")
        grades = "".join(w[4] for w in mid if w[0] >= grade_x - 4).replace("-", "–")
        if not re.fullmatch(r"\d{1,2}–\d{1,2}", grades):
            if xs:
                problems.append(f"{name}: has X marks but no grade range")
            continue  # not an event row (footer text, QR caption, ...)
        el = []
        for w in xs:
            cx = (w[0] + w[2]) / 2
            code = min(cols, key=lambda k: abs(cols[k] - cx))
            if abs(cols[code] - cx) > 25:
                problems.append(f"{name}: an X far from any column")
            el.append(code)
        placed_x += len(el)
        el = [c for c in CODES if c in el]
        if not team or not grades:
            problems.append(f"{name}: missing team size or grades")
        if not el:
            problems.append(f"{name}: no elements")
        events.append({"cluster": titled(cluster), "name": name, "team": team, "grades": grades, "el": el})
    if read_x != placed_x:
        problems.append(f"read {read_x} X marks but placed {placed_x}")
    return events, problems, read_x


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    events, problems, nx = parse(sys.argv[1])
    print(f"{len(events)} events, {len(set(e['cluster'] for e in events))} clusters, {nx} X marks", file=sys.stderr)
    for p in problems:
        print("PROBLEM:", p, file=sys.stderr)
    if "--csv" in sys.argv:
        import csv
        with open(sys.argv[sys.argv.index("--csv") + 1], "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["cluster", "event", "team_size", "grades", "elements"])
            for e in events:
                w.writerow([e["cluster"], e["name"], e["team"].replace("–", "-"), e["grades"].replace("–", "-"), " ".join(e["el"])])
    if "--ts" in sys.argv:
        for e in events:
            print(f'  ["{e["cluster"]}", "{e["name"]}", "{e["team"]}", "{e["grades"]}", "{" ".join(e["el"])}"],')
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()

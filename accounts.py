#!/usr/bin/env python3
"""Makes a spreadsheet of every kae.do account, and of people invited who have not signed up yet.

Run it on the computer that runs kae.do. It only reads the saved data, and the spreadsheet stays
on that computer. No passwords are written to it.
"""
import csv
import json
import os
import subprocess
import sys
import time

DATA = os.path.expanduser(os.environ.get("KAEDO_DATA", "~/.kaedo-data"))
DEFAULT_TEAMS = ["Digital, product and engineering", "Marketing", "Merchandising and sourcing"]
COLUMNS = ["Company", "Name", "Email", "Role", "Team", "Status", "Signs in with", "Created"]


def safe(value):
    text = str(value or "")  # a spreadsheet must not run what someone typed as a formula
    return "'" + text if text.startswith(("=", "+", "-", "@")) else text


def rows(db):
    def place(cid, n):
        ws = db["companies"].get(cid, {}).get("ws", {})
        names = [t.get("name", "") for t in (ws.get("settings") or {}).get("teams") or []] or DEFAULT_TEAMS
        company = ws.get("company") or "Company %d (no name yet)" % (1 + list(db["companies"]).index(cid) if cid in db["companies"] else 0)
        return company, names[n] if isinstance(n, int) and 0 <= n < len(names) else names[0]

    out = []
    for email, m in db.get("members", {}).items():
        company, team = place(m.get("company"), m.get("team", 0))
        created = time.strftime("%Y-%m-%d", time.localtime(m["created"])) if m.get("created") else "Before dates were kept"
        out.append([company, m.get("name"), email, m.get("role"), team, "Active",
                    "Password" if m.get("hash") else "Google", created])
    for cid, c in db.get("companies", {}).items():
        for email, x in c.get("ws", {}).get("invites", {}).items():
            company, team = place(cid, x.get("team", 0))
            out.append([company, x.get("name"), email, x.get("role"), team, "Invited, not signed up", "", ""])
    return sorted(out, key=lambda r: (str(r[0]).lower(), r[5], str(r[1]).lower()))


if __name__ == "__main__":
    try:
        with open(os.path.join(DATA, "db.json")) as f:
            db = json.load(f)
    except OSError:
        sys.exit("No accounts were found. Run this on the computer that runs kae.do.")
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Desktop")
    path = os.path.join(folder, "kae.do accounts " + time.strftime("%Y-%m-%d") + ".csv")
    found = rows(db)
    with open(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(COLUMNS)
        writer.writerows([[safe(v) for v in r] for r in found])
    print(f"{len(found)} rows saved to {path}")
    if len(sys.argv) == 1 and sys.platform == "darwin":
        subprocess.run(["/usr/bin/open", path])

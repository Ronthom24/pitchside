"""One-off migration: export the v1 Python seed data to JSON for the v2 content pipeline.

Usage (needs the v1 code, i.e. `git checkout v1-archive -- backend`):
    cd backend && python ../scripts/migrate/export_v1_content.py ../content
Every record gets `source` and `as_of`. The v1 data had no per-fact sources, so the
source is collection-level and says so honestly (see docs/DATA_QUALITY.md DQ-001).
"""
import json, sys
from pathlib import Path

sys.path.insert(0, ".")
from app import seed_data as base, seed_more as more  # noqa: E402
from app.lessons_data import LESSONS  # noqa: E402
from app.glossary_data import GLOSSARY  # noqa: E402
from app.history_data import HISTORY, ERAS  # noqa: E402

OUT = Path(sys.argv[1])
OUT.mkdir(exist_ok=True)
SRC = "Pitchside editorial team, compiled from public records (club and league sites, Wikipedia)"


def by_id(*lists):
    out = {}
    for lst in lists:
        for item in lst:
            out[item["id"]] = {**out.get(item["id"], {}), **item}
    return list(out.values())


def stamp(rows, as_of="2025-26", source=SRC):
    for r in rows:
        r.setdefault("source", source)
        r["as_of"] = r.get("facts_as_of") or r.get("as_of") or as_of
        r.pop("facts_as_of", None)
    return rows


def dump(name, rows):
    (OUT / f"{name}.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(name, len(rows))


known_birth = {"lionel-messi": "1987-06-24", "cristiano-ronaldo": "1985-02-05", "kylian-mbappe": "1998-12-20",
               "erling-haaland": "2000-07-21", "jude-bellingham": "2003-06-29", "vinicius-junior": "2000-07-12",
               "mohamed-salah": "1992-06-15", "kevin-de-bruyne": "1991-06-28", "harry-kane": "1993-07-28",
               "lamine-yamal": "2007-07-13", "diego-maradona": "1960-10-30", "johan-cruyff": "1947-04-25"}
known_death = {"diego-maradona": "2020-11-25", "johan-cruyff": "2016-03-24"}

clubs = by_id(base.CLUBS, more.CLUBS)
players = by_id(base.PLAYERS, more.PLAYERS)
for p in players:
    for k in ("birth_date", "death_date"):
        if p.get(k) is not None:
            p[k] = str(p[k])
    if not p.get("birth_date") and p["id"] in known_birth:
        p["birth_date"] = known_birth[p["id"]]
    if not p.get("death_date") and p["id"] in known_death:
        p["death_date"] = known_death[p["id"]]
    if p.get("current_club_id") and not p.get("facts_as_of"):
        p["facts_as_of"] = more.AS_OF
for c in clubs:
    c.setdefault("facts_as_of", more.AS_OF if c.get("current_manager_id") else None)
career = {pid: [{"club_name": n, "club_id": cid, "start_year": s, "end_year": e} for n, cid, s, e in v]
          for pid, v in more.CAREERS.items()}
for p in players:
    p["career"] = career.get(p["id"], [])

# v1 lesson levels -> v2 tracks
TRACK = {1: "newcomer", 2: "fan", 3: "student", 4: "fan"}
MOVE = {"transfers-and-contracts": "student", "club-culture": "student", "stats-for-beginners": "analyst"}
lessons = by_id(LESSONS)
lessons.sort(key=lambda l: (l["level"], l["order"]))
for i, l in enumerate(lessons):
    l["track"] = MOVE.get(l["id"], TRACK[l["level"]])
    l["quiz"] = l.get("quiz") or []
    l["legacy_level"] = l.pop("level")
    l.pop("order")
    l["seq"] = i
lessons.sort(key=lambda l: (["newcomer", "fan", "student", "analyst"].index(l["track"]), l["seq"]))
for l in lessons:
    l.pop("seq")

dump("countries", stamp(by_id(base.COUNTRIES, more.COUNTRIES)))
dump("stadiums", stamp(by_id(base.STADIUMS, more.STADIUMS)))
dump("competitions", stamp(base.COMPETITIONS))
dump("managers", stamp(by_id(base.MANAGERS, more.MANAGERS)))
dump("clubs", stamp(clubs))
dump("players", stamp(players))
dump("honours", stamp(base.HONOURS))
dump("rivalries", stamp(base.RIVALRIES + more.RIVALRIES))
dump("club_timeline", stamp(base.TIMELINE))
dump("lessons", stamp(lessons))
dump("glossary", stamp(by_id(base.GLOSSARY, GLOSSARY)))
dump("history", stamp([{k: v for k, v in e.items() if k != "source_note"} for e in HISTORY],
                      source="Widely documented historical record; cross-check against FIFA/UEFA/federation archives"))
dump("history_eras", ERAS)

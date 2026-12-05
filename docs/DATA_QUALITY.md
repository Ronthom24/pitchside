# Data quality log

Every data issue found goes here, with an id, what is wrong, impact, and what we do about it. Newest last.
Rule of the house: blank beats wrong. We never fill a gap with a guess.

| Id | Found | Collection | Issue | Impact | Status |
|---|---|---|---|---|---|
| DQ-001 | 2026-12-05 | all `content/*.json` | v1 data had no per-fact sources. The migration stamps a **collection-level** source ("Pitchside editorial team, compiled from public records") and an `as_of` (the v1 `facts_as_of`, else `2025-26`). That satisfies the build check but is weaker than per-fact citations. | Honest but coarse provenance. | Open: add Wikidata QIDs per club/player and verify against them. |
| DQ-002 | 2026-12-05 | clubs | 37 of 41 clubs have no `current_manager_id`. Only the original 15 clubs have one. | Primers cannot name a manager for most clubs. They simply omit it. | Open. Needs a Wikidata/football-data sweep; managers change often, so not worth hand-filling. |
| DQ-003 | 2026-12-05 | clubs | 26 of 41 clubs have no `playing_style_summary`; 10 have no `stadium_id`; 12 have no `current_competition_id`. | "What to look for" falls back to `identity_tags` and `typical_formation` for these clubs. | Open. |
| DQ-004 | 2026-12-05 | stadiums | 15 of 29 stadiums have no `capacity`. | Capacity is not shown when empty. | Open. |
| DQ-005 | 2026-12-05 | clubs, players, managers | Volatile facts are dated `2025-26`. The 2026-27 season has started, so current-club and manager facts may be out of date. The freshness check warns after 180 days and **fails CI after 730 days** (it does not fail today). | Club pages say "as of 2025-26". | Open. Re-verify before launch. |
| DQ-006 | 2026-12-05 | players | 19 players have no `current_club_id`: retired players, and some current players without a verified club. | Not shown as "plays for". | Expected for retired; check the rest. |
| DQ-007 | 2026-12-05 | lessons | One lesson (`positions-overview`) has no quiz; it uses a "mark as done" instead. | None. | Closed (by design). |
| DQ-008 | 2026-12-05 | history | The v1 `source_note` column ("verify before citing") was dropped in favour of the collection-level source. Individual events are conservative and widely documented, but not individually cited. | As DQ-001. | Open. |
| DQ-009 | 2026-12-05 | history | History events carry only a year, not a month/day, so "On this day" can only show events for which we add a verified date. | `/today` shows few or no events until dates are added and sourced. | Open. See Phase 5 notes. |
| DQ-010 | 2026-12-05 | fixtures | football-data.org's free tier has no Indian Super League and no women's leagues. 6 ISL clubs are in our club content but have no fixtures, primers or tables. | ISL and women's football are first-class in clubs/lessons, but second-class in the match companion. Stated on `/matches` and in the My Club feed. | Open. Needs a free ISL fixtures source with a licence we can verify (none adopted). |
| DQ-011 | 2026-12-05 | fixtures | The free feed's match list has no goal times, bookings or lineups. Recaps and lineup diagrams use them only when present (`detail`, `lineups` columns) and otherwise say what is missing. Lineup diagrams fall back to the club's usual formation, labelled as such. | Recaps are limited to score + table movement for most matches. | Open (by design). |
| DQ-012 | 2026-12-05 | fixtures | Provider team names are matched to our clubs by normalised name plus a short alias list; unmatched names stay unlinked. 17 of our 41 clubs play in competitions on the free tier. | Primers for unmatched teams use the table only (no curated players or style notes). | Open. |
| DQ-013 | 2026-12-05 | test data | `PITCHSIDE_FAKE_DATA=1` serves synthetic fixtures for development and e2e (real team names, invented numbers). Every page prints a TEST DATA banner. It must never be set in production. | None if unset. | Guardrail in place. |

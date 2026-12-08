# Weekly (Monday) score update

Needs the Claude desktop app's built-in browser (the cloud browser and web reader can't do the full-division pulls).

1. Built-in browser on tv.varsity.com: paste `crawl.js`, `await listEvents([...months])`, `crawlAll()`, wait for `_c2.finished`, return `dumpText()`.
   The result is saved to `/tmp/claude-tool-results/…txt`; split it into `data-raw/varsity_2627_raw.txt` and `data-raw/events_2627.txt`.
2. Keep L1-L7 Youth/Junior/Senior divisions (drop IASF/U8), dedupe lines -> `all_2627.txt`.
   Event scores under 50 on a non-final round are running partials (Day 1 x 25%); the scripts use the highest round's event score and skip a team-event whose final score is under 50.
3. `update.py` (set D to a copy of the last published data, never to its own output): adds new team-events in our four divisions to results_2627,
   new teams to teams, updates competitions averages and the this-season status tags in last_season.
4. `bid_odds.py` with bidfield.json, manual.json and all_2627.txt in its folder: bid lines, odds, and bid-field averages (out_scores -> bidfield).
5. Copy the JSON into data/, update the as-of text and ?v= version in index.html, test at 390px, push. Dashboard: upload the same files, point each dataset's source.url at the new blob, update `updated.at`, and edit the as-of text in files/index.html and files/app.js.

## D2 check (Kerri, Dec 7, 2026)
A team is D2, and is left out of every list, if it competed at or got a bid to the D2 Summit, or appears in a Varsity division tagged D2 (2025-26 or 2026-27).
Evidence lives in `data-raw/d2_teams.txt` (2026 D2 Summit results, CheerTheory 2026 D2 bids, 2026-27 D2 divisions) plus the D2 rows in `data-raw/varsity_2526_raw.txt`.
`update.py` runs it through `d2check.py`; `python3 tools/weekly/d2check.py` lists anything still matching (PROG lines = another team of the same program is D2; review with Kerri, since some programs have D1 and D2 locations, e.g. Reign Athletics NJ is D1).
Each week, add that week's D2-tagged division rows to d2_teams.txt (crawl.js drops D2 divisions, so crawl them separately) and the new D2 Summit bids.

## Two teams with one name
- Top Gun - Queen Creek, AZ Young Gunz (Y2K's division, ent 470): Varsity lists two Top Gun All Stars "Young Gunz" in 2025-26 (an L2 Youth team in AZ and an L3 Youth team). Its 2025-26 card uses the L2 Youth rows only (Kerri, Dec 7, 2026): One Up AZ, ATC Phoenix Challenge, ATC Grand Nationals, Aloha GN, USA Super Nationals, Youth Summit (Wild Card 2nd, Finals 12th). Its L3 namesake's At-Large (American Championships, 01/19/2026) is not this team's. Keep this when cards are rebuilt.

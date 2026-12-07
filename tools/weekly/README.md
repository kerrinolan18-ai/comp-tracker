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

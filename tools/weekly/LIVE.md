# Live comp-weekend scores

Started Dec 8, 2026 (Kerri). During our teams' Varsity comp weekends the Competitions tab > This season updates as Varsity posts scores:
Waiting for scores → Day 1 posted → Final.

- **Division (Kerri, Dec 12, 2026):** ranked by Day 1 performance score, then by event score once Day 2 posts. Each tile has the site's video icons (Day 1; then Day 1 and Day 2 side by side), the score-sheet icon (raw, deductions, performance for each day, and the event-score math after Day 2) and, after Day 1 only, the team's typical Day 2 (reference only, never used to rank). No Day 2 targets on the division page.
- **Bid race:** the Dec 11, 2026 redesign in Day 1 mode (live.json `bids.race`), including its "What Day 2 score gets <team> a bid?" ladder.

Live updates go to the **website only** (the Claude dashboard refuses data changes while it is public). The page loads `data/live.json`
(or `test/live.json` on the test page) without caching and checks again every 2 minutes, so open phones update on their own.

## Why it runs on Kerri's computer
The cloud workspace cannot reach tv-admin.varsity.com, and the cloud browser can't do full-division pulls. The pull runs in the Claude desktop app's
built-in browser, so the computer must be on and awake with the Claude app open. If it isn't, that check is skipped.

## One check (scheduled task, about hourly on comp days)
1. Attach and clone the repo with push access (add_repo kerrinolan18-ai/comp-tracker, access push; `git clone --depth 1` to /home/claude/comp-tracker).
2. Built-in browser: open https://tv.varsity.com/results. Run the whole of `tools/weekly/live_crawl.js` with the javascript tool, followed by
   `await liveStart('test')` (test weekends) or `await liveStart('champs')` (ASCS Champs Grand Nationals, Dec 19-20, 2026).
   An empty list means no event is running: stop.
3. Poll with `for(let i=0;i<40&&!_lv.done;i++)await new Promise(r=>setTimeout(r,1000)); _lv.done?liveDump():'still running'` until the result is saved to a file
   (the dump is padded so it never enters the chat).
4. `mkdir -p /home/claude/live && python3 tools/weekly/extract_live.py SAVED.json /home/claude/live/raw.txt /home/claude/live/events.txt`
5. Test weekend: `python3 tools/weekly/pick_test.py /home/claude/live/raw.txt /home/claude/live/events.txt test/config.json`
   then `python3 tools/weekly/live.py test/config.json /home/claude/live/raw.txt data /home/claude/live/live.json` and compare with `test/live.json`.
   Champs: `tools/weekly/live_champs.json` has all five tabs (Y2K, J3, JSlay, C3, Blush); a blank event id is filled from events.txt automatically, then
   `python3 tools/weekly/live.py tools/weekly/live_champs.json /home/claude/live/raw.txt data /home/claude/live/live.json` and compare with `data/live.json`.
6. `python3 tools/weekly/live_changed.py OLD NEW`: if it exits 0, copy NEW over OLD, commit ("Live scores: <its summary line>") and push with `git -c push.negotiate=true push origin HEAD:main`
   (HEAD:main, not plain `main`: a reused clone can be on a detached HEAD with a stale local main, which GitHub rejects as non-fast-forward).
   If it exits 1, push nothing.

## After the weekend
The Monday weekly update loads the full results as usual. Then reset `data/live.json` to `{"rows": []}` so the Competitions tab goes back to the normal view.

## Day 2 model
From 2025-26 two-day Varsity events (Level 2-4, 2,279 team pairs): Day 2 performance score = Day 1 + 0.24 + 1.05 x Day 1 deductions, give or take 1.17.
47 of 50 two-day events weighted the event score 25% Day 1, 75% Day 2 (Semi-Finals/Finals events too). Targets: the Day 2 score (after deductions) that
beats the team in that place in 50% ("even chance") and 80% ("likely") of 10,000 simulations.

## Test weekend (Dec 12-13, 2026)
`pick_test.py` picks, for each of our divisions (Y2K, J3, JSlay, C3, Blush), a two-day event with 3+ teams in a division like ours, using a different event for each tab where possible (Kerri: test several teams at different competitions the same weekend), and uses its 2nd place team after Day 1
as a stand-in (locked in `test/config.json` once picked). Test page: https://kerrinolan18-ai.github.io/comp-tracker/test/ (not linked, noindex).

## Bid race on comp weekend (Dec 11, 2026)
live.py also writes `bids.race` for each entry (same shape as data/race.json, from the same simulation): once Day 1 posts, the Bid race shows Day 1 scores on the LAP medals, heats and lists, the dashboard's video and score-sheet icons on each row, and a Day 2 score ladder. After the Monday reveal (and live.json reset), race.json's `awarded` list shows the bids actually awarded.

## Likely-to-pass teams in the Bid race (Kerri, Dec 15, 2026)
passing.py writes `pass_kind` and `pass_rank` on each flagged row (bidfield, competitions, teams, last_season):
- `type`: outscored a bid winner this season, so it passed on that bid type (`pass_rank` 1 Wild Card, 2 At-Large, 3 Partial-Paid, 4 Full Paid; highest wins). Tag "Passed on <type>".
  Stays in the race, but only for bids above the one it passed on (alloc functions read `pr`). A note row under its level in the laps and a tag in the heat. No Exclude button (Kerri didn't like it).
- `lastyear`: won a 2025-26 national title and skipped the year-end event, or a team Kerri named whose passing is only a past pattern (Cheer Athletics - Denver Youth YET1, Polar, IC3Y). Tag "Passed last year". Out of the laps, bids and chances; listed in the level heat.
- `program`: a program rule Kerri stated as fact (American Cheer, Youth Summit). Tag "Likely to pass". Same treatment as `lastyear`.
- Any team scoring below a `type`, `lastyear` or flagged team in the same race (same level at The Summit, any level in the Youth race, the division at nationals) shows "Behind <team>, who may pass" (heat rows, list rows, and the lap note row for a level's top team).
race_lib.exclusions still exists but is not called; `excl` is {} in race rows. The old "Add back" list was removed.
Also this day: L4.2 is its own Summit level (the pull filter and update.py no longer drop it); only L6 Junior is Summit-eligible.

## Live scores straight from the phone (Kerri, Dec 16, 2026)
- `js/livedirect.js` (+ `js/livedirect_worker.js`): on a comp weekend the page pulls the event from Varsity itself (CORS allows the site), runs `tools/weekly/live.py` unchanged in Pyodide (numpy, from cdn.jsdelivr.net) in a Web Worker, and calls `dash._setLive(rows)` (shim.js). Same Python as the hourly check, so the results match.
- On automatically for Champs days (Dec 19-20, 2026, Pacific). `?direct=champs` forces it, `?direct=test` uses test/config.json (test page weekend), `?direct=off` disables it. It re-runs every 2 minutes while the page is visible; on any failure the page shows "Live: using hourly update" and keeps data/live.json (shim.js ignores an hourly file older than the direct result).
- It fetches `tools/weekly/*.py`, `data/*.json` and every file listed in `data-raw/bids/index.json`: **add each new weekly bid CSV name to index.json**. Update the same lists in livedirect.js if live.py starts reading another data file.
- Test Dec 16, 2026 (built-in browser, test page): about 25 seconds from load to result; same teams and scores as the hourly file for all five tabs (only the order of tied teams differed, fixed by sorting the crawl lines). Not yet timed on a phone.
- Hourly scheduled task stays on as the fallback. Scoring PDF links are not available in direct mode (pdfs.txt); the hourly file has them.

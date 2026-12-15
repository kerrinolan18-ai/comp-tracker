# Weekly (Monday) score update

Needs the Claude desktop app's built-in browser (the cloud browser and web reader can't do the full-division pulls).

1. Built-in browser on tv.varsity.com: paste `crawl.js`, `await listEvents([...months])`, `crawlAll()`, wait for `_c2.finished`, return `dumpText()`.
   The result is saved to `/tmp/claude-tool-results/…txt`; split it into `data-raw/varsity_2627_raw.txt` and `data-raw/events_2627.txt`.
2. Keep L1-L7 Youth/Junior/Senior divisions (drop IASF/U8), dedupe lines -> `all_2627.txt`.
   Event scores under 50 on a non-final round are running partials (Day 1 x 25%); the scripts use the highest round's event score and skip a team-event whose final score is under 50.
3. `update.py` (set D to a copy of the last published data, never to its own output): adds new team-events in our four divisions to results_2627,
   new teams to teams, updates competitions averages and the this-season status tags in last_season.
4. `bid_odds.py` with bidfield.json, manual.json and all_2627.txt in its folder: bid lines, odds, and bid-field averages (out_scores -> bidfield).
   Before it, from the repo root: `python3 tools/weekly/passing.py --write` (likely-to-pass flags for every team on every bid list, all levels: rule (a) outscored a bid winner at the same event without a bid; rule (b) 2025-26 national champion that skipped The Summit / Youth Summit; plus program and team rules Kerri named, e.g. American Cheer takes no teams to the Youth Summit). Then copy each bidfield row's `passing` into the live folder's bidfield.json.
   Then `race.py` (same folder): one shared simulation per event for the Bid race page -> out_race.json (copy to data/race.json). It also rewrites out_bids.json so At a Glance and the Bid race show the same Grand Nationals chances. Put Varsity's bid CSV in the folder as varsity_bids.csv so an event's race switches to the bids actually awarded after its reveal.
   Bid rule (Kerri, Dec 11, 2026): a Wild Card, At-Large or Partial-Paid holder can only upgrade to a paid bid; it can't take another At-Large.
5. Copy the JSON into data/, update the as-of text and ?v= version in index.html, test at 390px, push. Dashboard: upload the same files, point each dataset's source.url at the new blob, update `updated.at`, and edit the as-of text in files/index.html and files/app.js.

## D2 check (Kerri, Dec 7, 2026)
A team is D2, and is left out of every list, if it competed at or got a bid to the D2 Summit, or appears in a Varsity division tagged D2 (2025-26 or 2026-27).
Evidence lives in `data-raw/d2_teams.txt` (2026 D2 Summit results, CheerTheory 2026 D2 bids, 2026-27 D2 divisions) plus the D2 rows in `data-raw/varsity_2526_raw.txt`.
`update.py` runs it through `d2check.py`; `python3 tools/weekly/d2check.py` lists anything still matching (PROG lines = another team of the same program is D2; review with Kerri, since some programs have D1 and D2 locations, e.g. Reign Athletics NJ is D1).
Each week, add that week's D2-tagged division rows to d2_teams.txt (crawl.js drops D2 divisions, so crawl them separately) and the new D2 Summit bids.

## Two teams with one name
- Top Gun - Queen Creek, AZ Young Gunz (Y2K's division, ent 470): Varsity lists two Top Gun All Stars "Young Gunz" in 2025-26 (an L2 Youth team in AZ and an L3 Youth team). Its 2025-26 card uses the L2 Youth rows only (Kerri, Dec 7, 2026): One Up AZ, ATC Phoenix Challenge, ATC Grand Nationals, Aloha GN, USA Super Nationals, Youth Summit (Wild Card 2nd, Finals 12th). Its L3 namesake's At-Large (American Championships, 01/19/2026) is not this team's. Keep this when cards are rebuilt.

## Look-alike names: ask first (Kerri, Dec 7, 2026)
Varsity spells programs and teams inconsistently. When a program and team name look alike but are not an exact match, do not link them: ask Kerri. Arizona = AZ (and other state names = their abbreviations).
`update.py` prints `ASK KERRI` for look-alike names instead of linking them; once confirmed, add the pair to `SAME` in update.py.
Confirmed Dec 7, 2026:
- East Celebrity Elite Envy = the sheet's "Easy Celebrity Elite [Londonberry] ENVY" (Y2K, ent 304)
- ICE - Westfield RAIN = the sheet's ICE Allstars [Indy] RAIN (J3, ent 119; Varsity name used)
- The Stingray Allstars Blackbirds = the sheet's The Stingray Allstars [OH] Blackbird Rays (J3, ent 145). Blackbird Rays is no longer linked to Stingray "Black" (L3 Youth Flex).
- Nor Cal Elite All-Stars- Sacramento MORPHEUS = the sheet's Nor Cal Elite Morpheus (J3, ent 493; competing in L3 Junior Flex this season)
- CheerVille Alabama Vendetta = the sheet's CheerVille [Alabama] Vendetia (JSlay, ent 69; L3 Junior last season)
- Limitless Allstars Sky (C3, ent 544) is the UK team: 2025-26 = JAMfest Northern JAM (Lancashire, England), L3 Senior Coed, 1st, 94.65
- Dec 7, 2026 follow-ups: ATA Gold is L2 Youth Medium this season (not Y2K's division; tagged in the 2025-26 view). CheerVille Alabama Vendetta is Small (Division Teams sheet), so it stays out of JSlay's Full Division. Limitless Allstars Sky is off the dashboard unless it competes in L3 Senior Coed.
- CheerVille [Rocket City] Vendetta = CheerVille Alabama Vendetta (Kerri, Dec 7, 2026); Rocket City row removed from the sheet.
- Brellas (Premier Athletics - Michigan, Y2K ent 132) holds a Regional Summit bid from ASC Queen of the Nile Sandusky Showdown (announced on the team's Instagram Nov 23, 2026; not on Varsity's or CheerTheory's lists). Shown as the tag "Holds Regional Summit bid" (teams.json `other_bid`) and on its card; keep it on rebuilds.
- Regional Summit bids (Kerri, Dec 9, 2026): teams in our divisions holding a Regional Summit bid get the tile tag "Holds Regional Summit bid" (teams.json `other_bid`) and a "Regional Summit <type>" line in their card's bids. Source: CheerTheory regional-summit-bids page plus Varsity's bid CSV (summit_tier "Regional Summit Championship"). They are not counted in bid lists or bid odds. Recheck weekly. As of Dec 9: Young Gunz, Indiana Elite Fierce, Brellas (Y2K); JPAC Citrus, CheerForce Arizona TRIAGE. (J3); Pacific Beach Black Pearl (Blush).
- Infinity Cheer and Dance = Infinity Allstars (Kerri, Dec 10, 2026); Varsity's name Infinity Allstars is used (Royalty, JSlay ent 516; Pink Pearls, Y2K ent 309).
- Non-Varsity videos for other teams (Kerri sends them): js/app.js NVV map, label 'TSN · Nov 8, 2026' etc. Used as the team's this-season video until it has a 2026-27 Varsity video (Dec 11, 2026: Hydro, Lava Girls, Pop Rocks, Bombshells, Cobalt, Love Bugs).

## Bid winners in our divisions (Kerri, Dec 11, 2026)
Any team in one of our divisions that wins a Summit or Youth Summit bid must be in teams.json for that division, so it shows in Full Division > Bids.
Each Monday, after the bid CSV is saved, run `python3 tools/weekly/bidcheck.py data-raw/bids/varsity_bids_<date>.csv` and add every MISSING team (scores from the raw crawl, card from profiles or seasonlib). LOOK-ALIKE lines go to Kerri first.
Other-size bid winners (Kerri, Dec 11, 2026): Full Division > Bids shows them in their own section below our division ("Level 3 Junior Medium · N bids"). They are teams.json rows with `other_size: true` (size, bid, avg_2627), left out of every other Full Division list; update.py keeps them. Unknown sizes stay in our division with a "size unknown" tag. Size comes from the bid list division (CheerTheory/Varsity), or for Flex divisions (no size on the bid list) from the sheet, a team list or Kerri.
Dec 11, 2026: added Blush teams PowerHouse Godspeed (At-Large), Top Gun MAVA Chic, Oregon Dream Teams Radiance, Premier Athletics - Nashville BOBCATS, TNT Cheer Legacy (ent 1708, D1 per Kerri), Stingray Mango, and Nor Cal Elite Sacramento HERO (At-Large). Diamonds All Stars Junior black left out: its bid list division is L1 JUNIOR MEDIUM.
- Youth Summit bids: Varsity's CSV tier is "SUMMIT YOUTH CHAMPIONSHIP" and mixes D1 and D2 teams (no D2 label). Check each MISSING Youth team against CheerTheory's Youth Summit list ("D2 - " prefix = D2, leave out) before adding.
- Dec 11, 2026 other-size bid winners added: J3 (Medium) Bombsquad, Bullets, Fusion, LIBERTY, Jems, Rubies, Beetlejuice, Gossip; Blush (Medium) Godspeed, Junior black; C3 (Medium) WOLFPAC- R3CKLESS; JSlay (Small) Boltz, J4orce, Aurora, Vendetta, Soul Sisters, Trendsetters, NIGHTMARES, Fury, Firestorm, Bliss, Zone Platinum; Y2K (Medium) Legends, Camo, THE CRYSTALS, Glimmer, Hot Shots. JSlay unknown size: Maryland Twisters MoCo Hail 26 bid added. Twist & Shout Tulsa Platinum (C3) is Medium per its bid list (Kerri, Dec 11). Liberty All Stars Reloaded removed: Varsity has it in L2 Youth - Flex - D2 - Small at Champion Cheer and Dance Grand Nationals (CheerTheory's Youth list showed no D2 label).

- When a bid list leaves something unclear (which "Grand Nationals", D1 or D2, size), check the event's Varsity results page first (Kerri, Dec 11, 2026).
- Rankings use the plain average of event scores everywhere (Kerri, Dec 12-13, 2026; replaces the weighted average). Top 3 says "Ranked by average".
- Team cards also list the bid from teams.json when the profile lacks it (Hail 26 case).

## Dec 14, 2026 (Kerri)
- `card27.py` (repo root, after update.py's output is in data/): refreshes each team card's "This season" section from the loaded results; touches nothing else.
- A team with only a Day 1 score posted is added with its Day 1 performance score (noted "Day 1 only") instead of being skipped (Cheer Extreme Florida Suns, UCA Sevierville Showdown, Dec 5-6, 2026).
- TNT Cheer Legacy is D2. Gold Rush Girls and Top Gun Rapture are Medium (out of Y2K's division). Same teams: Cheer Factor MYSTERY, A-List Athletics Vogue, KC Athletic Cheer STEEL (Steel/Slate), Cheer Florida All Stars Hydra and Medusa, East Celebrity Elite - Hingham JEMS (all in `SAME`).
- passing.py rule (a): a bid is tied only to an event that ended on or before its reveal date (Stingray Gold's Dec 7 Cartersville bid had been tied to ASC Battle Under the Big Top, Dec 12-13, which wrongly flagged Louisiana Cheer Force Pink).

## Size check before updating (Kerri, Dec 14, 2026)
After the crawl is merged into work/all_2627.txt and BEFORE update.py, run `python3 tools/weekly/sizecheck.py` and send Kerri its report:
1. Size Unknown teams that now have a 2026-27 video (with the link), so she can watch and confirm the size.
2. Every team whose Varsity division this season shows a size different from the dashboard (listed size vs competed size, Size Unknown vs a sized division, or left out as another size but competed in ours). Teams can be miscategorized or change divisions: change nothing until she answers.
Her answers go into SIZE_FIX in update.py. update.py no longer changes a listed team's size on its own: a Size Unknown team that competed in another size stays listed (HOLD) until she confirms.

## Bids, Dec 14, 2026
- Varsity's CSV now spells tiers "The Summit" / "The Youth Summit" / "The Regional Summit" and names events its own way ("Aloha Spirit Championships Gatlinburg - Showdown"). bidcheck.py, bids_csv.py and passing.py handle both; bids_csv.py ties a bid to an event that ended within 10 days before the reveal.
- `add_bidwinners.py`: bid winners in our divisions with a confirmed size (sheet, team list or Varsity division) added as other-size rows (Aftershock, Unicorns; Love, ICE; Hush, Miss Nova, Snap, Lithiumcats, Starburst).
- D2: tonight's D2 Summit bids appended to d2_teams.txt (D2BID2627). USA Stars TASK FORC3 (C3) removed: D2 Summit Wild Card. The new Youth Flex winners Starstruck, DEJA 2, Aqua Sharks, Midnight, Storm Surge, Neon, Coral Crush, Vengeance are D2 (D2-tagged Varsity divisions) and left out.
- Held for Kerri: Blue Storm Athletics WEATHERGIRLS (D1 division rows, but a D2 program); Stars Vipers Lady Venom (bid list says L3 Junior Small Paid, but it competed in L2 Junior Small at Encore).
- passing.py: a Youth Summit winner from a program with D2 teams can't show a D1 team passed (Helix Blush, Luxe Bliss); the winner's row must be at the bid's level; teams already showing a bid on any list are never flagged (Stingray Fury).
- Woodlands Elite - Katy Junior Mafia holds its L3 Junior Flex At-Large on J3's NCA list (same team; division question sent to Kerri).
- J4 Flex page: `tools/jslay-size/bids_update.py <csv>` (no full rebuild): Med tab = main JSlay rows, Small tab bids, likely-to-pass, NCA Small odds and line (At-Large only to a team with no bid, Dec 11 rule), Champs and race from the main data, cards' bids.
- Kerri's answers (Dec 14, evening): Mango (Blush) and Louisiana Cheer Force Pink (J3) are Medium, FCA Gems Onyx (J3) is Small (SIZE_FIX). PA Starz Black Ice is D2. Woodlands Elite - Katy Junior Mafia is L3 Junior Flex (the NCA list is wrong): off J3's lists (both in D2TEAMS, the "never list" set). Blue Storm WEATHERGIRLS stays off: its NCA team-list entry already marks it D2. Stars Vipers Lady Venom's Encore Paid is an L2 bid (it won L2 Junior Small; a second L3 Paid would break level rotation), so it isn't in J3.
- Lady Venom's Encore Paid is an L2 Junior Small bid (Kerri, Dec 14): `bidfix.py` corrects the CSV row for bids_csv, passing and bidcheck. Xenas, YSL, Icecats confirmed Medium (CONF): Xenas and Icecats off the NCA lists; YSL added as an other-size row (holds its At-Large).

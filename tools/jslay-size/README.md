# L4 Junior Flex size research (jslay-size/) — rebuild

Run in /home/claude/build with the Division Teams sheet copied there as Division_Teams.xlsx (scripts read /home/claude/comp-tracker/data, data-raw, and build/data_dec5 for earlier team ids):
1. `raw_small.py` — L4 Junior Flex 2026-27 results, every size, from data-raw/varsity_2627_raw.txt -> res_l4jf.json
2. `build_small.py` — Small tab (sheet + team lists + crawl, D2 check) and Med tab (= main dashboard JSlay tab); NCA Small odds rerun
3. `nat2526.py` — last season's JAMfest / CHEERSPORT / NCA / Summit, Small and Medium (nat2526_raw.txt)
4. `season_fill.py` — full 2025-26 season for every Small team from data-raw/varsity_2526_raw.txt (seasonlib), team cards, this-season status
Then copy build/data/*.json to jslay-size/data/ and to the Claude dashboard (artifact b8a452f3-…), bump ?v= in jslay-size/index.html.

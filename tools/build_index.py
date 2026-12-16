"""Builds index.html for the Comp Tracker website. Usage: python3 build_index.py OUT_DIR ASOF_TEXT DATA_VERSION"""
import sys, html

OUT, ASOF, VER = sys.argv[1], sys.argv[2], sys.argv[3]
SITE = "https://kerrinolan18-ai.github.io/comp-tracker/"

TEAMS = [
  # tab, header class, division, size, comps (value, label, coming soon?), legend comps, year-end label
  ("Y2K", "y2k", "Level 2 Youth Flex", "Small",
   [("CHAMPS","ASCS Champs Grand Nationals · Dec 19-20, 2026",0),("SUPER6","TSN Super Six · Jan 16-17, 2027",0),("SPIRIT","Spirit Sports · Jan 29-31, 2027",1),("USA","USA (Anaheim) · Mar 13-14, 2027",1),("NCA","NCA All-Star Nationals · Mar 19-21, 2027",0),("GLOBAL","Global Spirit · Apr 10-11, 2027",1)],
   ["CHAMPS","SUPER6","NCA"], "Youth Summit · Apr 23-24, 2026"),
  ("J3", "j3", "Level 3 Junior", "Small",
   [("CHAMPS","ASCS Champs Grand Nationals · Dec 19-20, 2026",0),("SUPER6","TSN Super Six · Jan 16-17, 2027",0),("SPIRIT","Spirit Sports · Jan 29-31, 2027",1),("ALOHA","Aloha PHX · Mar 5-7, 2027",1),("NCA","NCA All-Star Nationals · Mar 19-21, 2027",0),("GLOBAL","Global Spirit · Apr 10-11, 2027",1)],
   ["CHAMPS","SUPER6","NCA"], "The Summit · Apr 30-May 3, 2026"),
  ("JSlay", "jslay", "Level 4 Junior Flex", "Medium",
   [("CHAMPS","ASCS Champs Grand Nationals · Dec 19-20, 2026",0),("SUPER6","TSN Super Six · Jan 16-17, 2027",0),("SPIRIT","Spirit Sports · Jan 29-31, 2027",1),("ALOHA","Aloha PHX · Mar 5-7, 2027",1),("NCA","NCA All-Star Nationals · Mar 19-21, 2027",0),("GLOBAL","Global Spirit · Apr 10-11, 2027",1)],
   ["CHAMPS","NCA"], "The Summit · Apr 30-May 3, 2026"),
  ("C3", "c3", "Level 3 Senior Coed", "Small",
   [("CHAMPS","ASCS Champs Grand Nationals · Dec 19-20, 2026",0),("SUPER6","TSN Super Six · Jan 16-17, 2027",0),("SPIRIT","Spirit Sports · Jan 29-31, 2027",1),("ALOHA","Aloha PHX · Mar 5-7, 2027",1),("UCA","UCA Allstar Nationals · Mar 13-14, 2027",1),("GLOBAL","Global Spirit · Apr 10-11, 2027",1)],
   ["CHAMPS"], "The Summit · Apr 30-May 3, 2026"),
  ("Blush", "blush", "Level 1 Junior", "Small",
   [("CHAMPS","ASCS Champs Grand Nationals · Dec 19-20, 2026",0),("SUPER6","TSN Super Six · Jan 16-17, 2027",0),("SPIRIT","Spirit Sports · Jan 29-31, 2027",1),("ALOHA","Aloha PHX · Mar 5-7, 2027",1),("UCA","UCA Allstar Nationals · Mar 13-14, 2027",1),("GLOBAL","Global Spirit · Apr 10-11, 2027",1)],
   ["SUPER6"], "The Summit · Apr 30-May 3, 2026"),
]
LEG = {"CHAMPS": ("#7C3AED", "Champs (Dec 19-20, 2026)"), "SUPER6": ("#0D9488", "TSN Super Six (Jan 16-17, 2027)"), "NCA": ("#DC2626", "NCA (Mar 19-21, 2027)")}

def team(tab, cls, div, size, comps, legend, ye, first):
    h = f'<section class="cs-team" data-tab="{tab}" id="{tab}"{"" if first else " hidden"}>\n'
    deco = '<span class="cs-deco" aria-hidden="true"></span><span class="cs-deco2" aria-hidden="true"></span>' if tab == "JSlay" else ""
    h += f'<header class="cs-hdr cs-hdr-{cls}">{deco}<div class="cs-hdr-in"><div class="cs-hdr-team">{tab} · Elite D1</div><div class="cs-hdr-div">{div}</div><div class="cs-hdr-size">{size}</div></div></header>\n'
    h += f'<details class="cs-sumbox" id="{tab}-summary"><summary>{tab} Summary</summary><p class="cs-take" data-draw="takeaway" data-tab="{tab}">—</p></details>\n'
    h += f'<nav class="cs-seg" data-tab="{tab}"><button data-view="season" aria-pressed="true">Our Season</button><button data-view="comp" aria-pressed="false">Competitions</button><button data-view="div" aria-pressed="false">Full Division</button><button data-view="last" aria-pressed="false">2025-26</button></nav>\n'
    legs = "".join(f'<span><i class="cs-dot" style="background:{LEG[c][0]}"></i>Competes at {LEG[c][1].split(' (')[0]}</span>' for c in legend)
    h += (f'<div class="cs-view" data-view="div" id="{tab}-division" hidden><nav class="cs-sseg cs-dsub" aria-label="Full Division view"><button type="button" data-dv="season" aria-pressed="true">Season</button><button type="button" data-dv="bids" aria-pressed="false">Bids</button></nav><div class="cs-dvpane" data-dv="season"><div class="cs-legend">{legs}</div><div data-draw="top3" data-tab="{tab}"></div>'
          f'<div class="cs-dsearch-box"><input class="cs-dsearch" type="search" placeholder="Search programs and teams in this division" aria-label="Search programs and teams in this division" autocomplete="off"></div>'
          
          f'<div data-draw="division" data-tab="{tab}"></div></div>'
          f'<div class="cs-dvpane" data-dv="bids" hidden><nav class="cs-sseg cs-dbt" aria-label="Bid type"><button type="button" data-bt="all" aria-pressed="true">All bids</button><button type="button" data-bt="paid" aria-pressed="false">Paid</button><button type="button" data-bt="al" aria-pressed="false">At-Large</button><button type="button" data-bt="wc" aria-pressed="false">Wild Card</button></nav>'
          f'<div class="cs-dsort" role="radiogroup" aria-label="Sort by"><span class="cs-sub">Sort by</span><label><input type="radio" name="{tab}-dsort" value="date" checked> Awarded date</label><label><input type="radio" name="{tab}-dsort" value="avg"> Avg score</label></div>'
          f'<div data-draw="divbids" data-tab="{tab}"></div></div></div>\n')
    opts = "".join(f'<option value="{v}"{" selected" if i == 0 else ""}>{html.escape(l)}{" (coming soon)" if s else ""}</option>' for i, (v, l, s) in enumerate(comps))
    h += (f'<div class="cs-view" data-view="comp" id="{tab}-competitions" hidden><select class="dash-select cs-select cs-comp cs-hidesel" data-tab="{tab}" aria-label="Competition">{opts}</select><div data-draw="compdd"></div>'
          f'<div class="cs-ctlrow"><nav class="cs-seg cs-seg2 cs-mode" data-tab="{tab}"><button data-mode="division" aria-pressed="true">Division</button><button data-mode="bid" aria-pressed="false">Bid race</button></nav>'
          f'<div class="cs-season-rb" role="radiogroup" aria-label="Season"><label><input type="radio" name="{tab}-yr" value="2627" checked> This season</label><label><input type="radio" name="{tab}-yr" value="2526"> Last season</label></div></div>'
          f'<nav class="cs-seg cs-seg2 cs-btype" data-tab="{tab}" aria-label="Bid type" hidden><button data-bt="all" aria-pressed="true">All bids</button><button data-bt="paid" aria-pressed="false">Paid</button><button data-bt="al" aria-pressed="false">At-Large</button></nav>'
          f'<div data-draw="comp" data-tab="{tab}"></div></div>\n')
    h += f'<div class="cs-view" data-view="season" id="{tab}-season"><div data-draw="season" data-tab="{tab}"></div></div>\n'
    h += (f'<div class="cs-view" data-view="last" id="{tab}-2025-26" hidden><select class="dash-select cs-select cs-lastsel" data-tab="{tab}" aria-label="2025-26 competition">'
          f'<option value="ALL" selected>All comps</option><option value="NAT">All Nationals (Jamfest, NCA, CHEERSPORT)</option><option value="JAM">Jamfest · Jan 17-18, 2026</option><option value="NCA">NCA · Feb 27-Mar 1, 2026</option><option value="CS">CHEERSPORT · Feb 13-15, 2026</option><option value="YE">{ye}</option></select>'
          f'<div data-draw="last" data-tab="{tab}"></div></div>\n</section>\n\n')
    return h

overview = '''<section class="cs-team cs-ov" data-tab="ALL" id="all-teams" hidden>
<header class="cs-hdr cs-hdr-all"><div class="cs-hdr-in"><div class="cs-hdr-team">Y2K · J3 · JSlay · C3 · Blush</div><div class="cs-hdr-div">At a Glance</div><div class="cs-hdr-size">2026-27 season</div></div></header>
<details class="cs-sumbox" id="glance-summary"><summary>At a Glance Summary</summary><div class="cs-take" data-draw="ovlede">—</div></details>
<nav class="cs-ovseg" aria-label="Charts"><button type="button" data-g="avg" aria-pressed="true">Season average vs. the top of each division</button><button type="button" data-g="bids" aria-pressed="false">Chance of any Summit bid</button></nav>
<div class="cs-ovgrp" data-g="avg"><div class="cs-ov-hrow"><div class="cs-h">Season average vs. the top of each division</div><details class="cs-info cs-ov-info"><summary aria-label="About this chart"></summary><p>Each division’s top five D1 teams by 2026-27 average event score, plus our team if it isn’t among them (colored). Our averages come from non-Varsity scores until we have a Varsity score; the other teams’ come from Varsity events, mostly one each so far. Tap a team name for its overview.</p></details></div>
<div class="cs-ov-grid">
''' + "".join(f'<div class="cs-card cs-ov-panel" data-tab="{t[0]}"><div class="cs-name">{t[0]} · {t[2]} {t[3]}</div><p class="cs-sub" data-draw="ovsub" data-tab="{t[0]}">—</p><div class="cs-ov-chart" data-draw="ovbars" data-tab="{t[0]}"></div></div>\n' for t in TEAMS) + '''</div></div>
<div class="cs-ovgrp" data-g="bids" hidden><div class="cs-ov-hrow"><div class="cs-h">Chance of any Summit bid</div><details class="cs-info cs-ov-info"><summary aria-label="About bid chances"></summary><p>Each bar is how often our team won any bid in 10,000 simulated competitions at that event. It weighs how many teams are competing for how many bids against how our team scores relative to them. The shades split the bar by bid type: darkest Full Paid, middle Partial-Paid, lightest At-Large (for J3 and JSlay at NCA, At-Large includes Full Paid until the other divisions there are loaded). Teams with no 2026-27 score are drawn from this season’s spread in their level, and our teams use their TSN (non-Varsity) average, with extra uncertainty, until they have a Varsity score. Y2K competes for Youth Summit bids; J3, JSlay and C3 for The Summit. C3 isn’t going to NCA. Bid lines for each bid type are in each team’s Competitions tab.</p></details></div>
<div class="cs-card"><div class="cs-ov-chart cs-ov-bids" data-draw="ovbids"></div><p class="cs-sub cs-ov-legend"><span><i class="cs-sw" style="opacity:1"></i>Full Paid</span><span><i class="cs-sw" style="opacity:.72"></i>Partial-Paid</span><span><i class="cs-sw" style="opacity:.42"></i>At-Large</span><span>Shades of each team’s color</span></p></div></div>
</section>

'''

method = open(sys.argv[0].replace("build_index.py", "method.html"), encoding="utf-8").read()

head = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="data-version" content="{VER}">
<title>Comp Tracker · 2026-27 Comp Season</title>
<meta name="description" content="2026-27 all-star cheer comp season tracker: scores, division rankings and Summit bid chances.">
<meta name="application-name" content="Comp Tracker">
<meta name="apple-mobile-web-app-title" content="Comp Tracker">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="theme-color" content="#000000">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/icon2-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon2-192.png">
<link rel="apple-touch-icon" href="icons/icon2-180.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Comp Tracker">
<meta property="og:title" content="Comp Tracker · 2026-27 Comp Season">
<meta property="og:description" content="Scores, division rankings and Summit bid chances for Y2K, J3, JSlay, C3 and Blush.">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}og-image4.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Comp Tracker logo">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Comp Tracker · 2026-27 Comp Season">
<meta name="twitter:description" content="Scores, division rankings and Summit bid chances for Y2K, J3, JSlay, C3 and Blush.">
<meta name="twitter:image" content="{SITE}og-image4.jpg">
<link rel="stylesheet" href="css/app.css?v={VER}">
</head>
<body>
<div class="cs" id="cs-app">
<div class="cs-top"><h1 class="cs-title">2026-27 Comp Season</h1><span class="cs-asof">{html.escape(ASOF)}</span></div>
'''
tail = f'''
<div class="cs-modal" hidden role="dialog" aria-modal="true" aria-label="Team overview"><div class="cs-modal-box"><button class="cs-modal-x" type="button" aria-label="Close">×</button><input type="hidden" class="cs-pid" value=""><div data-draw="profile"></div></div></div>
<nav class="cs-tabbar" aria-label="Teams"><button data-tab="ALL" aria-pressed="false" class="cs-tab-all">At a Glance</button><button data-tab="Y2K" aria-pressed="true">Y2K</button><button data-tab="J3" aria-pressed="false">J3</button><button data-tab="JSlay" aria-pressed="false">JSlay</button><button data-tab="C3" aria-pressed="false">C3</button><button data-tab="Blush" aria-pressed="false">Blush</button></nav>
</div>
<script src="js/d3.min.js"></script>
<script src="js/shim.js?v={VER}"></script>
<script src="js/app.js?v={VER}"></script>
<script src="js/overview.js?v={VER}"></script>
<script src="js/livedirect.js?v={VER}"></script>
<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{{}}));</script>
<script src="js/track.js?v=20261208a" defer></script>
<script data-goatcounter="https://comptracker.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
'''
body = overview + "".join(team(*t, first=(i == 0)) for i, t in enumerate(TEAMS)) + method
open(OUT + "/index.html", "w", encoding="utf-8").write(head + body + tail)
print("wrote", OUT + "/index.html")

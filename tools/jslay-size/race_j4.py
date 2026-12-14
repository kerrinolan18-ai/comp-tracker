"""Bid race (main dashboard's race.json) for the J4 Flex page: Champs is decided by level across all L4 divisions, so both tabs
use the main JSlay Champs race; NCA is division-specific, so only the Med tab gets the main JSlay NCA race (Small keeps its own rerun)."""
import json
R = json.load(open('/home/claude/comp-tracker/data/race.json'))
out = []
for r in R['rows']:
    if r['tab'] != 'JSlay': continue
    tabs = ['JSlay', 'JMed'] if r['comp'] == 'CHAMPS' else ['JMed']
    for t in tabs:
        x = dict(r); x['tab'] = t; x['key'] = t + '|' + r['comp']; out.append(x)
R2 = dict(R); R2['rows'] = out
json.dump(R2, open('/home/claude/build/data/race.json', 'w'))
print([x['key'] for x in out])

"""Builds test/index.html: the live site's page reading the main data/ files, with live scores from test/live.json.
Usage: python3 make_test_page.py ASOF_TEXT VERSION   (run from the repo root)"""
import subprocess, sys, re, os
asof, ver = sys.argv[1], sys.argv[2]
os.makedirs('test', exist_ok=True)
subprocess.run(['python3', 'tools/build_index.py', 'test', asof, ver], check=True)
h = open('test/index.html', encoding='utf-8').read()
h = re.sub(r'(href|src)="(css|js|icons|fonts|img)/', r'\1="../\2/', h)
h = h.replace('href="manifest.webmanifest"', 'href="../manifest.webmanifest"')
h = re.sub(r"<script>if\('serviceWorker'.*?</script>\n?", '', h)
h = re.sub(r'<script[^>]*goatcounter[^>]*></script>\n?', '', h)
h = re.sub(r'<script src="\.\./js/track\.js[^"]*" defer></script>\n?', '', h)
h = h.replace('<head>', '<head>\n<meta name="robots" content="noindex">\n<meta name="data-base" content="../">\n<meta name="live-src" content="live.json">', 1)
h = h.replace('<title>', '<title>TEST · ', 1)
open('test/index.html', 'w', encoding='utf-8').write(h)
print('test/index.html written')

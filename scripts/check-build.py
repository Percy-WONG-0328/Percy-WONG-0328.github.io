"""Validate output size, search data, and same-site generated links."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import sys

root = Path('public')
errors = []
size = sum(p.stat().st_size for p in root.rglob('*') if p.is_file())
if size > 200 * 1024 * 1024:
    errors.append(f'Build exceeds 200 MB: {size}')
index = root / 'index.json'
try:
    data = json.loads(index.read_text())
    if not isinstance(data.get('pages'), list):
        errors.append('Search index must contain pages array')
except (ValueError, OSError) as exc:
    errors.append(f'Invalid search index: {exc}')
if index.exists() and index.stat().st_size > 1024 * 1024:
    errors.append('Search index exceeds 1 MB')

class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name not in ('href', 'src') or not value:
                continue
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            path = unquote(parsed.path)
            target = root / path.lstrip('/') if path.startswith('/') else self.path.parent / path
            if not target.exists() and not (target / 'index.html').is_file():
                errors.append(f'{self.path}: broken {value}')

for page in root.rglob('*.html'):
    parser = Links()
    parser.path = page
    parser.feed(page.read_text())
if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print(f'Build validation passed: {size / 1024 / 1024:.2f} MB')

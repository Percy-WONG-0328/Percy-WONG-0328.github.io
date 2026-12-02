"""Validate required fields and local image references before Hugo builds."""
from pathlib import Path
import re
import sys

errors = []
for path in Path('content/posts').glob('*/index.md'):
    text = path.read_text()
    parts = text.split('---', 2)
    if len(parts) != 3:
        errors.append(f'{path}: missing YAML front matter')
        continue
    front, body = parts[1:]
    if re.search(r'^draft:\s*true\s*$', front, re.M):
        continue
    for field in ('title', 'date', 'slug', 'summary', 'cover', 'cover_alt'):
        if not re.search(rf'^{field}:\s*\S+', front, re.M):
            errors.append(f'{path}: missing {field}')
    cover = re.search(r'^cover:\s*[\'\"]?([^\n\'\"]+)', front, re.M)
    images = re.findall(r'!\[[^\]]*\]\(([^\s)]+)', body)
    if cover:
        images.append(cover.group(1).strip())
    for image in images:
        if image.startswith(('http://', 'https://', '/')):
            errors.append(f'{path}: use a bundle-relative image: {image}')
        elif not (path.parent / image).is_file():
            errors.append(f'{path}: missing image {image}')
if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print('Content validation passed')

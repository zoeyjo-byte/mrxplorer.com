"""Refresh lastmod for the canonical URLs already listed in sitemap.xml."""
from datetime import date
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
sitemap = root / 'sitemap.xml'
dirty_files = set(subprocess.check_output(
    ['git', 'status', '--porcelain', '--untracked-files=all'], cwd=root, text=True
).splitlines())
dirty_paths = {entry[3:] for entry in dirty_files}


def last_modified(url):
    route = urlsplit(url).path.lstrip('/')
    relative = Path(route)
    candidates = [relative] if relative.suffix else [relative / 'index.html', relative.with_suffix('.html')] if route else [Path('index.html')]
    source = next((path for path in candidates if (root / path).is_file()), None)
    if source is None:
        raise ValueError(f'No source for {url}')
    article = root / 'content' / 'articles' / f'{relative.name}.md'
    if route.startswith('articles/') and article.is_file():
        return re.search(r'^dateModified: (\d{4}-\d{2}-\d{2})$', article.read_text(), re.M)[1]
    if source.as_posix() in dirty_paths:
        return date.today().isoformat()
    return subprocess.check_output(
        ['git', 'log', '-1', '--format=%as', '--', source.as_posix()], cwd=root, text=True
    ).strip()


def update(match):
    entry = match[0]
    url = re.search(r'<loc>([^<]+)</loc>', entry)[1]
    tag = f'<lastmod>{last_modified(url)}</lastmod>'
    if '<lastmod>' in entry:
        return re.sub(r'<lastmod>[^<]+</lastmod>', tag, entry)
    return entry.replace('</loc>', f'</loc>{tag}', 1)


source = sitemap.read_text()
sitemap.write_text(re.sub(r'<!--.*?-->|<url>.*?</url>',
                          lambda entry: entry[0] if entry[0].startswith('<!--') else update(entry),
                          source, flags=re.S))

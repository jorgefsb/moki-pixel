"""Diario de Moki. Ejecutar con Python 3.9+ desde una copia de este repositorio."""
from collections import Counter
from datetime import date
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import sys
import re
import xml.etree.ElementTree as ET

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'sitio'
base = 'https://moki.jorgesuarez.com.mx'
diary = '/juegos/portal/diario/'
quote = 'The other person is not a puzzle to solve. They are a system to encounter. And so are you.'


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = set()
        self.ids = set()

    def handle_starttag(self, name, attrs):
        d = dict(attrs)
        if 'id' in d:
            assert d['id'] not in self.ids, d['id']
            self.ids.add(d['id'])
        for attr in ('href','src'):
            if d.get(attr):
                self.links.add(d[attr])


def local_path(path):
    assert path.startswith('/juegos/') and '..' not in path
    return root / path.lstrip('/') / 'index.html' if path.endswith('/') else root/path[1:]


def check(lang):
    page = diary + ('en/' if lang == 'en' else '')
    html = local_path(page).read_text('utf-8')
    refs = References()
    refs.feed(html)
    assert {'por-fecha', 'taller', 'la-foto', 'prueba', 'partidas', 't-echo', 't-lower', 'taza'} <= refs.ids
    assert quote in html and 'Mihai Pohontu' in html
    assert 'data-idioma="' + ('es' if lang == 'en' else 'en') + '"' in html
    dates = []
    entries = []
    for day, inside in re.findall(r'<details id="dia-([\d-]+)"[^>]*>(.*?)</details>',html,re.S):
        dates.append(date.fromisoformat(day))
        assert f'datetime="{day}"' in inside
        summary = inside.split('</summary>')[0]
        rows = re.findall(r'<li><a href="([^"]+)"><span>(.*?)</span><b>(.*?)</b>',inside)
        assert int(re.search(r'<strong>(\d+)\b',summary)[1]) == len(rows) > 0, day
        counts = Counter(title for path,title,note in rows)
        for title,n in counts.items():
            assert f'{title} {n}' in summary
        for url,game,title in rows:
            u = urlsplit(unescape(url))
            assert title.strip() and u.fragment
            entries.append((day, game, u.fragment))
    assert entries and len(entries) == len(set(entries))
    assert dates == sorted(set(dates),reverse=True)
    rss = ET.parse(local_path(page+'rss.xml')).find('channel')
    assert rss.findtext('link') == base+page
    assert rss.findtext('language').startswith(lang)
    assert rss.find('{http://www.w3.org/2005/Atom}link').get('href') == base+page+'rss.xml'
    ids = []
    for item in rss.findall('item'):
        assert item.findtext('title') and item.findtext('description')
        if item.findtext('category') == 'Dyad':
            assert quote in item.findtext('description') and 'Mihai Pohontu' in item.findtext('description')
        guid = item.findtext('guid')
        assert guid and guid.endswith('-'+lang)
        dest = item.findtext('link')
        assert dest.startswith(base+'/juegos/') and dest[len(base):] in refs.links, dest
        ids.append(guid[:-3])
    assert ids and len(ids)==len(set(ids))
    for link in refs.links:
        u = urlsplit(urljoin(base+page,link))
        if u.netloc != urlsplit(base).netloc or not u.path.startswith('/juegos/'):
            continue
        p = local_path(u.path)
        assert p.is_file(), (lang,link,p)
        if u.fragment:
            assert re.search(r'''(?:\sid\s*=\s*["'])'''+re.escape(u.fragment)+r'''["']''',p.read_text('utf-8')), link
    for back in (['/juegos/portal/en/'] if lang=='en' else ['/juegos/','/juegos/portal/'])+['/juegos/dyad/']:
        assert f'href="{page}' in local_path(back).read_text('utf-8'), back
    print(lang,len(dates),'fechas,',len(entries),'notas,',len(ids),'RSS,',len(refs.links),'referencias')
    return entries,ids


if __name__ == '__main__':
    assert check('es') == check('en'), 'Los dos idiomas deben cubrir las mismas entradas'

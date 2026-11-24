#!/usr/bin/env python3
"""Static audit for this HTML/CSS/JavaScript site (Python standard library only)."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from collections import Counter
import json, re, sys
ROOT=Path(__file__).resolve().parent.parent
class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs=[]; self.ids=[]; self.imgs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get('id'):self.ids.append(a['id'])
        for k in ('src','href','poster'):
            if a.get(k):self.refs.append((tag,a[k]))
        if tag=='img' and a.get('src'):self.imgs.append(a)

def audit():
    issues=[]; pages=list(ROOT.rglob('*.html'));num_imgs=0
    for page in pages:
        parser=PageParser();parser.feed(page.read_text(encoding='utf-8'))
        num_imgs+=len(parser.imgs)
        for ident,n in Counter(parser.ids).items():
            if n>1:issues.append(f'{page.relative_to(ROOT)}: duplicate ID {ident} ({n})')
        for tag,link in parser.refs:
            url=urlsplit(link)
            if url.scheme or url.netloc or link.startswith(('#','mailto:','tel:','data:','//')):continue
            if not url.path:continue
            target=(ROOT/url.path.lstrip('/')) if url.path.startswith('/') else (page.parent/url.path)
            if url.path=='/':target=ROOT/'index.html'
            if not target.is_file():issues.append(f'{page.relative_to(ROOT)}: missing {url.path}')
        for image in parser.imgs:
            if (image.get('src') and not (image.get('width') and image.get('height'))):
                issues.append(f'{page.relative_to(ROOT)}: dimensions missing for {image.get("src")}')
    empty=[p.relative_to(ROOT) for p in ROOT.rglob('*') if p.is_file() and p.stat().st_size==0]
    if empty: issues.extend(f'empty file: {x}' for x in empty)
    catalog=(ROOT/'assets/projects-data.js').read_text(encoding='utf-8')
    catalog=json.loads(catalog.split('=',1)[1].strip().rstrip(';'))
    for project in catalog:
        for view in project.get('views',[]):
            if not (ROOT/view['image']).is_file():
                issues.append(f'{project["title"]}: missing gallery image {view["image"]}')
    print(f'Checked {len(pages)} pages, {num_imgs} images, {len(catalog)} project entries. Issues: {len(issues)}')
    for issue in issues:print('FAIL:',issue)
    return 1 if issues else 0
if __name__=='__main__':sys.exit(audit())

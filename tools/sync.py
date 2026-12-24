#!/usr/bin/env python3
"""Noční synchronizace aplikace Navrhni si zahradu.

Vstup:  --db      soubor JSONL z dashboardu (kolekce products, jeden dokument na řádek: {id, data, version})
        --photos  složka s fotkami nahranými v dashboardu (jméno souboru = id assetu)
Výstup (složka --out):
        updates/*.json + updates.json   změny dokumentů products/* pro dashboard (merge)
        summary.json                     statistiky pro stats/summary
        thumbs.webp                      miniatury pro dashboard
        report.json                      co se změnilo (pro log)
A v repozitáři přepíše products.json a img/*.webp.
"""
import argparse, concurrent.futures as cf, datetime as dt, gzip, html, io, json, os, re, sys, time, urllib.request, urllib.parse
from collections import Counter, defaultdict

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOP = 'https://www.pierre-design.cz'
SB = 'https://zaliddeklnhfpzkvtgfd.supabase.co/rest/v1/events'
SBK = 'sb_publishable_o2-sv1z8tfvC0Mbi5oR4rQ_MnkX_YA-'
UA = {'User-Agent': 'Mozilla/5.0 (navrhni-zahradu sync)'}
EXCL = ['poukaz', 'impregnac', 'impregnovat', 'e-book', 'video-', 'vraceni', 'podlozka', 'vysazeni', 'vzkaz', 'nfc', 'les-v', 'les-ve', 'maly-eden',
        'zenova-zahradka', 'kreativni-set', 'forma-', 'bedynka', '-set', 'set-']
CATS = [('Andělé a hřbitov', ['andel', 'andil', 'marie', 'dlane', 'pametni', 'srdic', 'modlic']),
        ('Trpaslíci a skřítci', ['trpas', 'skrit', 'trpajz', 'sotek', 'elf', 'troll', 'rarach', 'cert', 'sisac', 'vejce', 'annabelle', 'freddy', 'jason', 'michael', 'hannibal', 'jeptiska', 'bubba', 'hra-o-truny']),
        ('Draci a chrliči', ['drak', 'drac', 'chrlic']),
        ('Buddha a mniši', ['buddh', 'mnich', 'mnis', 'ganes', 'siddhart']),
        ('Víly a domečky', ['vila', 'domec', 'zamec', 'chyse', 'houb', 'muchom', 'zvonec']),
        ('Psi', ['pes', 'psik', 'pejs', 'jork', 'mops', 'buldo', 'bisonek', 'civav', 'labrador', 'basset', 'bigl', 'kokr', 'shar', 'shih', 'jezevcik', 'stene', 'cockapoo', 'maltez']),
        ('Kočky', ['kock', 'kocic', 'kote', 'kotat', 'kocour', 'kitty']),
        ('Ptáci a pítka', ['ptac', 'pitko', 'sov', 'orel', 'bazen'])]
NUM = r'(\d+(?:[.,]\d+)?)'


def get(url, binary=False, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read()
                return b if binary else b.decode('utf-8', 'ignore')
        except Exception as e:
            if i == tries - 1:
                raise
            time.sleep(2 + i * 3)


def category(slug):
    for c, keys in CATS:
        if any(k in slug for k in keys):
            return c
    return 'Zvířata a další'


def clean_name(n):
    n = re.sub(r'\s*\|.*$', '', n)
    n = re.sub(r'(?i)^(zahradn[ií] )?betonov[áý] (nástěnná )?(dekorace|figurka)\s*[-–]?\s*', '', n)
    n = re.sub(r'(?i)^(zahradn[ií] )?(figurka)\s*[-–]\s*', '', n)
    n = re.sub(r'(?i)\s*[–-]\s*(betonov|zahradn|mrazuvzdorn|ruční).*$', '', n)
    n = re.sub(r'(?i)^betonov[ýáé] ', '', n)
    n = re.sub(r'\s*\(pouze 50 kus[ůu]\)', '', n).strip(' -–')
    return (n[:1].upper() + n[1:])[:80]


def page_text(s):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
    return re.sub(r'\s+', ' ', t)


def scrape_product(slug):
    s = get(f'{SHOP}/p/{slug}')
    price = re.search(r'itemprop="price" content="([\d.]+)"', s)
    title = re.search(r'property="og:title" content="([^"]+)"', s)
    img = re.search(r'property="og:image" content="([^"]+)"', s)
    cut = page_text(s).split('Související produkty')[0]
    h = None
    for pat in [r'[Vv]ýška\s*:?\s*(?:cca\.?\s*)?' + NUM + r'\s*(cm|mm)?', r'\bV\s*:\s*(?:cca\.?\s*)?' + NUM + r'\s*(cm|mm)?', r'\bV\s*' + NUM + r'\s*(cm|mm)']:
        m = re.search(pat, cut)
        if m:
            h = float(m.group(1).replace(',', '.')) / (10 if m.group(2) == 'mm' else 1)
            break
    return {'slug': slug, 'price': round(float(price.group(1))) if price else None,
            'eshopName': html.unescape(title.group(1)).replace(' :: Pierre design', '').strip() if title else slug,
            'img': img.group(1) if img else None, 'h': h if h and 1 <= h <= 300 else None}


def shop_slugs():
    xml = gzip.decompress(get(f'{SHOP}/sitemap-products.xml.gz', binary=True)).decode('utf-8', 'ignore')
    out = []
    for u in re.findall(r'<loc>https://www\.pierre-design\.cz/p/([^<]+)</loc>', xml):
        u = u.strip('/')
        if '/' in u or u.isdigit() or any(k in u for k in EXCL):
            continue
        out.append(u)
    return sorted(set(out))


_session = None


def cutout(img_bytes, dest):
    """Odstraní pozadí, ořízne a uloží WebP (max 600 px). Vrátí poměr stran."""
    global _session
    from PIL import Image, ImageOps
    from rembg import remove, new_session
    if _session is None:
        _session = new_session('isnet-general-use')
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(img_bytes))).convert('RGB')
    im.thumbnail((1200, 1200))
    o = remove(im, session=_session, post_process_mask=True)
    bb = o.getbbox()
    if bb:
        o = o.crop(bb)
    o.thumbnail((600, 600), Image.LANCZOS)
    o.save(dest, 'WEBP', quality=80, method=4)
    return round(o.width / o.height, 3)


def stats():
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=90)).strftime('%Y-%m-%dT%H:%M:%S')
    rows, off = [], 0
    while True:
        q = f'{SB}?select=created_at,session,type,product,qty,value,device&created_at=gte.{since}&order=created_at.asc&limit=1000&offset={off}'
        req = urllib.request.Request(q, headers={'apikey': SBK, 'Authorization': 'Bearer ' + SBK, **UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            part = json.loads(r.read())
        rows += part
        if len(part) < 1000:
            break
        off += 1000
    return rows


def summarize(rows, names):
    tz = dt.timezone(dt.timedelta(hours=1))
    now = dt.datetime.now(tz)
    S = defaultdict(lambda: {'types': set(), 'steps': [], 't': None, 'device': '', 'items': 0, 'value': 0, 'adds': []})
    for r in rows:
        if r['session'].startswith('test'):
            continue
        s = S[r['session']]
        t = dt.datetime.fromisoformat(r['created_at'].replace('Z', '+00:00')).astimezone(tz)
        s['t'] = s['t'] or t
        s['device'] = r.get('device') or s['device']
        if r['type'] not in s['types']:
            s['steps'].append(r['type'])
        s['types'].add(r['type'])
        if r['type'] == 'add' and r.get('product'):
            s['adds'].append(r['product'])
        if r['type'] == 'cart':
            s['items'] = r.get('qty') or s['items']
            s['value'] = r.get('value') or s['value']
            s['carted'] = (r.get('product') or '').split(',')
    days = {}
    for i in range(89, -1, -1):
        d = (now - dt.timedelta(days=i)).strftime('%Y-%m-%d')
        days[d] = {'d': d, 's': 0, 'photo': 0, 'add': 0, 'cart': 0, 'value': 0}
    tot = Counter()
    dev = Counter()
    adds, carts = Counter(), Counter()
    cutoff = now - dt.timedelta(days=30)
    for s in S.values():
        if not s['t']:
            continue
        d = s['t'].strftime('%Y-%m-%d')
        if d in days:
            x = days[d]
            x['s'] += 1
            x['photo'] += 'photo' in s['types']
            x['add'] += 'add' in s['types']
            x['cart'] += 'cart' in s['types']
            x['value'] += s['value'] if 'cart' in s['types'] else 0
        if s['t'] >= cutoff:
            tot['sessions'] += 1
            for k in ('photo', 'add', 'snap', 'cart', 'scale'):
                tot[k] += k in s['types']
            if 'cart' in s['types']:
                tot['value'] += s['value']
            dev[s['device'] or 'neznámé'] += 1
            for p in s['adds']:
                adds[p] += 1
            for p in s.get('carted', []):
                if p:
                    carts[p] += 1
    first = next((k for k, v in days.items() if v['s']), None)
    dlist = [v for k, v in days.items() if first and k >= first] or []
    recent = sorted([s for s in S.values() if s['t']], key=lambda s: s['t'], reverse=True)[:30]
    return {
        'updated': int(time.time() * 1000),
        'totals': dict(tot),
        'days': dlist[-90:],
        'devices': dict(dev.most_common()),
        'top': [{'id': k, 'name': names.get(k, k), 'adds': v, 'carts': carts.get(k, 0)} for k, v in adds.most_common(10)],
        'recent': [{'t': int(s['t'].timestamp() * 1000), 'device': s['device'], 'steps': s['steps'], 'items': len(s['adds']) if not s['items'] else s['items'], 'value': s['value'] if 'cart' in s['types'] else 0} for s in recent],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--db', required=True)
    ap.add_argument('--photos', default='')
    ap.add_argument('--out', required=True)
    ap.add_argument('--no-scrape', action='store_true')
    a = ap.parse_args()
    os.makedirs(os.path.join(a.out, 'updates'), exist_ok=True)
    docs = {}
    with open(a.db, encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            o = json.loads(line)
            if 'data' in o and o.get('id'):
                docs[o['id']] = dict(o['data'])
    upd = defaultdict(dict)
    report = {'new': [], 'gone': [], 'back': [], 'price': [], 'photos': [], 'errors': []}

    # 1) e-shop: ceny, nové a zmizelé výrobky
    if not a.no_scrape:
        slugs = shop_slugs()
        with cf.ThreadPoolExecutor(8) as ex:
            res = {}
            def safe(s):
                try:
                    return scrape_product(s)
                except Exception as e:
                    report['errors'].append(f'{s}: stránku se nepodařilo načíst')
                    return None
            for slug, r in zip(slugs, ex.map(safe, slugs)):
                res[slug] = r
        for slug, r in res.items():
            if not r or r['price'] is None:
                continue
            d = docs.get(slug)
            if d is None:
                h = r['h'] or 0
                nd = {'name': clean_name(r['eshopName']), 'eshopName': r['eshopName'], 'price': r['price'], 'h': h, 'cat': category(slug),
                      'ar': 1, 'v': 1, 'hidden': not h, 'isNew': True, 'gone': False}
                try:
                    if r['img']:
                        nd['ar'] = cutout(get(r['img'], binary=True), os.path.join(REPO, 'img', slug + '.webp'))
                    else:
                        nd['hidden'] = True
                except Exception as e:
                    nd['hidden'] = True
                    report['errors'].append(f'{slug}: fotka se nezpracovala ({e})')
                docs[slug] = nd
                upd[slug].update(nd)
                report['new'].append(nd['name'])
                continue
            if r['price'] != d.get('price'):
                report['price'].append(f"{d.get('name')}: {d.get('price')} → {r['price']} Kč")
                upd[slug]['price'] = d['price'] = r['price']
            if r['eshopName'] != d.get('eshopName'):
                upd[slug]['eshopName'] = d['eshopName'] = r['eshopName']
            if d.get('gone'):
                upd[slug]['gone'] = d['gone'] = False
                report['back'].append(d.get('name'))
        for slug, d in docs.items():
            if slug not in slugs and not d.get('gone'):
                upd[slug]['gone'] = d['gone'] = True
                report['gone'].append(d.get('name'))

    # 2) nové fotky z dashboardu
    for slug, d in docs.items():
        ph = d.get('photo') or {}
        if ph.get('id') and (ph.get('at') or 0) > (d.get('photoDone') or 0):
            src = os.path.join(a.photos, ph['id'])
            if not os.path.exists(src):
                report['errors'].append(f"{d.get('name')}: nahraná fotka nebyla k dispozici")
                continue
            try:
                ar = cutout(open(src, 'rb').read(), os.path.join(REPO, 'img', slug + '.webp'))
                v = int(d.get('v') or 1) + 1
                upd[slug].update({'ar': ar, 'v': v, 'photoDone': ph['at']})
                d.update({'ar': ar, 'v': v, 'photoDone': ph['at']})
                report['photos'].append(d.get('name'))
            except Exception as e:
                report['errors'].append(f"{d.get('name')}: fotku se nepodařilo zpracovat ({e})")

    # 3) products.json pro aplikaci
    live = []
    for slug in sorted(docs):
        d = docs[slug]
        if d.get('hidden') or d.get('gone') or not (d.get('h') or 0) > 0:
            continue
        if not os.path.exists(os.path.join(REPO, 'img', slug + '.webp')):
            continue
        live.append({'id': slug, 'name': d['name'], 'price': d['price'], 'h': d['h'], 'cat': d.get('cat') or category(slug),
                     'url': '/p/' + slug, 'ar': d.get('ar') or 1, 'v': int(d.get('v') or 1)})
    live.sort(key=lambda p: (p['cat'], p['name']))
    with open(os.path.join(REPO, 'products.json'), 'w', encoding='utf-8') as f:
        json.dump(live, f, ensure_ascii=False, separators=(',', ':'))
    report['live'] = len(live)
    report['total'] = len(docs)

    # 4) miniatury pro dashboard
    from PIL import Image
    T, C = 96, 20
    order = sorted(docs)
    R = (len(order) + C - 1) // C
    sh = Image.new('RGBA', (C * T, R * T), (0, 0, 0, 0))
    for i, slug in enumerate(order):
        p = os.path.join(REPO, 'img', slug + '.webp')
        if os.path.exists(p):
            im = Image.open(p).convert('RGBA')
            im.thumbnail((T - 6, T - 6), Image.LANCZOS)
            sh.paste(im, ((i % C) * T + (T - im.width) // 2, (i // C) * T + (T - im.height) // 2), im)
        if docs[slug].get('ti') != i:
            upd[slug]['ti'] = i
    sh.save(os.path.join(a.out, 'thumbs.webp'), 'WEBP', quality=78)

    # 5) statistiky
    try:
        summary = summarize(stats(), {k: v.get('name', k) for k, v in docs.items()})
        json.dump(summary, open(os.path.join(a.out, 'summary.json'), 'w'), ensure_ascii=False)
        report['sessions30'] = summary['totals'].get('sessions', 0)
    except Exception as e:
        report['errors'].append(f'statistiky se nepodařilo načíst ({e})')

    # 6) změny pro dashboard
    batch = []
    for slug, fields in upd.items():
        if not fields:
            continue
        fp = os.path.join(a.out, 'updates', re.sub(r'[^a-z0-9-]', '_', slug) + '.json')
        json.dump(fields, open(fp, 'w'), ensure_ascii=False)
        batch.append({'op': 'merge', 'path': 'products/' + slug, 'file_path': os.path.abspath(fp)})
    json.dump([batch[i:i + 50] for i in range(0, len(batch), 50)], open(os.path.join(a.out, 'updates.json'), 'w'))
    parts = []
    if report['new']: parts.append(f"nové výrobky: {', '.join(report['new'][:8])}{'…' if len(report['new']) > 8 else ''}")
    if report['price']: parts.append(f"změna ceny u {len(report['price'])} výrobků")
    if report['gone']: parts.append(f"zmizelo z e-shopu: {', '.join(report['gone'][:5])}")
    if report['back']: parts.append(f"znovu na e-shopu: {', '.join(report['back'][:5])}")
    if report['photos']: parts.append(f"nové fotky: {', '.join(report['photos'][:5])}")
    if report['errors']: parts.append('problémy: ' + '; '.join(report['errors'][:3]))
    report['message'] = (f"Aktualizace hotová: v aplikaci {report['live']} z {report['total']} výrobků. " + ('; '.join(parts) if parts else 'Beze změn na e-shopu.')).strip()
    json.dump(report, open(os.path.join(a.out, 'report.json'), 'w'), ensure_ascii=False, indent=1)
    print(report['message'])
    print(f"Dávek změn pro dashboard: {len(batch)} dokumentů")


if __name__ == '__main__':
    main()

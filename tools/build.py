"""Собирает index.ru.html и index.html (английская, тексты из page_en.py) из src/: python3 tools/build.py"""
import pathlib, re, sys
sys.dont_write_bytecode = True
import page_en as E
r = pathlib.Path(__file__).resolve().parent.parent; s = r / 'src'; RU = re.compile('[А-Яа-яё]')
page, app = (s / 'page.html').read_text(encoding='utf8'), (s / 'app.js').read_text(encoding='utf8')
def build(page, app, en=False):
    h = page
    for k, p in (('/*THREE*/', 'vendor/three.min.js'), ('/*ORBIT*/', 'vendor/OrbitControls.js'), ('/*SPLIT*/', 'split.js'), ('/*APP*/', None)):
        t = app if p is None else (s / p).read_text(encoding='utf8')
        if en and p == 'split.js': t = re.sub(r'^//.*\n', '', t, flags=re.M).replace('насквозь', 'through')
        if en and p and RU.search(t): sys.exit(f'Без перевода: {p}')
        h = h.replace(k, t.replace('</script', '<\\/script'))
    return h
def english(page, app):
    left = []
    for a, b in E.PAGE:
        if a not in page: left.append(a)
        page = page.replace(a, b)
    for a, b in E.SUB:
        if a not in app: left.append(a)
        app = app.replace(a, b)
    def tr(m):
        q = next((x for x in m.groups() if x is not None), None)
        if q is None: return '' if m[0].startswith('//') else m[0]   # русские комментарии в английскую страницу не идут
        if q in E.LIT and (RU.search(q) or q in ('2,5', '3,3', '2,8')): return m[0][0] + E.LIT[q].replace("'", "\\'" if m[0][0] == "'" else "'") + m[0][-1]
        return m[0]
    app = re.sub(r"(?<![:\\'\"])//[^\n]*|/\*.*?\*/|'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`", tr, app, flags=re.S)
    left += [f'app.js:{i + 1}: {m}' for i, l in enumerate(app.split('\n')) for m in re.findall('.{0,40}[А-Яа-яё].{0,60}', l) if 'без детали' not in m] + [m for m in re.findall('.{0,40}[А-Яа-яё].{0,60}', page) if 'По-русски' not in m]
    if left: sys.exit('Без перевода:\n' + '\n'.join(left))
    return page, app
(r / 'index.ru.html').write_text(build(page, app), encoding='utf8')
(r / 'index.html').write_text(build(*english(page, app), en=True), encoding='utf8')

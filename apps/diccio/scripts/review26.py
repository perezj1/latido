"""Apply reviewed levels and morphology after reconstructing the original deck."""
import hashlib
import json

def apply_review(root,words):
    def read(name):
        return (root/'content'/name).read_text(encoding='utf8')
    levels=json.loads(read('niveles26.json'))
    forms=json.loads((root/'public/lexikon26.json').read_text(encoding='utf8'))
    manual=json.loads(read('revision26.json'))
    for row in read('vida26.txt').splitlines():
        if row.startswith('@'):
            level=row[1:]
        elif row:
            topic,kind,key,extra,es,de,translation=row.split('|')
            words.append(dict(id='v26-'+hashlib.sha256(key.encode()).hexdigest()[:14],
                tema=topic,tipo=kind,palabra=key,extra=extra,ipa='',es=es,ejemplo=de,
                ejemploEs=translation,nivel=level,nota='',origen='vida26'))
    assert len({p['palabra'].casefold() for p in words})==len(words)
    for p in words:
        k=p['palabra']
        if k in levels:p['nivel']=levels[k]['nivel']
        p.update(forms.get(k,{}))
        p.update(manual.get(k,{}))
        p['ejemplo']=p['ejemplo'].replace('An der Kasse fehlt mir den ', 'An der Kasse fehlt mir der ')
        p.pop('gramatica',None)
    # Recompute cross-topic grammar membership after level moves.
    from topics22 import assign_grammar
    assign_grammar(words)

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
    launch=json.loads(read('revision32.json'))
    examples={}
    for row in read('ejemplos33.txt').splitlines():
        key,de,es,meaning=row.split('|')
        assert key not in examples and de.count('*')==2 and es
        examples[key]=dict(ejemplo=de,ejemploEs=es)
        if meaning:examples[key]['es']=meaning
    for p in words:
        k=p['palabra']
        if k in levels:p['nivel']=levels[k]['nivel']
        p.update(forms.get(k,{}))
        p.update(manual.get(k,{}))
        p.update(launch.get(k,{}))
        p.update(examples.pop(k,{}))
        p['ejemplo']=p['ejemplo'].replace('An der Kasse fehlt mir den ', 'An der Kasse fehlt mir der ')
        p.pop('gramatica',None)
    assert not examples, list(examples)
    # Recompute cross-topic grammar membership after level moves.
    from topics22 import assign_grammar
    # Keep the regional entries assigned exclusively to their original topics in Ruta suiza.
    regional={'zügeln','parkieren','Kondukteur','Bürli','Bise','Cheminée','Finken'}
    assign_grammar([p for p in words if p['id'] not in regional])

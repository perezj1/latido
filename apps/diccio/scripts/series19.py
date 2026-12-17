"""Expand curated noun + verb combinations into vocabulary and contextual examples."""
import hashlib
import json


def expand(root, words):
    source = (root/'content/serie19.txt').read_text(encoding='utf8')
    rows, variants = source.split('@alternativas')
    alternatives = {n:(v,t) for n,v,t in (line.split() for line in variants.strip().splitlines())}
    phrases = json.loads((root/'content/expresiones-es.json').read_text(encoding='utf8'))
    glosses = json.loads((root/'content/significados.json').read_text(encoding='utf8'))
    plurals = json.loads((root/'content/plurales19.json').read_text(encoding='utf8'))
    for p in words:
        if p['palabra'] in glosses:
            p['es'] = glosses[p['palabra']]
        p['ejemploEs'] = p.get('ejemploEs','').replace('Me gustaría','Quisiera')
        if p['palabra']=='Quittung':
            p['ejemploEs']='¿Quiere el recibo?'
        if p['palabra']=='Halbtax':
            p['ejemploEs']='Con el abono de media tarifa pagas la mitad.'
        if p['palabra']=='Abgeklärtheit':
            p.update(ejemplo='Sie reagierte mit *Abgeklärtheit*.', ejemploEs='Reaccionó con serenidad.')
        if p['palabra']=='wissen' and p.get('nota'):
            p['nota']='En Suiza se escribe «ich weiss». También puedes encontrar «ich weiß».'
    seen = {p['palabra'].casefold() for p in words}
    def add(word, es, kind, example, translation, standard=None):
        if word.casefold() in seen:
            raise ValueError(word)
        seen.add(word.casefold())
        key = hashlib.sha256(word.encode()).hexdigest()[:14]
        item = dict(id='s19-'+key, tema='suizo' if standard else topic, tipo=kind,
                    palabra=word, extra=plurals.get(word,''), ipa='', es=es, ejemplo=example,
                    ejemploEs=translation, nivel=level, nota='', origen='serie19')
        if standard:
            item['estandar']=standard
        words.append(item)

    for line in rows.strip().splitlines():
        if line.startswith('@'):
            level = line[1:]
            continue
        action, *objects = line.split('|')
        topic, verb, dialect, spanish = action.split()
        assert len(objects)==5
        for i, obj in enumerate(objects):
            de, ch, meaning = obj.split(' ',2)
            gender, noun = de[0],de[1:]
            article, acc, local = {'r':('der','den','de '),'e':('die','die','d’'),'s':('das','das','s’')}[gender]
            if ':' in ch:
                g,ch = ch.split(':')
                local = {'r':'de ','e':'d’','s':'s’'}[g]
            def phrase(v,t):
                expression = f'{acc} {noun} {v}'.replace('_',' ')
                translation = f'{t} {meaning}'.replace('_',' ').replace(' a el ',' al ').replace(' de el ',' del ')
                return expression,phrases.get(expression,translation)

            standard,es=phrase(verb,spanish)
            swiss = (local+ch+' '+dialect).replace('_',' ')
            starter,regional,prefix=[
                ('Wir müssen','Mir müend','Tenemos que'),('Kannst du','Chasch du','¿Puedes'),
                ('Ich möchte','Ich möcht','Quiero'),('Wir könnten','Mir chönnted','Podríamos'),
                ('Wer kann','Wer cha','¿Quién puede')][i]
            end='?' if prefix.startswith('¿') else '.'
            # El infinitivo de la tarjeta conserva «se», el ejemplo concuerda con su sujeto.
            def sentence(start, text, punctuation):
                pronoun={'Tenemos que':'nos','¿Puedes':'te','Quiero':'me','Podríamos':'nos','Deberíamos':'nos'}.get(start,'se')
                verb_es,sep,rest=text.partition(' ')
                if verb_es.endswith(('arse','erse','irse')):
                    verb_es=verb_es[:-2]+pronoun
                return f'{start} {verb_es}{sep}{rest}{punctuation}'

            translated=sentence(prefix,es,end)
            if noun.casefold() in seen:
                other,tr=phrase(*alternatives[noun])
                add(other,tr,'e',f'Wir sollten *{other}*.',sentence('Deberíamos',tr,'.'))
            else:
                add(noun,meaning.split(' ',1)[1],article,
                    f'{starter} {acc} *{noun}* {verb.replace("_"," ")}{end}',translated)
            add(standard,es,'e',f'{starter} *{standard}*{end}',translated)
            add(swiss,es,'e',f'{regional} *{swiss}*{end}',translated,standard)

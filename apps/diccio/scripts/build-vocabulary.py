"""Build the authored expansion. Existing word IDs and entries are kept intact.

Rows: type|lemma|plural/perfect|Spanish [|German example|Spanish example].
Headers: @CEFR|topic. Noun examples exercise real case/article usage; aP is
a person adjective. Levels are editorial learning bands, not official word lists.
"""
from pathlib import Path
from series19 import expand
from words20 import activate
import json, hashlib, unicodedata

root=Path(__file__).resolve().parent.parent
path=root/'src/data/palabras.json'
data=json.loads(path.read_text(encoding='utf-8'))
positions={p['id']:i for i,p in enumerate(data['palabras'])}
origin='diccio-ampliacion-2026'
archive=root/'content/expresiones-ocultas.json'
# Original seed expressions are stored outside the active catalog.
if archive.exists():
    data['palabras'].extend(json.loads(archive.read_text(encoding='utf8')))
swiss_route=[p for p in data['palabras'] if p.get('origen')=='ruta30']
base=[p for p in data['palabras'] if p.get('origen') not in (origin,'serie19','serie20','temas22','situaciones23','vida26','ruta30')]
seen={unicodedata.normalize('NFC',p['palabra']).casefold().replace('ß','ss') for p in base}
added=[]
def cap(s):return s[:1].upper()+s[1:]
for line in (root/'content/vocabulario-a1-c2.txt').read_text(encoding='utf-8').splitlines():
    if not line.strip() or line.startswith('#'):continue
    if line.startswith('@'):
        level,topic=line[1:].split('|');continue
    row=line.split('|')
    assert len(row) in [4,6],line
    kind,word,extra,es=row[:4]
    word=word.replace('ß','ss');extra=extra.replace('ß','ss')
    key=unicodedata.normalize('NFC',word).casefold()
    if key in seen:continue
    seen.add(key)
    tipo='a' if kind=='aP' else kind
    example=example_es=''
    if len(row)==6:example,example_es=row[4:]
    elif kind in ['der','die','das']:
        acc={'der':'den','die':'die','das':'das'}[kind]
        dat={'der':'dem','die':'der','das':'dem'}[kind]
        patterns={
         'A1':[(f'Das ist {kind} *{word}*.',f'Esto es {es}.'),(f'Wo ist {kind} *{word}*?',f'¿Dónde está {es}?')],
         'A2':[(f'Ich habe eine Frage zu {dat} *{word}*.',f'Tengo una pregunta sobre {es}.'),(f'Können Sie mir {acc} *{word}* zeigen?',f'¿Puede mostrarme {es}?')],
         'B1':[(f'Wir sprechen heute über {acc} *{word}*.',f'Hoy hablamos de {es}.'),(f'Ich möchte mehr über {acc} *{word}* erfahren.',f'Me gustaría saber más sobre {es}.')],
         'B2':[(f'Der Bericht geht auf {acc} *{word}* ein.',f'El informe aborda {es}.'),(f'Wir müssen {acc} *{word}* genauer betrachten.',f'Tenemos que examinar {es} con más detalle.')],
         'C1':[(f'Bei der Entscheidung berücksichtigen wir {acc} *{word}*.',f'Al tomar la decisión tenemos en cuenta {es}.'),(f'Der Text setzt sich mit {dat} *{word}* auseinander.',f'El texto examina {es}.')],
         'C2':[(f'In der Debatte wird {kind} *{word}* differenziert betrachtet.',f'En el debate se analiza en detalle {es}.'),(f'Die Stellungnahme befasst sich eingehend mit {dat} *{word}*.',f'La declaración examina a fondo {es}.')]
        }
        example,example_es=patterns[level][int(hashlib.sha256(key.encode()).hexdigest()[:2],16)%2]
        for article in ['el ','la ','los ','las ']:
            if es.startswith(article):es=es[len(article):];break
    elif kind=='aP':example=f'Er wirkt *{word}*.';example_es=f'Él parece {es}.'
    elif kind=='a':example=f'Das ist *{word}*.';example_es=f'Es algo {es}.'
    else:raise ValueError('A verb/adverb/expression requires an authored example: '+line)
    example=example.replace('ß','ss')
    example_es=example_es.replace(' de el ',' del ').replace(' a el ',' al ')
    example_es=example_es.replace(' de el ',' del ').replace(' a el ',' al ')
    assert example.count('*')==2,line
    added.append({'id':'dc-'+hashlib.sha256((tipo+'|'+key).encode()).hexdigest()[:12],'tema':topic,'tipo':tipo,'palabra':word,'extra':extra,'ipa':'','es':es,'ejemplo':example,'ejemploEs':example_es,'nivel':level,'nota':'','origen':origin})
data['palabras']=base+added
expand(root, data['palabras'])
activate(root, data['palabras'])
from topics22 import extend_topics
extend_topics(root,data['palabras'])

# Keep established IDs for progress, including the single-word form of sich anmelden.
catalog={p['palabra'].casefold():p['id'] for p in data['palabras']}
source=json.loads((root/'content/23/palabras.json').read_text('utf8'))['palabras']
for p in source[-25:]:
    key=p['palabra'].casefold()
    if key in catalog: continue
    if key=='retour': p['tipo']='d'
    data['palabras'].append(dict(p,origen='situaciones23'))
    catalog[key]=p['id']
situations=json.loads((root/'src/data/progreso.json').read_text('utf8'))['situaciones']
aliases={i:catalog[i.removeprefix('sich ').casefold()] for x in situations for i in x['palabras']}
(root/'src/data/situation-ids.json').write_text(json.dumps(aliases,ensure_ascii=False,indent=1)+chr(10),'utf8')
data['_leeme']=data['_leeme'].replace('e expresión','i interjección')
data['palabras'].extend(swiss_route)
from review26 import apply_review
apply_review(root,data['palabras'])
data['palabras'].sort(key=lambda p: positions.get(p['id'],len(positions)))
data['clasificacion']='Niveles editoriales orientativos para practicar vocabulario; no son listas oficiales ni certificación del MCER.'
path.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
topics_path=root/'src/data/temas.json';topics=json.loads(topics_path.read_text(encoding='utf-8'))
for level,name,color in [('A1','Principiante','tur'),('A2','Básico','sky'),('B1','Intermedio','blu'),('B2','Intermedio alto','yel'),('C1','Avanzado','red'),('C2','Dominio','tur')]:
    topic=next((t for t in topics['temas'] if t['id']==level),None)
    if topic is None:topic={'id':level};topics['temas'].append(topic)
    topic.update(titulo=level,descripcion=name,color=color,gratis=True,filtro='nivel '+level)
topics['temas']=[t for t in topics['temas'] if t['id']!='expresiones']
for section in topics['secciones']:
    section['temas']=[t for t in section['temas'] if t!='expresiones']
    if 'A1' in section['temas']:section['temas']=['A1','A2','B1','B2','C1','C2']
for topic in topics['temas']:
    if topic['id'] in ('verbos','adjetivos','sustantivos'):
        topic['filtro']='tema o gramática = '+topic['id']
    if topic['id']=='helvetismos':
        topic['descripcion']='Palabras propias del alemán de Suiza'
    topic['palabras']=sum(1 for p in data['palabras'] if (p['nivel']==topic['id'] if topic['id'] in ['A1','A2','B1','B2','C1','C2'] else bool(p.get('enAlemania')) if topic['id']=='helvetismos' else topic['id'] in (p['tema'],p.get('gramatica'))))
topics_path.write_text(json.dumps(topics,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
print('Total',len(data['palabras']),'sustituciones',sum(p.get('origen')=='serie20' for p in data['palabras']),{n:sum(p['nivel']==n for p in data['palabras']) for n in ['A1','A2','B1','B2','C1','C2']})

rows=['Tema,A1,A2,B1,B2,C1,C2,Total']
for topic in topics['temas']:
    key=topic['id']
    if key in ('A1','A2','B1','B2','C1','C2'):continue
    counts=[sum(1 for p in data['palabras'] if p['nivel']==level and (bool(p.get('enAlemania')) if key=='helvetismos' else key in (p['tema'],p.get('gramatica')))) for level in ('A1','A2','B1','B2','C1','C2')]
    assert all(0<n<=321 for n in counts) and sum(counts)==topic['palabras'],(key,counts)
    rows.append(','.join(['"'+topic['titulo']+'"',*map(str,counts),str(sum(counts))]))
(root/'content/recuento.csv').write_text('\n'.join(rows)+'\n',encoding='utf8')

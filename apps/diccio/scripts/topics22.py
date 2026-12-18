import hashlib
import json
import re
from collections import Counter

from families22 import families

LEVELS = 'A1 A2 B1 B2 C1 C2'.split()
ART = {'r':'der','e':'die','s':'das','v':'v','a':'a','d':'d'}
CASES = {'#':['der','die','das'], '@':['den','die','das'], '~':['dem','der','dem']}

def sentence(template, replacement):
    before, after = template.split('_')
    if not before:
        replacement = replacement[:1].upper()+replacement[1:]
    return (before+replacement+after).replace(' de el ', ' del ').replace(' a el ', ' al ')

def extend_topics(root, words):
    past=json.loads((root/'content/perfekt22.json').read_text(encoding='utf8'))
    for p in words:p.pop('gramatica',None)
    existing = {p['palabra'].casefold():p for p in words}
    for line in (root/'content/temas22.txt').read_text(encoding='utf8').splitlines()+list(families(root)):
        if not line.strip() or line.startswith('//'):
            continue
        key, de, es, entries = line.split('|')
        topic, level = key.split()
        assert level in LEVELS and de.count('_')==es.count('_')==1, line
        for pair in entries.split(';'):
            code, spanish = pair.split(' ',1)
            kind=code[0]
            lemma,_,alternative=code[1:].partition(':')
            lemma,_,extra=lemma.partition('/')
            alternative=alternative.replace('_',' ')
            lemma=lemma.replace('ß','ss')
            assert lemma and ' ' not in lemma and spanish, pair
            known=existing.get(lemma.casefold())
            if alternative.casefold()==lemma.casefold():continue
            if known:
                if topic=='helvetismos' and known['tema']!='suizo' and known['tipo']==ART[kind] and alternative:
                    known.setdefault('enAlemania',alternative)
                continue
            marker=next((m for m in CASES if m+'_' in de),None)
            prefix=CASES[marker]['res'.index(kind)]+' ' if marker else ''
            template=de.replace(marker+'_','_') if marker else de
            if extra.startswith('+'):extra=lemma+extra[1:]
            p=dict(id='t22-'+hashlib.sha256(lemma.casefold().encode()).hexdigest()[:14],
                   tema=topic,tipo=ART[kind],palabra=lemma,nivel=level,extra=extra,ipa='',nota='',origen='temas22',
                   es=re.sub('^(el|la|los|las|un|una|mi) ','',spanish),
                   ejemplo=sentence(template,prefix+'*'+lemma+'*'),
                   ejemploEs=sentence(es,spanish))
            if alternative:p['estandar' if topic=='suizo' else 'enAlemania']=alternative
            if topic in ('helvetismos','suizo'):assert alternative,lemma
            if topic=='suizo' and kind in 'res' and level in ('A1','A2'):
                article={'der':'en','die':'e','das':'es'}[p['tipo']]
                p['ejemplo']=sentence(template,article+' *'+lemma+'*')
            if kind in 'res' and not extra:
                for ending,plural in [('vertrag','verträge'),('plan','pläne'),('schrank','schränke'),('platz','plätze'),('laden','läden'),('ball','bälle'),('beitrag','beiträge'),('bad','bäder')]:
                    if lemma.endswith(ending):p['extra']=lemma[:-len(ending)]+plural
            if kind=='v':
                if topic!='suizo':p['extra']=past[lemma]
                fixes={'duschen':'ducharse','zeigen':'mostrar','geben':'dar','bringen':'traer','sagen':'decir','schicken':'mandar','holen':'ir a buscar','vorlesen':'leer en voz alta','mitbringen':'traer','leihen':'prestar','übernehmen':'quedarse con','zügle':'mudarse','ufstah':'levantarse','iipacke':'hacer las maletas','hälfe':'ayudar','aalüüte':'llamar','schriibe':'escribir','antworte':'responder','zuelose':'escuchar','vertraue':'confiar','nachelaufe':'seguir','schad':'una pena','mitnehmen':'llevarse'}
                fixes.update({'bleiben':'quedarse','sitzen':'estar sentado','aufstehen':'levantarse','treffen':'encontrarse','anmelden':'inscribirse','entschuldigen':'disculparse','verabschieden':'despedirse','entspannen':'relajarse'})
                if lemma in fixes:p['es']=fixes[lemma]
            p['es']=p['es'].replace(' de el ',' del ').replace(' a el ',' al ')
            existing[lemma.casefold()]=p
            words.append(p)
    corrections={
        'Schreibzeug':('material de escritura','Wo ist mein *Schreibzeug*?','¿Dónde está mi material de escritura?'),
        'Nähzeug':('costurero','Im *Nähzeug* fehlt eine Nadel.','Falta una aguja en el costurero.'),
        'Hintertür':('puerta trasera','Die *Hintertür* ist offen.','La puerta trasera está abierta.'),
        'Messzeug':('instrumentos de medición','Das *Messzeug* liegt im Schrank.','Los instrumentos de medición están en el armario.'),
        'Nachtlicht':('luz nocturna','Das Kind schläft mit *Nachtlicht*.','El niño duerme con una luz nocturna.'),
        'Eisplatz':('pista de hielo','Der *Eisplatz* ist im Winter geöffnet.','La pista de hielo abre en invierno.'),
        'Abstimmungsbüchlein':('folleto electoral','Ich lese das *Abstimmungsbüchlein* vor der Abstimmung.','Leo el folleto electoral antes de votar.'),
        'Kurzfilmfestival':('festival de cortometrajes','Unser Film läuft am *Kurzfilmfestival*.','Nuestra película se proyecta en el festival de cortometrajes.'),
        'Schauer':('chaparrón','Ein kurzer *Schauer* überrascht uns.','Nos sorprende un breve chaparrón.'),
        'Bürgerrecht':('ciudadanía','Sie beantragt das Schweizer *Bürgerrecht*.','Solicita la ciudadanía suiza.'),
        'Gegenverkehr':('tráfico en sentido contrario','Achte beim Abbiegen auf den *Gegenverkehr*.','Al girar, fíjate en los vehículos que vienen de frente.'),
        'Rückenwind':('viento a favor','Mit *Rückenwind* fahren wir schneller.','Con viento a favor vamos más rápido.'),
        'Frühlingszwiebel':('cebolleta','Ich schneide die *Frühlingszwiebel* in Ringe.','Corto la cebolleta en aros.'),
        'Schadenfreude':('alegría por el mal ajeno','Er konnte seine *Schadenfreude* kaum verbergen.','Apenas pudo disimular su alegría por el mal ajeno.'),
        'Regenbogen':('arcoíris','Nach dem Regen sehen wir einen *Regenbogen*.','Después de la lluvia vemos un arcoíris.'),
        'schad':('una pena','Ich finds *schad*, dass du nöd chunsch.','Me parece una pena que no vengas.'),
        'Sonnenuntergang':('puesta de sol','Vom See aus sehen wir den *Sonnenuntergang*.','Desde el lago vemos la puesta de sol.'),
        'Weggli':('panecillo de leche','Zum Frühstück esse ich ein *Weggli*.','Para desayunar tomo un panecillo de leche.'),
        'Rande':('remolacha','Ich schneide die *Rande* in Scheiben.','Corto la remolacha en rodajas.'),
        'nebenan':('al lado','Meine Schwester wohnt *nebenan*.','Mi hermana vive al lado.'),
        'Einbauschrank':('armario empotrado','Der *Einbauschrank* bleibt in der Wohnung.','El armario empotrado se queda en el piso.'),
        'Schuhschrank':('zapatero','Der *Schuhschrank* steht im Flur.','El zapatero está en el pasillo.'),
        'Schulgeldbeitrag':('ayuda escolar','Wir bekommen einen *Schulgeldbeitrag*.','Recibimos una ayuda escolar.'),
        'Bahnverkehr':('circulación ferroviaria','Der Sturm unterbricht den *Bahnverkehr*.','La tormenta interrumpe la circulación ferroviaria.'),
    }
    for p in words:
        if p.get('origen')=='temas22' and p['palabra'] in corrections:
            p['es'],p['ejemplo'],p['ejemploEs']=corrections[p['palabra']]
    counts=Counter((p['tema'],p['nivel']) for p in words)
    assert max(counts.values())<=321

    assign_grammar(words)

def assign_grammar(words):
    # Grammar is an additional filter. Keep each lemma's original topic and ID.
    grammar={'v':'verbos','a':'adjetivos','der':'sustantivos','die':'sustantivos','das':'sustantivos'}
    for level in LEVELS:
        for group in ('verbos','adjetivos','sustantivos'):
            eligible=[p for p in words if p['nivel']==level and p['tema']!='suizo' and grammar.get(p['tipo'])==group]
            eligible.sort(key=lambda p:(p['tema']!=group,not bool(p.get('extra')),hashlib.sha256(p['id'].encode()).digest()))
            for p in eligible[:321]:
                if p['tema']!=group:p['gramatica']=group

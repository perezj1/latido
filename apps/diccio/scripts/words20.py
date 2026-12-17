"""Keep expressions in the source archive; ship one-word cards only."""
from collections import Counter
import hashlib
import json
import re

ART={'r':('der','den','dem','de ','em '),'e':('die','die','der','d’','de '),'s':('das','das','dem','s’','em ')}


def fill(text, value):
    match=re.search('[#@%~]',text)
    i=match.start()
    if i==0 or text[:i].endswith('! '):
        value=value[:1].upper()+value[1:]
    return (text[:i]+value+text[i+1:]).replace(' de el ',' del ').replace(' a el ',' al ')


def activate(root, words):
    content=root/'content'
    archive=[p for p in words if len(p['palabra'].split())>1]
    (content/'expresiones-ocultas.json').write_text(json.dumps(archive,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    words[:]=[p for p in words if not re.search(r'\s',p['palabra'])]
    for p in words:
        if p['tipo']=='e':
            p['tipo']='i'
    seen={p['palabra'].casefold() for p in words}
    need=Counter((p['nivel'],p['tema']=='suizo') for p in archive)
    def add(name,gender,meaning,de,es,standard=None):
        key=level,bool(standard)
        if name.casefold() in seen or need[key]<=0:
            return
        seen.add(name.casefold())
        need[key]-=1
        item=dict(id='w20-'+hashlib.sha256(name.encode()).hexdigest()[:14],
                  tema='suizo' if standard else topic,tipo=ART[gender][0],
                  palabra=name,es=meaning,extra='',ipa='',nota='',ejemplo=de,
                  ejemploEs=es,nivel=level,origen='serie20')
        if standard:
            item['estandar']=standard
        words.append(item)

    for line in (content/'palabras20.txt').read_text(encoding='utf8').splitlines():
        if line.startswith('@'):
            level=line[1:]
            continue
        topic,de,ch,es,objects=line.split('|')
        for obj in objects.split(';'):
            token,translation=obj.split(' ',1)
            name,*regional=token[1:].split('/')
            gender=token[0]
            article,acc,dat,*_=ART[gender]
            meaning=re.sub('^(la|el|los|las) ','',translation)
            prefix=article+' ' if '#' in de else acc+' ' if '@' in de else dat+' ' if '%' in de else ''
            example=fill(es,translation)
            if 'me queda pequeño' in example and translation.startswith('la '):
                example=example.replace('pequeño','pequeña')
            add(name,gender,meaning,fill(de,prefix+'*'+name+'*'),example)
            if regional:
                local=regional[0]
                if ':' in local:
                    gender,local=local.split(':')
                prefix='' if '~' in ch else ART[gender][4 if '%' in ch else 3]
                add(local,gender,meaning,fill(ch,prefix+'*'+local+'*'),example,name)

    # Reuse the dialect noun in its original context, with its own ID.
    for p in archive:
        if not p.get('estandar') or p.get('origen')!='serie19':
            continue
        level=p['nivel']
        local=p['palabra'].replace('’',' ').split()[1]
        name=p['estandar'].split()[1]
        source=next(x for x in words if x['palabra']==name)
        gender={'de ':'r','s’':'s','d’':'e'}[p['palabra'].split(local)[0]]
        example=p['ejemplo'].replace('*','').replace(local,'*'+local+'*',1)
        add(local,gender,source['es'],example,p['ejemploEs'],name)
    assert not +need,need

    contextualize(content,words)
    scenes(content,words)


def contextualize(content,words):
    cards={p['palabra']:p for p in words if p.get('origen')=='diccio-ampliacion-2026'}
    spanish={}
    for line in (content/'vocabulario-a1-c2.txt').read_text(encoding='utf8').splitlines():
        fields=line.split('|')
        if len(fields)>=4:
            spanish[fields[1].replace('ß','ss')]=fields[3]
    names=list(cards)
    for line in (content/'ejemplos20.txt').read_text(encoding='utf8').splitlines():
        targets,de,es=line.split('|')
        if targets=='Montag-Sonntag':
            start,end=targets.split('-')
            targets=names[names.index(start):names.index(end)+1]
        else:
            targets=targets.split()
        for name in targets:
            p=cards.get(name)
            if not p:
                raise ValueError(name)
            gender=p['tipo'][-1]
            example=de.replace('^','e' if gender=='e' else '')
            if '~' in de:
                example=example.replace('~','*'+name+'*')
            elif not re.search('[#@%]',de):
                example=example.replace(name,'*'+name+'*',1)
            else:
                index=0 if '#' in de else 1 if '@' in de else 2
                example=fill(example,ART[gender][index]+' *'+name+'*')
            example=example.replace('zu dem ','zum ').replace('zu der ','zur ').replace('bei dem ','beim ').replace('an dem ','am ')
            translation=es.replace('~',p['es'])
            if re.search('[#@%]',translation):
                translation=fill(translation,spanish[name])
            p.update(ejemplo=example,ejemploEs=translation)


def scenes(content,words):
    cards={p['palabra']:p for p in words}
    starts={k:(a,b,c) for k,a,b,c in (line.split('|') for line in
            (content/'escenas20.txt').read_text(encoding='utf8').splitlines())}
    # Separable verb particles come at the end of a main clause.
    ends={'spülen':('',' ab'),'anziehen':(' an',' aa'),'anrufen':(' an',' aa'),
          'vorbereiten':(' vor',' vor'),'umtauschen':(' um',' um'),
          'einpacken':(' ein',' ii'),'ausdrucken':(' aus',' uus'),
          'abholen':(' ab',' ab'),'vereinbaren':('',' ab'),
          'absagen':(' ab',' ab'),'einreichen':(' ein',' ii')}
    for line in (content/'serie19.txt').read_text(encoding='utf8').split('@alternativas')[0].splitlines():
        if not line or line.startswith('@'):
            continue
        action,*objects=line.split('|')
        verb=action.split()[1]
        if verb not in starts:
            continue
        de,ch,es=starts[verb]
        end=ends.get(verb,('',''))
        for obj in objects:
            token,dialect,translation=obj.split(' ',2)
            word=token[1:]
            if ':' in dialect:
                dialect=dialect.split(':')[1]
            for i,name in enumerate([word,dialect]):
                p=cards.get(name)
                if not p or (i==0 and p.get('origen')!='serie19') or (i==1 and p.get('estandar')!=word):
                    continue
                art=ART[p['tipo'][-1]]
                p['ejemplo']=(ch+' '+art[3] if i else de+' '+art[1]+' ')+'*'+name+'*'+end[i]+'.'
                p['ejemploEs']=(es+' '+translation+'.').replace(' a el ',' al ').replace(' de el ',' del ')
    special={
        'Gipfeli':('Zum Zmorge näm ich es *Gipfeli*.','Para desayunar tomo un cruasán.'),
        'Chuchichäschtli':('D Tasse isch im *Chuchichäschtli*.','La taza está en el armario de la cocina.'),
        'Eis':('Im Sommer esse ich gern *Eis*.','En verano me encanta comer helado.'),
        'Glace':('Im Summer issi gern *Glace*.','En verano me encanta comer helado.'),
        'Sekunde':('Warte noch eine *Sekunde*!','¡Espera un segundo más!'),
        'Punkt':('Am Ende des Satzes fehlt ein *Punkt*.','Falta un punto al final de la frase.'),
        'Küchenfenster':('Nach dem Kochen öffne ich das *Küchenfenster*.','Después de cocinar abro la ventana de la cocina.'),
        'Spital':('Der Krankenwagen fährt zum *Spital*.','La ambulancia va al hospital.'),
        'Wissenstransfer':('Gemeinsame Kurse fördern den *Wissenstransfer*.','Los cursos en grupo ayudan a compartir conocimientos.'),
        'Betreuung':('Wir brauchen eine *Betreuung* für unser Kind.','Buscamos a alguien que cuide a nuestro hijo.'),
        'Abwanderung':('Neue Arbeitsplätze bremsen die *Abwanderung* aus dem Dorf.','Con nuevos empleos, menos gente se va del pueblo.'),
        'Wertverlust':('Nach dem Unfall berechnet die Versicherung den *Wertverlust*.','Tras el accidente, el seguro calcula cuánto valor ha perdido el coche.'),
        'Strafverfolgung':('Die Staatsanwaltschaft übernimmt die *Strafverfolgung*.','La fiscalía se encarga del proceso penal.'),
        'Zumutbarkeit':('Das Gericht prüft die *Zumutbarkeit* des langen Arbeitswegs.','El tribunal decide si es razonable exigir un viaje tan largo al trabajo.'),

        'Ertragsausfall':('Nach dem Hagel muss der Hof den *Ertragsausfall* ausgleichen.',
                          'Tras la granizada, la granja tiene que compensar la pérdida de ingresos.'),
        'Abgeklärtheit':('Trotz der Kritik antwortete sie mit *Abgeklärtheit*.',
                         'A pesar de las críticas, respondió con serenidad.'),
        'Föhn':('Wenn der *Föhn* weht, wird es im Tal wärmer.',
                'Cuando sopla el viento cálido de los Alpes, sube la temperatura en el valle.'),
    }
    for name,(de,es) in special.items():
        if name in cards:
            cards[name].update(ejemplo=de,ejemploEs=es)

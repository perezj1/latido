// Links and credits from public/fuentes-vocabulario.txt.
export function vocabularySources(){
 const link=(url,title,detail)=>`<a class="aj" href="${url}" target="_blank" rel="noopener noreferrer"><div><b>${title}</b><small>${detail}</small></div><span aria-hidden="true">↗</span></a>`;
 return `<div class="cuerpo sources">
 <p class="mut">Los niveles de Diccio son orientativos. La evaluación no equivale a una certificación del Goethe-Institut. Las situaciones y los ejemplos son propios.</p>
 <h2 class="etq">Alemán de A1 a C2</h2>
 <div class="grupo">
  ${link('https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf','Goethe-Institut · A1','Lista de vocabulario · PDF')}
  ${link('https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf','Goethe-Institut · A2','Lista de vocabulario · PDF')}
  ${link('https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_B1_Wortliste.pdf','Goethe-Institut · B1','Lista de vocabulario · PDF')}
  ${link('https://www.goethe.de/de/spr/prf/ueb/pb2.html','Goethe-Institut · B2','Material de práctica')}
  ${link('https://www.goethe.de/de/spr/prf/ueb/pc1.html','Goethe-Institut · C1','Material de práctica')}
  ${link('https://www.goethe.de/de/spr/prf/ueb/pc2.html','Goethe-Institut · C2','Material de práctica')}
  ${link('https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4','Consejo de Europa','Marco común europeo de referencia · PDF')}
 </div>
 <h2 class="etq">La vida en Suiza</h2>
 <div class="grupo">
  ${link('https://vochabular.ch/unsere-angebote/buecher/','voCHabular','Gramática y vocabulario de Suiza')}
  ${link('https://fide-info.ch/de/unterrichtshilfen/szenarien','fide','Situaciones cotidianas en Suiza')}
  ${link('https://www.sem.admin.ch/de/faq-integration','Secretaría de Estado de Migración','Integración en Suiza')}
 </div>
 <h2 class="etq">Pronunciación y plurales</h2>
 <div class="grupo">
  ${link('https://kaikki.org/dewiktionary/rawdata.html','Kaikki.org · Wiktextract','Transcripciones de Wiktionary en alemán · Tatu Ylönen')}
  ${link('https://kaikki.org/dictionary/German/','Kaikki.org · Alemán','Transcripciones de Wiktionary en inglés')}
  ${link('https://de.wiktionary.org/','Wiktionary','Diccionario en alemán')}
  ${link('https://github.com/devio-at/german-ipa-dict','devio-at','Transcripciones del alemán')}
  ${link('https://github.com/open-dict-data/ipa-dict/blob/master/data/de.txt','Open Dictionary Data','Pronunciación en alemán')}
  ${link('https://github.com/gambolputty/german-nouns/blob/main/german_nouns/nouns.csv','german-nouns','Sustantivos y plurales')}
 </div>
 <p class="mut">© Colaboradores de Wiktionary, devio-at, Open Dictionary Data y colaboradores de german-nouns.</p>
 <h2 class="etq">Licencia y datos</h2>
 <div class="grupo">
  ${link('https://creativecommons.org/licenses/by-sa/4.0/','Creative Commons BY-SA 4.0','Atribución y CompartirIgual')}
  <a class="aj" href="/lexikon26.json" download><div><b>Descargar los datos adaptados</b><small>lexikon26.json</small></div><span aria-hidden="true">↓</span></a>
 </div>
 <p class="mut">El archivo lexikon26.json se distribuye con licencia CC BY-SA 4.0. Se eligió una pronunciación por palabra, se adaptó la escritura al uso suizo y se formaron los plurales de los compuestos a partir del último sustantivo.</p>
 <p class="peque">Revisión del 24 de diciembre de 2026</p></div>`;
}

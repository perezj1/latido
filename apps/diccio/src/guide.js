// Lectura orientativa en grafía española. Los sonidos ö y ü no tienen equivalencia exacta.
const common={
 see:'sé',fein:'fáin',tram:'tram',abgeklärtheit:'ap-gue-klért-jait',aufenthaltsbewilligung:'áuf-ent-jalts-be-ví-li-gung',
 grüezi:'grúetsi',hoi:'hói',merci:'mersí',widerluege:'víder-luegue',heute:'hóite',danke:'dánke',gehen:'gué-en',
 ich:'ij',nicht:'nijt',deutsch:'dóich',regenbogen:'réguen-boguen',termin:'ter-mín',chuchichäschtli:'juji-jéshtli',
 haus:'jáus',wasser:'váser',hallo:'jálo',schule:'shúle',brot:'brot',buch:'buj',zug:'tsuk',arzt:'artst',thema:'té-ma',
 schweiz:'shváits',zürich:'tsúrij',guete:'gúete',zäme:'tséme',gipfeli:'guípfeli',poschte:'póshte',vielmal:'fílmal',ciao:'chao',znüni:'tsnúni',zmittag:'tsmítag',arbeit:'ár-bait',hotel:'jo-tél',computer:'kompiúter',restaurant:'restorán',chef:'shef',vater:'fáter',
 bitte:'bíte',schön:'shén',für:'fiur',viel:'fil',vier:'fir',uhr:'ur',frau:'fráu',kinder:'kínder',wohnung:'vónung'
};
function read(word){
 return (Object.hasOwn(common,word)&&common[word])||word.replace(/tsch/g,'1').replace(/sch/g,'2').replace(/ch/g,'3')
  .replace(/^(s)(?=[pt])/,'2').replace(/tion/g,'tsion').replace(/ph/g,'f').replace(/th/g,'t')
  .replace(/([aeiouäöü])h/g,'$1').replace(/h/g,'3').replace(/j/g,'y')
  .replace(/ei|ai/g,'ai').replace(/eu|äu/g,'oi').replace(/ie/g,'i')
  .replace(/ä|ö/g,'e').replace(/ü/g,'iu').replace(/z/g,'ts').replace(/ß/g,'ss').replace(/v/g,'f').replace(/w/g,'v')
  .replace(/qu/g,'kv').replace(/ck/g,'k').replace(/(.)\1/g,'$1')
  .replace(/b$/,'p').replace(/d$/,'t').replace(/(^|[^n])g$/,'$1k')
  .replace(/g(?=[ei])/g,'gu').replace(/1/g,'ch').replace(/2/g,'sh').replace(/3/g,'j');
}
export const guide=text=>text.toLowerCase().replace(/[a-zäöüß]+/g,read);

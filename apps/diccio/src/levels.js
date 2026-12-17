export const LEVELS=['A1','A2','B1','B2','C1','C2'];
export const LEVEL_NAMES={A0:'Empiezo de cero',A1:'Principiante',A2:'Básico',B1:'Intermedio',B2:'Intermedio alto',C1:'Avanzado',C2:'Dominio'};
export const LEVEL_DESCRIPTIONS={A0:'Empiezas de cero. Empieza con las palabras de A1.',A1:'Palabras frecuentes para presentarte y resolver necesidades sencillas.',A2:'Vocabulario para compras, vivienda, trámites y conversaciones habituales.',B1:'Recursos para desenvolverte y explicar experiencias y opiniones.',B2:'Vocabulario más preciso para el trabajo, la actualidad y la argumentación.',C1:'Matices, registros formales y vocabulario abstracto y profesional.',C2:'Precisión léxica, expresiones idiomáticas y diferencias sutiles de significado.'};
export const learningLevel=level=>LEVELS.includes(level)?level:'A1';
export const atLevel=(word,level)=>!word.niv||word.niv===learningLevel(level);
export function levelPool(words,level){return words.filter(word=>atLevel(word,level))}
export function assessVocabulary(answers){let result='A0';for(const [i,level]of LEVELS.entries()){const block=answers.slice(i*4,i*4+4);if(block.length!==4||block.filter(Boolean).length<3)break;result=level}return result}

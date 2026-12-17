"""Integra la copia propia de navegación B. Conserva las demás pantallas.

runtime.js es el motor mantenido; integration.js.txt conserva el adaptador de
cuentas/progreso. El importador es idempotente y no reimporta Palabras/Bolsillo/Yo
ni las simulaciones de cuentas del HTML de referencia.
"""
from pathlib import Path
import re

root = Path(__file__).resolve().parent.parent
marker = '// Adapter between the reference interaction engine, browser routes and real accounts.'
script = (root/'src/runtime.js').read_text(encoding='utf-8').split(marker)[0].rstrip()

# The scoped design copy is maintained in the app. Later edits of the working
# prototype cannot rename sections or overwrite unrelated production behavior.
games = (root/'src/navigation-view.js.txt').read_text(encoding='utf-8')
script = re.sub(r'// ===== (?:Practicar|Navegación versión B) =====.*?(?=// ===== Bolsillo:)',lambda _:games,script,flags=re.S)
script = script.replace("let tab='descubre',subJ='ruta',subB=", "let tab='descubre',subB=")
script = re.sub(r'^const VISTAS=.*$', 'const VISTAS={descubre:vPalabras,juegos:vJuegosB,ruta:vRutaB,bolsillo:vBolsillo,yo:vYo};',script,flags=re.M)
script = re.sub(r'^const ALIAS=.*$', "const ALIAS={palabras:'descubre',temas:'descubre',camino:'ruta',juega:'juegos',practicar:'juegos',mochila:'bolsillo',perfil:'yo'};",script,flags=re.M)
script = re.sub(r'^const MONTAR=.*$', "const MONTAR={descubre:montarPalabras,ruta:()=>{$('.nodo.ahora')?.scrollIntoView({block:'center'})}};",script,flags=re.M)
script = re.sub(r'^function irTab\(t\).*$', "function irTab(t){clearTimeout(tVista);iVista=-1;t=ALIAS[t]||t;if(!VISTAS[t])t='descubre';tab=t;temasCambio=false;capa.innerHTML='';cerrarHoja();pararQuiz();pintar()}",script,flags=re.M)
script = script.replace('function vCamino(){', 'function vCamino(cab){').replace("'+cabJuega();", "'+cab;")
script = re.sub(r'^ subJ:v=>[^\n]+\n', '',script,flags=re.M)
script = script.replace("tab:v=>navigate('/'+v)", 'tab:v=>navigate(sectionPath(v))')
script = script.replace("navigate('/palabras')", "navigate('/descubre')")
script = script.replace('Tu bolsillo','Tu mochila').replace('tu bolsillo','tu mochila')
script = script.replace('<span>${esc(etiquetaTemas())}</span>', '<span>Temas</span>')
script = script.replace('¿De qué quieres palabras?', '¿Qué temas te interesan?')
script = script.replace("""${est==='ahora'?`<span class="toca">${ci===0&&i===0?'Empezar':'Te toca'}</span>`:''}""", '')
script = script.replace("ic('bolsillo')", "ic('mochila')")
if not re.search(r'^ mochila:',script,re.M):
    icon = " mochila:'<path d=\"M9.5 5.2V4.4a2.5 2.5 0 0 1 5 0v.8\"/><path d=\"M5 11.2a6.2 6.2 0 0 1 6.2-6.2h1.6a6.2 6.2 0 0 1 6.2 6.2V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z\"/><path d=\"M8.5 21v-4.3a1.7 1.7 0 0 1 1.7-1.7h3.6a1.7 1.7 0 0 1 1.7 1.7V21\"/><path d=\"M9 10.8h6\"/>',"
    script = script.replace(' bolsillo:',icon+'\n bolsillo:',1)
script = script.replace("if(VISTAS[t]||ALIAS[t])irTab(t);else rutaAcceso(t)", 'if(VISTAS[t]||ALIAS[t])navigate(sectionPath(t));else rutaAcceso(t)')
if "from './navigation.js'" not in script:
    script = "import { canonicalPath, sectionPath, sectionForPath } from './navigation.js';\n"+script
(root/'src/runtime.js').write_text(script+'\n\n'+(root/'src/integration.js.txt').read_text(encoding='utf-8'),encoding='utf-8')

shell = (root/'src/shell.html').read_text(encoding='utf-8')
shell = shell.replace('<div id="app">','<div id="app" class="vb">')
buttons = [('descubre','chispa','Descubre'),('juegos','mando','Juega'),('ruta','ruta','Ruta'),('bolsillo','mochila','Mochila'),('yo','persona','Yo')]
items = []
for key,ico,label in buttons:
    css = ' class="centro"' if key=='ruta' else ''
    items.append(f'    <button{css} data-a="tab" data-v="{key}"><span class="ico" data-i="{ico}"></span><span class="lb">{label}</span></button>')
nav = '<nav id="barra" aria-label="Secciones" hidden>\n'+'\n'.join(items)+'\n  </nav>'
shell = re.sub(r'<nav id="barra".*?</nav>',nav,shell,flags=re.S)
(root/'src/shell.html').write_text(shell,encoding='utf-8')
print('Navegación B importada; contenido y motor de Palabras, Bolsillo, Yo y partidas conservados.')

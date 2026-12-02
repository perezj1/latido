import {compartir as shareStory,descargar} from './story'
export {descargar}
export const compartir=(data,name,blob)=>shareStory({...data,enlace:data.enlace+(data.plantilla==='record'?'/suizamente/minuto':data.plantilla==='misterio'?'/suizamente/misterio':'/suizamente/mapa')},name,blob)
const load=src=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=src})
const font=(c,size,weight=700)=>{c.font=weight+' '+size+'px Poppins, sans-serif'}
function box(c,x,y,w,h,color,r=20){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function photo(c,image,x,y,w,h){if(!image)return;const scale=Math.min(w/image.width,h/image.height),width=image.width*scale,height=image.height*scale;c.drawImage(image,x+(w-width)/2,y+(h-height)/2,width,height)}
function lines(c,text,x,y,width,size=20,color='#0F1A2B',max=4){font(c,size);c.fillStyle=color;let line='',n=0;for(const word of String(text).split(' ')){const next=line?line+' '+word:word;if(c.measureText(next).width>width&&line){c.fillText(line,x,y+n*size*1.25);line=word;n++;if(n>=max)return}else line=next}if(n<max)c.fillText(line,x,y+n*size*1.25)}
export async function dibujar(canvas,data){
 await document.fonts.ready;canvas.width=390;canvas.height=693;const c=canvas.getContext('2d');c.fillStyle='#4A76EF';c.fillRect(0,0,390,693);c.textBaseline='middle';c.textAlign='left'
 const logo=await load('/suizamente-assets/logo-suizamente.svg');if(logo)c.drawImage(logo,24,22,34,34);font(c,23,800);c.fillStyle='#FFF';c.fillText('Suizamente',68,42)
 const title=data.plantilla==='canton'?data.nombre+', antes y':data.plantilla==='record'?'en El minuto suizo':'Misterio del día,'
 lines(c,title,26,97,335,26,'#FFF',2)
 const highlighted=data.plantilla==='canton'?'después':data.plantilla==='record'?data.puntos+' puntos':data.resuelto?'resuelto':'por descubrir'
 font(c,25,800);box(c,24,151,Math.min(342,c.measureText(highlighted).width+20),35,'#24E2C9',10);c.fillStyle='#0F1A2B';c.fillText(highlighted,34,169)
 const before=data.plantilla==='canton'?await load(data.antes):null,after=data.plantilla==='canton'?await load(data.despues):null
 c.save();c.translate(195,366);c.rotate(-3*Math.PI/180);box(c,-167,-171,334,342,'#FFF',26)
 if(data.plantilla==='canton'){
  photo(c,before,-155,-150,150,205);photo(c,after,5,-150,150,205)
  font(c,11,800);c.fillStyle='#5A6577';c.fillText('ANTES · Nivel 1',-146,70);c.fillStyle='#03AA98';c.fillText('AHORA · Nivel '+data.nivel,9,70)
  c.textAlign='center';for(const [x,n,label]of [[-108,data.nivel+'/'+data.maximo,'niveles'],[0,data.decoraciones,'decoraciones'],[108,data.racha,'días de racha']]){font(c,20,800);c.fillStyle='#0F1A2B';c.fillText(String(n),x,115);font(c,10);c.fillStyle='#5A6577';c.fillText(label,x,142)}
 }else if(data.plantilla==='record'){
  const icon=await load('/suizamente-assets/iconos/crono.svg');if(icon)c.drawImage(icon,-35,-143,70,70)
  c.textAlign='center';font(c,66,800);c.fillStyle='#0F1A2B';c.fillText(String(data.puntos),0,-20);font(c,15);c.fillText('puntos en '+data.segundos+' segundos',0,28)
  if(data.nuevo){box(c,-84,57,168,30,'#D3F8F3',15);c.fillStyle='#037F73';font(c,13,800);c.fillText('¡Nuevo récord!',0,72)}
  font(c,17,800);c.fillStyle='#4A76EF';c.fillText(data.aciertos+' aciertos',0,117);c.fillText(data.racha+' seguidas',0,145)
 }else{
  c.textAlign='center';font(c,11,800);c.fillStyle='#5A6577';c.fillText('EL DE HOY',0,-135);lines(c,data.pregunta||'¿Lo descubres tú?',0,-104,290,17,'#0F1A2B',2)
  box(c,-128,-65,256,139,'#F4F7FB',22);font(c,80,800);c.fillStyle='#4A76EF';c.fillText('?',0,-10);font(c,12);c.fillStyle='#5A6577';c.fillText('La solución, en el juego',0,51)
  for(let i=0;i<data.totalPistas;i++){box(c,-108+i*76,86,66,25,i<data.pistas?'#D3F8F3':'#F4F7FB',12);font(c,10);c.fillStyle=i<data.pistas?'#037F73':'#5A6577';c.fillText('Pista '+(i+1),-75+i*76,99)}
  font(c,12,800);c.fillStyle='#03AA98';c.fillText('Con '+data.pistas+' pistas de '+data.totalPistas,0,129);c.fillStyle='#0F1A2B';c.fillText(data.racha+' días',0,154)
 }
 c.restore();c.textAlign='center';font(c,13);c.fillStyle='#FFF'
 if(data.plantilla==='canton')c.fillText(data.decoraciones+' decoraciones · '+data.racha+' días de racha',195,555)
 font(c,21,800);c.fillText(data.plantilla==='canton'?'¿Cómo quedaría el tuyo?':data.plantilla==='record'?'¿Me superas?':'¿Lo descubres tú?',195,594)
 box(c,24,622,342,44,'#FFF',22);font(c,data.plantilla==='record'?10.5:12,800);c.fillStyle='#0F1A2B';c.fillText((data.plantilla==='record'?'Acepta el reto en ':'Juega en ')+data.enlace,195,644)
 if(data.apodo){font(c,10);c.fillStyle='#FFF';c.fillText(data.apodo,195,681)}
 return canvas
}

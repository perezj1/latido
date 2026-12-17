export function resized(width,height){
 const scale=Math.min(1,1600/Math.max(width,height));
 return [width,height].map(x=>Math.max(1,Math.round(x*scale)));
}
export function isLight(pixels){
 let sum=0;
 for(let i=0;i<pixels.length;i+=4)sum+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
 return sum/(255*pixels.length/4)>.6;
}
export async function preparePhoto(file){
 const src=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=src;await img.decode();
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  [canvas.width,canvas.height]=resized(img.naturalWidth,img.naturalHeight);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
  if(!blob)throw Error('JPEG');
  const sample=document.createElement('canvas'),small=sample.getContext('2d');
  sample.width=sample.height=24;small.drawImage(canvas,0,0,24,24);
  return {blob,light:isLight(small.getImageData(0,0,24,24).data)};
 }finally{URL.revokeObjectURL(src)}
}
// One private Blob per local account, never attached to the progress object.
export function photoStore(user,value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('diccio-photos',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('photos');
  open.onerror=open.onblocked=()=>reject(Error('IndexedDB'));
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('photos',value===undefined?'readonly':'readwrite');
   const store=tx.objectStore('photos');
   const req=value===undefined?store.get(user):value===null?store.delete(user):store.put(value,user);
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(tx.error);
   db.close();
  };
 });
}

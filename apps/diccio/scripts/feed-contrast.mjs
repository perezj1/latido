// Sample the rendered landscape and glass below each text run, with only glyphs hidden.
// This includes alpha colors and the actual SVG, rather than assuming a flat backdrop.
export async function feedContrast(page){
 const runs=await page.evaluate(()=>{
  const feed=document.querySelector('#feed').getBoundingClientRect(),center=feed.y+feed.height/2;
  const article=[...document.querySelectorAll('#feed article')].find(n=>{const r=n.getBoundingClientRect();return r.top<center&&r.bottom>center});
  const roots=[article,document.querySelector('.feedtop'),document.querySelector('.pista')].filter(Boolean),runs=[];
  for(const root of roots){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
   while((node=walker.nextNode())){if(!node.textContent.trim()||node.parentElement.closest('svg'))continue;
    const s=getComputedStyle(node.parentElement),range=document.createRange();range.selectNodeContents(node);
    for(const r of range.getClientRects())if(r.width&&r.height&&r.top>0&&r.bottom<innerHeight){runs.push({text:node.textContent.trim(),color:s.color,large:parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&parseInt(s.fontWeight)>=700),x:r.x,y:r.y,width:r.width,height:r.height})}
   }
  }return runs;
 });
 const style=await page.addStyleTag({content:'#feed article,#feed article *,.feedtop,.feedtop *,.pista,.pista *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}'});
 let png;try{png=await page.screenshot({style:'#aviso{visibility:hidden!important}'})}finally{await style.evaluate(n=>n.remove())}
 return page.evaluate(async({runs,encoded})=>{
  const img=new Image();img.src='data:image/png;base64,'+encoded;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,img.width,img.height).data;
  const luminance=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  return runs.map(run=>{const fg=run.color.match(/[\d.]+/g).map(Number),alpha=fg[3]??1;let min=100;
   for(let y=Math.ceil(run.y+2);y<run.y+run.height-2;y+=3)for(let x=Math.ceil(run.x+2);x<run.x+run.width-2;x+=3){const index=(y*img.width+x)*4,bg=[pixels[index],pixels[index+1],pixels[index+2]],a=luminance(fg.slice(0,3).map((v,i)=>v*alpha+bg[i]*(1-alpha))),b=luminance(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);min=Math.min(min,ratio)}
   return{text:run.text,contrast:Number(min.toFixed(2)),required:run.large?3:4.5};
  });
 },{runs,encoded:png.toString('base64')});
}

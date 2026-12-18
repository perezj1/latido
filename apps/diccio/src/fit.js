// Measure layout widths, independent of card rotations and entrance animations.
export function observeTitles(root){
 const selector='.word-line,span.lema';
 const widths=new WeakMap();
 function fit(lines){
  for(const line of lines)line.style.removeProperty('font-size');
  const sizes=lines.map(line=>{
   const available=line.clientWidth,needed=line.scrollWidth;
   if(!available||needed<=available)return;
   const size=parseFloat(getComputedStyle(line).fontSize);
   return Math.floor(size*(available-2)/needed*10)/10;
  });
  lines.forEach((line,i)=>{if(sizes[i])line.style.fontSize=sizes[i]+'px'});
 }
 const resize=new ResizeObserver(entries=>{
  const changed=[];
  for(const {target,contentRect} of entries){
   if(widths.get(target)===contentRect.width)continue;
   widths.set(target,contentRect.width);
   changed.push(target);
  }
  if(changed.length)requestAnimationFrame(()=>fit(changed.filter(line=>line.isConnected)));
 });
 const added=new Set();
 function track(node,add){
  if(node.nodeType!==1)return;
  const visit=line=>{
   if(add){resize.observe(line);added.add(line)}
   else{added.delete(line);resize.unobserve(line);widths.delete(line)}
  };
  if(node.matches(selector))visit(node);
  node.querySelectorAll(selector).forEach(visit);
 }
 const changes=new MutationObserver(records=>{
  for(const record of records){
   record.removedNodes.forEach(node=>track(node,false));
   record.addedNodes.forEach(node=>track(node,true));
  }
  if(added.size){
   fit([...added]);
   added.clear();
  }
 });
 changes.observe(root,{subtree:true,childList:true});
 track(root,true);
 added.clear();
 document.fonts.addEventListener('loadingdone',()=>fit([...root.querySelectorAll(selector)]));
}

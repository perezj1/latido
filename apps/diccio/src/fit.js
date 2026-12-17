// Measure the actual word after font loading. The article has its own size.
let stop;
export function observeTitles(feed){
 stop?.();
 const fit=()=>{
  const titles=[...feed.querySelectorAll('.pal .w')];
  for(const title of titles)title.style.removeProperty('font-size');
  const range=document.createRange();
  const sizes=titles.map(title=>{
   range.selectNodeContents(title.lastChild);
   const ratio=(title.clientWidth-2)/range.getBoundingClientRect().width;
   return ratio<1?Math.floor(parseFloat(getComputedStyle(title).fontSize)*ratio*10)/10:null;
  });
  titles.forEach((title,i)=>{if(sizes[i])title.style.fontSize=sizes[i]+'px'});
 };
 const resize=new ResizeObserver(fit),more=new MutationObserver(fit);
 resize.observe(feed);more.observe(feed,{childList:true});
 document.fonts.addEventListener('loadingdone',fit);
 stop=()=>{resize.disconnect();more.disconnect();document.fonts.removeEventListener('loadingdone',fit)};
 fit();
}

export function topicSelection(selected=[],available=[]){
 const ids=[...new Set(available)],chosen=new Set(selected),count=ids.filter(id=>chosen.has(id)).length;
 return{count,total:ids.length,all:ids.length>0&&count===ids.length};
}
export function toggleAllTopics(selected=[],available=[]){
 const ids=[...new Set(available)],visible=new Set(ids);
 return topicSelection(selected,ids).all?selected.filter(id=>!visible.has(id)):[...new Set([...selected,...ids])];
}

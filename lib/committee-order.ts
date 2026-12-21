import type { Assignment } from "./cms";
export function moveAppointment(items: Assignment[], index: number, direction: -1 | 1) {
  const selected = items[index];
  if (!selected) return items;
  const group = items.map((item,index)=>({...item,index}))
    .filter(item=>item.group===selected.group)
    .sort((a,b)=>a.order-b.order||a.index-b.index);
  const at = group.findIndex(item=>item.index===index), target=at+direction;
  if(target<0||target>=group.length)return items;
  group.splice(target,0,...group.splice(at,1));
  let position = 0;
  return items.map(item => {
    if(item.group !== selected.group)return item;
    const row=group[position];
    const result={personId:row.personId,role:row.role,group:row.group,order:position};
    position++;
    return result;
  });
}

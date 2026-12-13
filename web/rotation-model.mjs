const day = 86400000;
export function indexOfDate(data, iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return -1;
  const n = (Date.parse(iso) - Date.parse(data.first)) / day;
  return Number.isInteger(n) && n >= 0 && n < data.offset.length && isoAt(data,n) === iso ? n : -1;
}
export const isoAt = (data,i) => new Date(Date.parse(data.first)+day*i).toISOString().slice(0,10);
export const offsetText = value => (value > 0 ? '+' : '') + (value/10000).toFixed(4) + ' ms';
export const duration = value => (86400 + value/1e7).toFixed(7);
export function series(data, selected, mode) {
  const date = isoAt(data,selected);
  if (mode === 'anniversary') {
    const result = [];
    for (let y=Number(data.first.slice(0,4)); y<=Number(data.last.slice(0,4)); y++) {
      const idx=indexOfDate(data,y+date.slice(4));
      if(idx>=0) result.push(idx);
    }
    return result;
  }
  const start=indexOfDate(data,date.slice(0,4)+'-01-01');
  const next=indexOfDate(data,(Number(date.slice(0,4))+1)+'-01-01');
  return Array.from({length:(next===-1?data.offset.length:next)-start}, (_,i)=>start+i);
}
export function extremes(data,indices){
  return indices.reduce(([lo,hi],i)=>[data.offset[i]<data.offset[lo]?i:lo,data.offset[i]>data.offset[hi]?i:hi],[indices[0],indices[0]]);
}

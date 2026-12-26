import {indexOfDate,isoAt,series,extremes} from './rotation-model.mjs';

// Store all differences as the source integers (tenths of a microsecond).
export function matchup(data,dates){
  if(!Array.isArray(dates) || dates.length!==2 || dates[0]===dates[1])return null;
  const indices=dates.map(d=>indexOfDate(data,d));
  if(indices.includes(-1))return null;
  const [a,b]=indices;
  const offset=indices.map(i=>data.offset[i]),error=indices.map(i=>data.error[i]);
  if(![...offset,...error].every(Number.isSafeInteger)||error.some(v=>v<0))return null;
  const gap=Math.abs(offset[0]-offset[1]);
  const pick=gap<=error[0]+error[1]?2:Number(offset[1]>offset[0]);
  return {dates,offset,error,gap,pick,
    extent:Math.max(1,...offset.map((v,i)=>Math.abs(v)+error[i])),
    mode:isoAt(data,a).slice(4)===isoAt(data,b).slice(4)?'anniversary':'year'};
}
export function annualPair(data,iso){
  const index=indexOfDate(data,iso);
  if(index<0)return null;
  const all=series(data,index,'anniversary');
  const [lo,hi]=extremes(data,all);
  if(lo===hi)return null;
  return {dates:[lo,hi].sort((a,b)=>a-b).map(i=>isoAt(data,i)),count:all.length};
}
export function races(data,list){
  return list.filter(item=>matchup(data,item.dates));
}
export function unpack(data,rounds,hash){
  const p=new URLSearchParams(hash.slice(1)), key=p.get('spin');
  const round=rounds.find(r=>r.id===key);
  const dates=key==='custom'?[p.get('a'),p.get('b')]:round?.dates;
  const valid=p.getAll('spin').length===1 && !!matchup(data,dates) &&
    (key!=='custom'||['a','b'].every(k=>p.getAll(k).length===1));
  return {dates:valid?dates:rounds[0].dates,answer:valid&&p.get('view')==='answer',missing:key!==null&&!valid};
}
export function raceHash(dates,rounds,answer){
  const round=rounds.find(r=>r.dates.every((v,i)=>v===dates[i]));
  const p=new URLSearchParams(round?{spin:round.id}:{spin:'custom',a:dates[0],b:dates[1]});
  p.set('view',answer?'answer':'play');
  return '#'+p;
}
// One illustrative turn per planet. Only the time difference is magnified.
export function replayTimes(offset){
  return offset.map(n=>1450+(n-Math.min(...offset))/50);
}

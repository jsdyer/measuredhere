import {$, download, params} from './common.mjs';
import {indexOfDate,isoAt,offsetText,duration,series,extremes} from './rotation-model.mjs';
const id = name => $('rot-'+name);
const fmt = new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
const dateText = iso => fmt.format(Date.parse(iso));

export function initRotation(getRecord) {
  let data,indices=[],selected,compare,pending;
  const chart=id('plot'), a=id('date'), b=id('other'), mode=id('mode'), cursor=id('cursor');
  function plot(){
    if(!indices.length || !chart.clientWidth) return;
    const w=chart.clientWidth,h=chart.clientHeight,scale=Math.min(devicePixelRatio||1,3);
    chart.width=w*scale;chart.height=h*scale;
    const g=chart.getContext('2d');g.scale(scale,scale);
    const edge=46, top=22, base=h-36, end=w-20;
    const x=k=>edge+(end-edge)*k/Math.max(1,indices.length-1);
    const lo=Math.min(-0.5,...indices.map(i=>(data.offset[i]-data.error[i])/10000));
    const hi=Math.max(0.5,...indices.map(i=>(data.offset[i]+data.error[i])/10000));
    const step=hi-lo>4?1:0.5, floor=Math.floor(lo/step)*step, ceil=Math.ceil(hi/step)*step;
    const y=v=>base-(v-floor)/(ceil-floor)*(base-top);
    g.font='12px system-ui';g.fillStyle='#254d60';g.textAlign='right';
    for(let t=floor;t<=ceil;t+=step){
      g.fillText((t>0?'+':'')+t,edge-9,y(t)+4);
      g.fillStyle=t===0?'#577991':'#c1dbe3';g.fillRect(edge,y(t),end-edge,t===0?2:1);g.fillStyle='#254d60';
    }
    g.fillText('ms',edge-9,12);
    const stride=Math.ceil(indices.length/(w<540?4:8));
    indices.forEach((i,k)=>{
      if(k%stride!==0)return;
      const d=isoAt(data,i);
      g.textAlign='center';g.fillText(mode.value==='year'?d.slice(5):d.slice(0,4),x(k),h-12);
    });
    g.beginPath();
    indices.forEach((i,k)=>g.lineTo(x(k),y((data.offset[i]+data.error[i])/10000)));
    for(let k=indices.length-1;k>=0;k--){const i=indices[k];g.lineTo(x(k),y((data.offset[i]-data.error[i])/10000))}
    g.closePath();g.fillStyle='#8bcfd6a6';g.fill();
    g.beginPath();indices.forEach((i,k)=>g.lineTo(x(k),y(data.offset[i]/10000)));
    g.lineWidth=2;g.strokeStyle='#006877';g.stroke();
    const other=indices.indexOf(compare);
    if(other!==-1 && selected!==compare){
      const cx=x(other),cy=y(data.offset[compare]/10000);
      g.fillStyle='#683395';g.fillRect(cx-1,top,2,base-top);
      g.fillRect(cx-5,cy-5,10,10);
      g.fillStyle='#fff';g.fillRect(cx-2,cy-2,4,4);
    }
    const pos=indices.indexOf(selected);
    g.fillStyle='#99500a';g.fillRect(x(pos)-.7,top,1.4,base-top);
    g.beginPath();g.arc(x(pos),y(data.offset[selected]/10000),5,0,Math.PI*2);
    g.fillStyle='#ffcf65';g.fill();g.strokeStyle='#593215';g.stroke();
  }
  function draw() {
    const v=data.offset[selected],delta=v-data.offset[compare],err=data.error[selected];
    const iso=isoAt(data,selected);a.value=iso;b.value=isoAt(data,compare);
    const span=Math.abs(v/10000).toFixed(4)+' ms';
    id('stamp').textContent=dateText(iso)+' · 00 UTC';
    id('main').textContent=v===0?'24 hours':span+(v>0?' longer':' shorter');
    id('time').textContent=duration(v)+' seconds · reported error ±'+(err/10000).toFixed(4)+' ms';
    id('versus').textContent=dateText(b.value)+' measured '+offsetText(data.offset[compare])+'. '+(delta===0?'The two estimates match.':'The selected day was about '+(Math.abs(delta)/10000).toFixed(4)+' ms '+(delta>0?'longer.':'shorter.'));
    id('row').textContent='IERS EOP 20u24 C04 · MJD '+(37665+selected)+' · 86,400 s + LOD ('+(v/1e7).toFixed(7)+' s) = '+duration(v)+' s. LOD Er = '+(err/1e7).toFixed(7)+' s.';
    indices=series(data,selected,mode.value);
    const [shortest,longest]=extremes(data,indices);
    const point=i=>isoAt(data,i)+' ('+offsetText(data.offset[i])+')';
    id('range').textContent='Shortest in view · '+point(shortest)+'   /   Longest · '+point(longest);
    cursor.max=indices.length-1;cursor.value=indices.indexOf(selected);
    cursor.setAttribute('aria-valuetext',point(selected));
    id('summary').textContent=indices.length+' samples · '+isoAt(data,indices[0])+' to '+isoAt(data,indices.at(-1))+' · Above zero means a longer day. Tap the chart to pick a date.';
    if(selected!==compare&&indices.includes(compare))id('summary').textContent+=' Circle = selected day. Purple square = '+isoAt(data,compare)+'.';
    chart.setAttribute('aria-label', id('summary').textContent+' Selected '+point(selected));
    plot();
  }
  async function load(){
    data=await getRecord();
    if(data.offset.length!==data.error.length||indexOfDate(data,data.last)!==data.offset.length-1)throw Error();
    const get=(key,def)=>{const i=indexOfDate(data,params.get(key));return i<0?def:i};
    selected=get('day',indexOfDate(data,'1967-07-01'));compare=get('other',data.offset.length-1);
    for(const el of [a,b]){
      el.min=data.first;el.max=data.last;
      el.onchange=()=>{
        const v=indexOfDate(data,el.value);
        if(v<0){el.reportValidity();return}
        if(el===a)selected=v;else compare=v;
        draw();
      };
    }
    id('period').textContent='IERS · '+data.first+' to '+data.last+' UTC · checked '+data.checked;
    if(params.get('mode')==='anniversary')mode.value='anniversary';
    mode.onchange=draw;
    const [low,high]=extremes(data,Array.from(data.offset.keys()));
    for(const [key,i] of [['latest',data.offset.length-1],['short',low],['long',high]]){
      id(key).onclick=()=>{selected=i;draw()};
    }
    cursor.oninput=()=>{selected=indices[+cursor.value];draw()};
    chart.onpointerdown=e=>{
      const frac=(e.clientX-chart.getBoundingClientRect().left-46)/(chart.clientWidth-66);
      selected=indices[Math.max(0,Math.min(indices.length-1,Math.round(frac*(indices.length-1))))];draw();
    };
    id('csv').onclick=()=>download('earth-rotation.csv', [
      ['UTC date','MJD','Length of day offset (s)','Published error (s)','Estimated day (s)','IERS EOP 20u24 C04'],
      ...indices.map(i=>[isoAt(data,i),37665+i,data.offset[i]/1e7,data.error[i]/1e7,duration(data.offset[i]),data.source])
    ]);
    id('load').hidden=true;id('body').hidden=false;
    new ResizeObserver(plot).observe(chart);
    draw();
  }
  return {
    async show(pair){
      if(!pending)pending=load().catch(()=>{pending=null;id('load').textContent='The rotation record is unavailable. Try selecting this tab again.'});
      await pending;
      if(pair && indices.length){
        [selected,compare]=pair.dates.map(iso=>indexOfDate(data,iso));
        mode.value=pair.mode;
        draw();
      }
    },
    state:()=>indices.length?{series:'rotation',day:isoAt(data,selected),other:isoAt(data,compare),mode:mode.value}:{series:'rotation'}
  };
}

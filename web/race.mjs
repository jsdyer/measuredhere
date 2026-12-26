import {$,el} from './common.mjs';
import {duration,offsetText,indexOfDate} from './rotation-model.mjs';
import {matchup,races,unpack,raceHash,annualPair,replayTimes} from './race-model.mjs';
import {planets} from './planets.mjs';

const label=new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const dateText=day=>label.format(Date.parse(day));
const ms=n=>(n/10000).toFixed(4)+' ms';

export function startRace(data,cfg,openChart,current){
  const rounds=races(data,cfg.races);
  if(!rounds.length)return;
  const picker=$('event'),form=$('pick-dates'),fields=[$('first-day'),$('second-day')];
  const panels=Array.from(document.querySelectorAll('#orbits .lane'));
  const sky=planets(panels.map(v=>v.querySelector('canvas')));
  let state,solved,roundIndex,spinPlaying=false;

  picker.replaceChildren(...rounds.map((r,i)=>new Option((i+1)+' · '+r.label,i)),new Option('Your dates','custom'));
  fields.forEach(f=>{f.min=data.first;f.max=data.last;});
  $('checked').textContent=data.first+' to '+data.last+' · Checked '+data.checked;
  function focus(){
    $('race-title').focus({preventScroll:true});
    $('race').scrollIntoView({block:'nearest'});
  }
  function stop(){
    spinPlaying=false;
    sky.reset();
    $('replay').textContent='Replay spin';
    $('axis').textContent=solved?'From 24 hours · centre = 0 ms · bars show offsets':'One turn per day · finish gap magnified 200×';
  }
  function spin(){
    if(spinPlaying){stop();return;}
    spinPlaying=true;
    $('replay').textContent='Stop spin';
    $('axis').textContent='Watch the finish · gap magnified 200×';
    sky.spin(replayTimes(state.offset),stop);
  }
  function setup(dates,answer=false,guess=null,notice=''){
    const pair=matchup(data,dates);
    if(!pair)return;
    state=pair;
    solved=answer;
    stop();
    const {offset,error,extent,pick,gap}=state;
    const differentYears=dates[0].slice(0,4)!==dates[1].slice(0,4);
    const names=dates.map((d,i)=>differentYears?d.slice(0,4):['A','B'][i]);
    roundIndex=rounds.findIndex(r=>r.dates.every((d,i)=>d===dates[i]));
    picker.value=roundIndex<0?'custom':String(roundIndex);
    $('race').hidden=false;
    form.hidden=true;
    $('round-body').hidden=false;
    $('spin-address').hidden=true;
    $('spin-shared').textContent='';
    $('spin-note').textContent=notice;
    $('spin-play').hidden=solved;
    $('finish').hidden=$('replay').hidden=!solved;
    $('left').textContent=names[0];
    $('right').textContent=names[1];
    $('proof').replaceChildren();
    panels.forEach((panel,i)=>{
      const side='ab'[i],button=$('planet-'+side);
      $('day-'+side).textContent=(differentYears?'':names[i]+' · ')+dateText(dates[i]);
      $('value-'+side).textContent=solved?offsetText(offset[i]):'? ms';
      panel.classList.toggle('longer',solved&&pick===i);
      button.setAttribute('aria-disabled',String(solved));
      button.tabIndex=solved?-1:0;
      const scale=panel.querySelector('.scale'),err=panel.querySelector('.err');
      scale.hidden=err.hidden=!solved;
      err.textContent=solved?'Error ±'+ms(error[i]):'';
      if(solved){
        const v=offset[i]/extent*47,d=error[i]/extent*47;
        const bar=scale.querySelector('i'),whisker=scale.querySelector('b');
        bar.style.left=50+Math.min(0,v)+'%';
        bar.style.width=Math.abs(v)+'%';
        whisker.style.left=50+v-d+'%';
        whisker.style.width=d*2+'%';
        $('proof').append(el('p',dates[i]+' · MJD '+(37665+indexOfDate(data,dates[i]))+' · '+
          duration(offset[i])+' seconds · error ±'+ms(error[i])));
      }
    });
    if(!solved){
      $('race-title').textContent=rounds[roundIndex]?.question||'Which day lasted longer?';
      $('finding').textContent='';
      return;
    }
    const winner=state.mode==='anniversary'?names[pick]:dateText(dates[pick===2?0:pick]);
    $('race-title').textContent=(guess===pick?'Right! ':'')+(pick===2?'Too close to call':winner+' was longer');
    const missed=guess!=null&&guess!==pick?'You picked '+(guess===2?'“Too close”':names[guess])+'. ':'';
    $('finding').textContent=missed+(pick===2?'The estimates differ by '+ms(gap)+', but the reported error ranges overlap.':
      'Earth spun more slowly on '+dateText(dates[pick])+'. The day lasted about '+ms(gap)+' longer. At 200×, that gap becomes '+(gap/50).toLocaleString('en-CA')+' ms.');
  }
  function updateLink(){
    // Personal dates are added to a share URL only on an explicit copy.
    const hash=roundIndex<0?'':raceHash(state.dates,rounds,solved);
    history.replaceState(null,'',location.pathname+location.search+hash);
  }
  function pick(guess){
    if(solved||!form.hidden)return;
    setup(state.dates,true,guess,$('spin-note').textContent);
    updateLink();
    focus();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)spin();
  }
  function start(dates,message=''){
    setup(dates,false,null,message);
    updateLink();
    focus();
  }
  function edit(){
    stop();
    $('race').hidden=false;
    form.hidden=false;
    $('round-body').hidden=true;
    $('spin-note').textContent='';
    fields.forEach((f,i)=>f.value=state.dates[i]);
    picker.value='custom';
    fields[0].focus({preventScroll:true});
    form.scrollIntoView({block:'nearest'});
  }
  form.onsubmit=event=>{
    event.preventDefault();
    const dates=fields.map(f=>f.value);
    if(matchup(data,dates))start(dates);
    else $('spin-note').textContent='Pick two different dates in the record.';
  };
  $('cancel-dates').onclick=()=>{setup(state.dates,solved);focus();};
  $('birthday').onclick=()=>{
    if(!fields[0].reportValidity())return;
    const result=annualPair(data,fields[0].value);
    if(!result){$('spin-note').textContent='This calendar date needs two different readings.';return;}
    start(result.dates,'Largest gap across '+result.count+' readings for this month and day.');
  };
  picker.onchange=()=>picker.value==='custom'?edit():start(rounds[+picker.value].dates);
  $('left').onclick=$('planet-a').onclick=()=>pick(0);
  $('right').onclick=$('planet-b').onclick=()=>pick(1);
  $('close').onclick=()=>pick(2);
  $('replay').onclick=spin;
  $('next-spin').onclick=()=>start(rounds[(roundIndex+1)%rounds.length].dates);
  $('spin-another').onclick=edit;
  $('inspect').onclick=()=>{stop();openChart(state)};
  $('start-spin').onclick=()=>start(state.dates);
  $('jump-chart').onclick=()=>openChart(null);
  $('jump-bench').onclick=()=>$('tabs').scrollIntoView({block:'start'});
  $('from-chart').onclick=()=>{
    const {day,other}=current();
    if(day===other)edit();
    else start([day,other]);
  };
  $('send-spin').onclick=async()=>{
    const url=new URL(raceHash(state.dates,rounds,solved),location.href).href;
    try{
      await navigator.clipboard.writeText(url);
      $('spin-shared').textContent='Link copied with both dates.';
    }catch{
      $('spin-address').hidden=false;
      $('spin-address').value=url;
      $('spin-address').select();
    }
  };
  function restore(){
    const p=new URLSearchParams(location.hash.slice(1));
    const incoming=unpack(data,rounds,location.hash);
    setup(incoming.dates,incoming.answer,null,incoming.missing?'Race unavailable. Showing the first pair.':'');
    if(location.hash&&!p.has('spin'))$('race').hidden=true;
  }
  $('start-spin').parentNode.hidden=false;
  $('from-chart').hidden=false;
  restore();
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#spin=')||!location.hash)restore()});
}

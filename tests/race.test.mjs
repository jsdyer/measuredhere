import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchup,annualPair,races,unpack,raceHash,replayTimes} from '../web/race-model.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../web/data/'+name+'.json',import.meta.url)));
const data=load('rotation'),settings=load('settings'),deck=races(data,settings.races);

test('Christmas is measured in fractions of a second, with the replay gap scaled by 200',()=>{
  const result=matchup(data,deck[0].dates);
  assert.deepEqual(result.offset,[36260,-1965]);
  assert.deepEqual(result.error,[7000,288]);
  assert.equal(result.gap,38225);
  assert.equal(result.pick,0);
  assert.deepEqual(replayTimes(result.offset),[2214.5,1450]);
  assert.equal(matchup(data,result.dates.slice().reverse()).pick,1);
});

test('touching or overlapping ranges count as too close in either direction',()=>{
  assert.equal(matchup(data,deck.find(r=>r.id==='july').dates).pick,2);
  const dates=['1972-01-01','1972-01-02'];
  const pair={first:dates[0],offset:[-1,4],error:[2,3]};
  assert.equal(matchup(pair,dates).pick,2);
  assert.equal(matchup(pair,dates.slice().reverse()).pick,2);
  assert.equal(matchup({...pair,error:[2,2]},dates).pick,1);
  assert.equal(matchup({...pair,error:[2,-1]},dates),null);
});

test('every published race round-trips as a challenge and as a solved result',()=>{
  assert.equal(deck.length,settings.races.length);
  for(const dates of [...deck.map(r=>r.dates),['1980-01-23','2020-01-02']]){
    for(const answer of [true,false]){
      const hash=raceHash(dates,deck,answer);
      assert.deepEqual(unpack(data,deck,hash),{dates,answer,missing:false});
    }
  }
});

test('skip duplicate, invalid and unpublished days and do not reveal an unrelated answer',()=>{
  for(const d of ['1971-02-29','1959-01-02','2099-01-01','1972-06-01',null]){
    assert.equal(matchup(data,['1972-06-01',d]),null);
  }
  for(const q of ['bad','custom&a=1972-01-01','christmas&spin=leap','custom&a=1972-01-01&b=1972-02-01&a=1972-01-02']){
    const r=unpack(data,deck,'#spin='+q+'&view=answer');
    assert.equal(r.missing,true);
    assert.equal(r.answer,false);
  }
});

test('birthday extremes use the same calendar day, including leap years',()=>{
  const cut={...data,last:'2026-11-23'};
  assert.deepEqual(annualPair(cut,'2000-02-29'),{count:16,dates:['1972-02-29','2004-02-29']});
  assert.equal(annualPair(cut,'1900-02-29'),null);
  assert.equal(matchup(cut,annualPair(cut,'1990-06-16').dates).mode,'anniversary');
  assert.equal(matchup(cut,['1980-01-23','2020-01-02']).mode,'year');
});

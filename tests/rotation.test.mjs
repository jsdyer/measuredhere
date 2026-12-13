import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexOfDate,isoAt,series,offsetText,duration,extremes} from '../web/rotation-model.mjs';
const data=JSON.parse(readFileSync('web/data/rotation.json'));
test('calendar dates use UTC and reject rollover',()=>{
  assert.equal(indexOfDate(data,'1962-01-01'),0);
  assert.equal(indexOfDate(data,'2001-02-29'),-1);
  assert.equal(indexOfDate(data,'1961-12-31'),-1);
  assert.equal(indexOfDate(data,data.last),data.offset.length-1);
  assert.equal(isoAt(data,1),'1962-01-02');
});
test('plot leap days only, no fabricated future dates',()=>{
  const index=indexOfDate(data,'2000-02-29');
  assert.equal(series(data,index,'year').length,366);
  assert.ok(series(data,index,'anniversary').every(i=>isoAt(data,i).endsWith('-02-29')));
  assert.equal(series(data,data.offset.length-1,'year').at(-1),data.offset.length-1);
});
test('signed length is relative to 86400 SI seconds',()=>{
  assert.equal(duration(-15000),'86399.9985000');
  assert.equal(offsetText(17230),'+1.7230 ms');
  const [a,b]=extremes(data,Array.from(data.offset.keys()));
  assert.ok(data.offset[a]<0 && data.offset[b]>0);
});

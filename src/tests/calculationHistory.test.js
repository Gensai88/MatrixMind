import { beforeEach,describe,it,expect,vi } from 'vitest';
import 'fake-indexeddb/auto';
import { IDBObjectStore } from 'fake-indexeddb';
import { createRecord,saveRecord,getRecord,listHistory,editRecord,removeRecords,filterRecords,applicationId,storageMessage } from '../services/calculationHistory.js';
import { parseFraction } from '../math/fractions.js';
import { calculateRREF } from '../math/rref.js';
const signals=new EventTarget();vi.stubGlobal('window',signals);
const original=[['1/3','0','1'],['0','1','2']];
function make(){
  const s=calculateRREF(original.map(row=>row.map(parseFraction)),true);
  return createRecord('rref',s,{rows:2,cols:2,augmented:true,cells:{'0:0':'1/3'}});
}
beforeEach(async()=>{await removeRecords(null);});
describe('IndexedDB calculation history',()=>{
  it('atomically saves metadata and exact, independent, restorable snapshots',async()=>{
    const r=make();await saveRecord(r);r.inputs.cells['0:0']='0';
    const copy=await getRecord(r.id);expect(copy.solution.original[0][0]).toEqual(parseFraction('1/3'));expect(copy.inputs.cells['0:0']).toBe('1/3');
    expect((await listHistory()).items[0]).not.toHaveProperty('solution');expect(copy.schema).toBe(1);
  });
  it('deduplicates concurrent writes without overwriting favorites, notes or names',async()=>{
    const r=make();await Promise.all([saveRecord(r),saveRecord(r)]);await editRecord(r.id,{title:' My exam ',favorite:true,notes:'<b>Keep literal</b>'});await saveRecord(r);
    expect((await listHistory()).items).toHaveLength(1);expect(await getRecord(r.id)).toMatchObject({title:'My exam',favorite:true,notes:'<b>Keep literal</b>'});
    await editRecord(r.id,{notes:'',favorite:false});expect((await getRecord(r.id)).notes).toBe('');
  });
  it('deletes one or many and clears only calculator stores',async()=>{
    const records=Array.from({length:4},make);await Promise.all(records.map(saveRecord));await removeRecords([records[0].id]);await expect(getRecord(records[0].id)).rejects.toThrow();
    await removeRecords(records.slice(1,3).map(r=>r.id));expect((await listHistory()).items.map(r=>r.id)).toEqual([records[3].id]);
    const storage={practice:'retained'};vi.stubGlobal('localStorage',storage);await removeRecords(null);expect(storage.practice).toBe('retained');expect((await listHistory()).items).toEqual([]);
  });
  it('searches notes and combines category, operation, date and favorite filters; sorts both ways',()=>{
    const a={...make(),created:new Date(2026,0,2).getTime(),favorite:true,notes:'pivot'},b={...make(),created:new Date(2026,0,3).getTime()};
    expect(filterRecords([a,b],{search:'PIVOT',category:'rref',operation:a.operation,date:'2026-01-02',favorites:true})).toEqual([a]);
    expect(filterRecords([a,b])).toEqual([b,a]);expect(filterRecords([a,b],{sort:'oldest'})).toEqual([a,b]);
  });
  it('ignores unknown schemas and rejects damaged payloads without erasing them',async()=>{
    const r=make();await saveRecord({...r,inputs:{}});
    await expect(getRecord(r.id)).rejects.toThrow(/damaged/);await expect(saveRecord({...r,schema:2})).rejects.toThrow();
    expect((await listHistory()).items).toHaveLength(1);
  });
  it('does not touch earlier records on a quota failure',async()=>{
    const old=make();await saveRecord(old);
    const fail=vi.spyOn(IDBObjectStore.prototype,'put').mockImplementationOnce(()=>{throw new DOMException('Full','QuotaExceededError');});
    try{await expect(saveRecord(make())).rejects.toThrow();}finally{fail.mockRestore();}
    expect((await listHistory()).items).toHaveLength(1);expect(await getRecord(old.id)).toBeTruthy();
    expect(storageMessage({name:'QuotaExceededError'})).toMatch(/full/);
  });
  it('derives stable application IDs for unchanged data, not for changed inputs',async()=>{
    const a={points:[[2,3]]};expect(await applicationId('geometry',a)).toBe(await applicationId('geometry',structuredClone(a)));
    expect(await applicationId('geometry',a)).not.toBe(await applicationId('geometry',{points:[[3,2]]}));
  });
});

it('rejects a manual cursor that has no matching matrix snapshot', async () => {
  const r = make();
  const session = { original:r.solution.original, augmented:true, baseline:null, steps:[], cursor:1 };
  await saveRecord({ ...r, category:'rows', inputs:{session}, solution:session });
  await expect(getRecord(r.id)).rejects.toThrow(/damaged/);
});

it('rejects a business record with non-text branch labels before restoring the editor', async () => {
  const r = make();
  const data = { products:['Book'], branches:[null], units:[['1']], prices:['5'] };
  await saveRecord({ ...r, category:'gaming', inputs:{data} });
  await expect(getRecord(r.id)).rejects.toThrow(/damaged/);
});

it('does not restore a polygon with a missing vertex or transformation type', async () => {
  for (const inputs of [
    {points:[null,[0,1],[2,3]],operations:[]},
    {points:[[0,0],[0,1],[2,3]],operations:[{}]},
  ]) {
    const r=make();
    await saveRecord({...r,category:'geometry',inputs});
    await expect(getRecord(r.id)).rejects.toThrow(/damaged/);
  }
});

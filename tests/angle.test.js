import test from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../api/generate.js'
import { createSampleAngles, defaultBrief, platforms } from '../src/angle-lab/sampleData.js'
import { loadEvaluationRecords, saveEvaluationRecord } from '../src/angle-lab/evaluation.js'
const send = (brief,env={})=>POST(new Request('https://example.org/api/generate',{method:'POST',body:JSON.stringify({brief})}),env)
test('all three platforms have five demo angles',()=>{
  for(const platform of platforms) assert.equal(createSampleAngles({...defaultBrief,platform}).length,5)
})
test('missing configuration and incomplete briefs are explicit',async()=>{
  assert.equal((await send(defaultBrief)).status,503)
  assert.equal((await send({...defaultBrief,source:''},{AI_API_KEY:'fixture'})).status,400)
})
test('mocked model results require five complete angles',async t=>{
  let angles=createSampleAngles(defaultBrief)
  t.mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:JSON.stringify({angles})}}]}))
  const run=()=>send(defaultBrief,{AI_API_KEY:'fixture'})
  assert.equal((await run()).status,200)
  angles[0].risk=''
  assert.equal((await run()).ok,false)
  angles.pop()
  assert.equal((await run()).ok,false)
})
test('recent 100 reviews remain local and newest first',()=>{
  let data='[]'
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>data,setItem:(_,v)=>{data=v}}})
  for(let id=0;id<103;id++)saveEvaluationRecord({id})
  assert.equal(loadEvaluationRecords().length,100)
  assert.equal(loadEvaluationRecords()[0].id,102)
})

import { evaluationCsv, protectCsvCell } from '../src/angle-lab/evaluation.js'
test('review flags survive CSV export, including unreviewed legacy rows',()=>{
  const row={brief:defaultBrief,angles:[{title:'A,"B"',feedback:'keep'}]}
  const csv=evaluationCsv([null,{},row,{...row,checks:{'专家身份与引文来源':'依据不足'}}])
  assert.equal(csv.split('\r\n').length,3)
  assert.ok(csv.includes('"A,""B""'))
  assert.match(csv, /保留/)
  assert.match(csv, /未复核/)
  assert.match(csv, /依据不足/)
  assert.ok(!csv.includes(defaultBrief.source))
})
test('spreadsheet-like text stays literal even after whitespace',()=>{
  for(const value of ['=1','   +2','\t-3','\r\n@ab']) assert.ok(protectCsvCell(value).startsWith("'"))
  assert.equal(protectCsvCell('普通选题'),'普通选题')
})

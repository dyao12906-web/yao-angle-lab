import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
const html=fs.readFileSync(new URL('../public/gamepulse/index.html',import.meta.url),'utf8')
function setup(){
 const fields={}
 for(const match of html.matchAll(/id="([\w-]+)"/g)) fields[match[1]]={value:'',validity:{valid:true},append(){},replaceChildren(){}}
 for(const key of ['product','rating','joiners','guides','slots']) assert.ok(fields[key])
 Object.assign(fields.joiners,{value:'24'})
 Object.assign(fields.guides,{value:'6'})
 Object.assign(fields.slots,{value:'3'})
 const doc={getElementById:key=>fields[key],createElement:()=>({})}
 const samples=runInNewContext(html.split('<script>')[1].split('</script>')[0]+';samples',{document:doc})
 return {fields,samples}
}
test('public sample contains only product, rating and topic codes',()=>{
 const {fields,samples}=setup()
 assert.equal(samples.length,707)
 for(const row of samples){
  assert.equal(row.length,3)
  assert.ok([0,1].includes(row[0])&&[1,2,3,4,5].includes(row[1])&&row[2].every(n=>[0,1,2,3,4,5].includes(n)))
 }
 assert.match(fields.total.textContent,/707.*31/)
 for(const [g,n] of [['0',280],['1',427]]){
  fields.product.value=g
  fields.product.onchange()
  assert.ok(fields.total.textContent.includes(String(n)))
  let total=0
  for(const r of ['1','3','4']){
   fields.rating.value=r
   fields.rating.onchange()
   total+=Number(fields.total.textContent.match(/\d+/)[0])
  }
  assert.equal(total,n)
  fields.clear.onclick()
 }
 assert.match(fields.total.textContent,/707.*31/)
})
test('capacity handles shortages, excess and invalid input',()=>{
 const {fields:f}=setup()
 assert.match(f.capacity.textContent,/18 .*75.0%.*缺口 6.*还需 2/)
 f.guides.value='0';f.guides.oninput()
 assert.match(f.capacity.textContent,/缺口 24.*还需 8/)
 f.guides.value='10';f.guides.oninput()
 assert.match(f.capacity.textContent,/100.0%.*缺口 0/)
 f.slots.value='';f.slots.oninput()
 assert.match(f.capacity.textContent,/整数/)
})

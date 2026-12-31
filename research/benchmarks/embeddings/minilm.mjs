import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import * as ort from 'onnxruntime-node'

const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const vocab=new Map(readFileSync('vocab.txt','utf8').split(/\r?\n/).map((word,i)=>[word,i]))
const words=text=>text.split(' ')
const tokens=text=>['[CLS]',...words(text).flatMap(word=>{
  assert.match(word,/^[a-z]+$/)
  const pieces=[]
  for(let start=0;start<word.length;){
    let end=word.length
    const part=()=> (start?'##':'')+word.slice(start,end)
    while(end>start&&!vocab.has(part())) end--
    assert(end>start)
    pieces.push(part())
    start=end
  }
  return pieces
}),'[SEP]'].map(k=>vocab.get(k))
const session=await ort.InferenceSession.create('model.onnx',{executionProviders:['cpu'],intraOpNumThreads:1})
async function embed(text){
  const ids=tokens(text)
  const tensor=values=>new ort.Tensor('int64',BigInt64Array.from(values,BigInt),[1,ids.length])
  const out=await session.run({input_ids:tensor(ids),attention_mask:tensor(ids.map(()=>1)),token_type_ids:tensor(ids.map(()=>0))})
  const {data:values,dims}=out.last_hidden_state
  assert.deepEqual(dims,[1,ids.length,384])
  const v=Array(384).fill(0)
  values.forEach((x,i)=>v[i%384]+=x/ids.length)
  assert(Math.hypot(...v)>0)
  return v
}
export {digest, embed, ort, session, words}

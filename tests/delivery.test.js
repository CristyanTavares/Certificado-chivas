import test from 'node:test'
import assert from 'node:assert/strict'
import delivery from '../api/entrega.js'
import {settings} from '../server/sales.js'

const codes=['abc','def','ghi','jkl']
const env={
  HOTMART_BASIC:'Basic example',HOTMART_CLIENT_ID:'client',HOTMART_CLIENT_SECRET:'test',
  HOTMART_CERTIFICADO:'101',HOTMART_COLECCION:'202',HOTMART_CREDENCIAL:'303',
  HOTMART_OFERTA_CLASICO:codes[0],HOTMART_OFERTA_REBANO:codes[1],
  HOTMART_OFERTA_PASION:codes[2],HOTMART_OFERTA_CORAZON:codes[3]
}
const email='cliente@example.com',transaction='HP123456789'
const buyer={email,ucode:'buyer-1'}
const sale=(id=101,code=codes[0],status='APPROVED',hp=transaction)=>({
  product:{id},buyer,purchase:{status,transaction:hp,offer:{code}}
})
async function run(t,order,other=[],body={email,transaction},overrides={}){
  const previous=process.env
  process.env={...env,...overrides}
  t.after(()=>{process.env=previous})
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const dest=new URL(url)
    if(dest.pathname.endsWith('/oauth/token')){
      assert.equal(options.headers.Authorization,'Basic example')
      return Response.json({access_token:'test-token'})
    }
    assert.equal(options.headers.Authorization,'Bearer test-token')
    if(dest.searchParams.has('transaction')){
      assert.equal(dest.searchParams.get('transaction'),transaction)
      return Response.json({items:[order]})
    }
    assert.equal(dest.searchParams.get('buyer_email'),email)
    if(!other)return new Response('',{status:500})
    return Response.json({items:other})
  })
  const res={setHeader(){},status(value){this.code=value;return this},json(value){this.data=value}}
  await delivery({method:'POST',headers:{'content-type':'application/json'},body},res)
  return res
}
test('Bloqueia códigos duplicados ou configuração incompleta',()=>{
  assert.equal(settings({...env,HOTMART_OFERTA_CLASICO:codes[2]}),null)
  assert.equal(settings({...env,HOTMART_BASIC:''}),null)
})
for(const [index,code] of codes.entries()){
  test('Oferta '+index+' libera só seu certificado e fundo',async t=>{
    const r=await run(t,sale(101,code))
    assert.equal(r.code,200)
    assert.deepEqual(r.data.products,[index])
    assert.deepEqual(Object.keys(r.data.images),[String(index),'6'])
  })
}
for(const [kind,order] of Object.entries({
  pendente:sale(101,'abc','PENDING'),reembolso:sale(101,'abc','REFUNDED'),
  produto:sale(1000),oferta:sale(101,'extra'),transacao:sale(101,'abc','APPROVED','HP00000000'),
  email:{...sale(),buyer:{email:'outro@example.com'}}
})){
  test('Recusa acesso por '+kind,async t=>{
    const r=await run(t,order)
    assert.equal(r.code,403)
    assert.deepEqual(r.data,{error:'unconfirmed'})
  })
}
test('Apenas adicionais pagos da mesma conta',async t=>{
  const r=await run(t,sale(),[
    sale(303,'','COMPLETE','HP30303030'),sale(202,'','REFUNDED','HP20202020'),
    {...sale(202),buyer:{email,ucode:'buyer-2'}},sale(101,'ghi','APPROVED','HP70707070')
  ])
  assert.deepEqual(r.data.products,[0,5])
  assert.deepEqual(Object.keys(r.data.images),['0','5','6'])
})
test('Carteirinha com HP próprio não libera outros modelos',async t=>{
  const r=await run(t,sale(303))
  assert.deepEqual(Object.keys(r.data.images),['5'])
})
test('Coleção e credencial com o individual cabem na resposta da função',async t=>{
  const r=await run(t,sale(101,'jkl'),[sale(202),sale(303)])
  assert.deepEqual(r.data.products,[3,4,5])
  assert.deepEqual(Object.keys(r.data.images),['0','1','2','3','5','6'])
  assert.ok(Buffer.byteLength(JSON.stringify(r.data))<4500000)
})
test('Falha na consulta adicional conserva apenas o item confirmado',async t=>{
  const r=await run(t,sale(),null)
  assert.equal(r.data.partial,true)
  assert.deepEqual(r.data.products,[0])
})

const single={
  HOTMART_CERTIFICADO:'9364201', HOTMART_OFERTA_UNICA:'2bj9aaca',
  HOTMART_CREDENCIAL:'', HOTMART_COLECCION:'',
  HOTMART_OFERTA_CLASICO:'', HOTMART_OFERTA_REBANO:'',
  HOTMART_OFERTA_PASION:'', HOTMART_OFERTA_CORAZON:''
}
test('Oferta única libera os quatro modelos individuais e o fundo, sem adicionais',async t=>{
  const r=await run(t,sale(9364201,'2bj9aaca'),null,undefined,single)
  assert.equal(r.code,200)
  assert.deepEqual(r.data.products,[0,1,2,3])
  assert.deepEqual(Object.keys(r.data.images),['0','1','2','3','6'])
  assert.equal(r.data.partial,false)
  assert.ok(Buffer.byteLength(JSON.stringify(r.data))<4500000)
})
for(const [kind,order] of Object.entries({
  produto:sale(101,'2bj9aaca'), oferta:sale(9364201,'abc'),
  pendente:sale(9364201,'2bj9aaca','PENDING'), reembolso:sale(9364201,'2bj9aaca','REFUNDED'),
  email:{...sale(9364201,'2bj9aaca'),buyer:{email:'outro@example.com'}}
})){
  test('Oferta única recusa '+kind+' mesmo com código legado configurado',async t=>{
    const r=await run(t,order,[],undefined,{...single,HOTMART_OFERTA_CLASICO:'abc'})
    assert.equal(r.code,403)
    assert.deepEqual(r.data,{error:'unconfirmed'})
  })
}

const salesEndpoint = 'https://developers.hotmart.com/payments/api/v1/sales/history'
const authEndpoint = 'https://api-sec-vlc.hotmart.com/security/oauth/token'
const paid = new Set(['APPROVED','COMPLETE'])
const offers = ['CLASICO','REBANO','PASION','CORAZON']

export function settings(env) {
  const ids=['CERTIFICADO','COLECCION','CREDENCIAL'].map(key=>env['HOTMART_'+key]?.trim() || '')
  const singleOffer=env.HOTMART_OFERTA_UNICA?.trim() || ''
  const codes=offers.map(key=>env['HOTMART_OFERTA_'+key]?.trim() || '')
  const basic=env.HOTMART_BASIC?.trim().replace(/^Basic\s+/i,'')
  const unique=list=>new Set(list.filter(Boolean)).size===list.filter(Boolean).length
  if (!basic || !env.HOTMART_CLIENT_ID || !env.HOTMART_CLIENT_SECRET ||
      !ids[0] || (!singleOffer && (!codes.some(Boolean) || !unique(codes))) || !unique(ids) ||
      ids.some(id=>id && !/^\d+$/.test(id))) return null
  return {ids,codes,singleOffer,basic,clientId:env.HOTMART_CLIENT_ID,secret:env.HOTMART_CLIENT_SECRET}
}

function productIndex(config,sale) {
  const id=String(sale.product?.id || '')
  if (!id) return -1
  if (id===config.ids[1]) return 4
  if (id===config.ids[2]) return 5
  const code=sale.purchase?.offer?.code
  // A oferta única substitui os códigos antigos e dá acesso aos quatro modelos.
  if(config.singleOffer)return id===config.ids[0] && code===config.singleOffer ? 0 : -1
  return id===config.ids[0] && code ? config.codes.indexOf(code) : -1
}

async function request(url,options){
  const r = await fetch(url,{...options,signal:AbortSignal.timeout(7500),redirect:'error',cache:'no-store'})
  if (!r.ok) throw new Error('Provider unavailable')
  return r.json()
}

async function login(config){
  const data = await request(authEndpoint,{
    method:'POST',
    headers:{Authorization:'Basic '+config.basic,'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'client_credentials',client_id:config.clientId,client_secret:config.secret})
  })
  if(!data.access_token) throw new Error('OAuth failed')
  return data.access_token
}

async function history(token,filter){
  const url=new URL(salesEndpoint)
  url.search = new URLSearchParams({...filter,max_results:'100'})
  const data=await request(url,{headers:{Authorization:'Bearer '+token}})
  if (!Array.isArray(data.items)) throw new Error('Invalid response')
  return data
}

export async function verify(config,transaction,email){
  const token=await login(config)
  const index=sale=>productIndex(config,sale)
  const matches=sale=>paid.has(sale?.purchase?.status) && sale.buyer?.email?.trim().toLowerCase()===email &&
    !!sale.product?.id && index(sale)>=0
  const {items}=await history(token,{transaction})
  const order=items.find(sale=>sale.purchase?.transaction===transaction && matches(sale))
  if(!order)return null

  // Cada adicional pode ter seu próprio HP. Libere apenas compras aprovadas
  // da mesma conta identificada pela transação e pelo e-mail.
  const primary=index(order)
  const products = new Set(config.singleOffer && primary===0 ? [0,1,2,3] : [primary])
  let partial = false
  if(config.ids[1] || config.ids[2]){
    try {
      let cursor=''
      for(let i=0;i<3;i++){
        const response=await history(token,{buyer_email:email,...(cursor?{page_token:cursor}:{})})
        for(const sale of response.items){
          if(!matches(sale)) continue
          if(order.buyer.ucode && sale.buyer.ucode!==order.buyer.ucode) continue
          if (index(sale)>=4 || sale.purchase.transaction===transaction) products.add(index(sale))
        }
        cursor=response.page_info?.next_page_token
        if (!cursor)break
      }
      partial=!!cursor
    } catch {
      partial=true
    }
  }
  return {products:[...products], partial}
}

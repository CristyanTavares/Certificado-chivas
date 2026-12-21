import artwork from '../server/art.js'
import {settings,verify} from '../server/sales.js'

export default async function delivery(req,res){
  res.setHeader('Cache-Control','private, no-store, max-age=0')
  res.setHeader('X-Content-Type-Options','nosniff')
  const fail=(status,error)=>res.status(status).json({error})
  if(req.method!=='POST')return fail(405,'method')
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return fail(415,'format')
  const config=settings(process.env)
  if(!config)return fail(503,'configuration')
  const email=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():''
  const transaction=typeof req.body?.transaction==='string'?req.body.transaction.trim().toUpperCase():''
  if(!/^HP[A-Z0-9]{6,35}$/.test(transaction) || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail(400,'details')
  try{
    const result=await verify(config,transaction,email)
    if(!result)return fail(403,'unconfirmed')
    const images={}
    for(const id of result.products){
      if(id===4){
        for(const n of [0,1,2,3])images[n]=artwork[n]
      }else images[id]=artwork[id]
      if(id<4)images[6]=artwork[6]
    }
    return res.status(200).json({...result,images})
  }catch{
    return fail(502,'provider')
  }
}

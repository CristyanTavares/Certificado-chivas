import { models, certificate, wallpaper, clearArtwork, certificateDate } from '../certificate.js'

const $=selector=>document.querySelector(selector)
const access=$('#access')
const editor=$('#editor')
const purchase=$('#verify')
const custom=$('#custom')
const field=$('#name')
const model=$('#model')
const photoInput=$('#photo')
const crop=$('#crop')
const zoom=$('#zoom')
const defaultTip=$('#photoTip').textContent
let offsetX=0,offsetY=0,drag=null,cardBase=null
const status=$('#custom .message')
const params=new URLSearchParams(location.search)
const demo=params.get('demo')==='1'
const order=params.get('transaction') || params.get('transaction_id') || params.get('purchase_transaction')
if(order && /^HP[A-Z0-9]{6,35}$/i.test(order)) $('#transaction').value=order
if(!demo && location.search) history.replaceState(null,'',location.pathname)
let quiz={}
try {quiz=JSON.parse(sessionStorage.getItem('adn-rojiblanco-v1')||'{}') || {}}catch{}
const serial=quiz.serial && /^RJ-\d{10}$/.test(quiz.serial)?quiz.serial:'RJ-'+String(crypto.getRandomValues(new Uint32Array(1))[0]).padStart(10,'0')
const date=certificateDate(demo)
const name=()=>field.value.trim().normalize('NFC').replace(/\s+/gu,' ')
const products=['Clásico','Rebaño Sagrado','Pasión eterna','De corazón','Colección','Credencial']
let granted=[],images={},selected,photo=null,revision=0
const canvas=$('canvas')
models.forEach(([label],i)=>model.add(new Option(label,i)))

const messages={
  details:'Verifica el correo y el código HP de tu comprobante.',
  unconfirmed:'No encontramos una compra aprobada con esos datos. Revisa tu comprobante o inténtalo de nuevo en unos minutos.',
  provider:'No pudimos consultar Hotmart. Inténtalo de nuevo en unos minutos.',
  configuration:'La verificación de compras aún no está disponible. Conserva tu comprobante e inténtalo más tarde.'
}
purchase.onsubmit=async e=>{
  e.preventDefault()
  const message=$('#verify .message')
  const button=$('#verify button')
  button.disabled=true
  message.textContent='Verificando tu compra con Hotmart…'
  try{
    const response=await fetch('/api/entrega',{
      method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({transaction:$('#transaction').value,email:$('#email').value})
    })
    if(response.status===404 || response.status===501){
      message.textContent=messages.configuration
      return
    }
    const result=await response.json()
    if(!response.ok){
      message.textContent=messages[result.error]||messages.provider
      return
    }
    openEditor(result)
  }catch{
    message.textContent=messages.provider
  }finally{
    button.disabled=false
  }
}

function openEditor(result){
  images=result.images
  granted=result.products
  access.hidden=true
  editor.hidden=false
  field.value=typeof quiz.name==='string'?quiz.name.slice(0,50):''
  $('#partial').hidden=!result.partial
  $('#bonus').hidden=!granted.some(id=>id<4)
  $('#headline').textContent=demo?'Personaliza tu muestra':'¡Gracias, Chivahermano!'
  $('#intro').textContent=demo?'Demostración sin pago. Los archivos llevan marca de agua.':'Tu pago está confirmado. Revisa tu nombre y descarga tus archivos.'
  const tabs=$('#tabs')
  tabs.replaceChildren()
  for(const id of granted){
    const button=document.createElement('button')
    button.textContent=products[id]
    button.dataset.id=id
    button.onclick=()=>choose(id)
    tabs.append(button)
  }
  tabs.hidden=granted.length===1
  // A escolha do quiz define a prévia inicial, nunca a autorização de acesso.
  choose(granted.includes(quiz.model) ? quiz.model : granted[0])
  $('#headline').focus({preventScroll:true})
  window.scrollTo(0,0)
}
function choose(id){
  if(!granted.includes(id))return
  selected=id
  $('#preview').classList.toggle('cardPreview',id===5)
  crop.hidden=id!==5 || !photo
  $('#selection').hidden=id!==4
  $('#photoBox').hidden=id!==5
  $('#pdf').textContent=id===5?'Descargar credencial en PDF':id===4?'Descargar los 4 certificados':'Descargar PDF · '+products[id]
  for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-pressed',Number(b.dataset.id)===id)
  preview()
}
async function renderCard(output,label){
  if(!cardBase){
    const base=new Image()
    base.src=demo?'/descarga/credencial-muestra.webp':images[5]
    cardBase=Promise.all([base.decode(),document.fonts.load('800 34px Montserrat')]).then(()=>base)
  }
  const base=await cardBase
  output.width=1712
  output.height=1080
  const ctx=output.getContext('2d')
  ctx.scale(2,2)
  ctx.drawImage(base,0,0,856,540)
  if(photo){
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(44,167,228,283,12)
    ctx.clip()
    const {w,h}=photoSize()
    ctx.fillStyle='#f9efd6'
    ctx.fillRect(44,167,228,283)
    ctx.drawImage(photo,158+offsetX-w/2,308.5+offsetY-h/2,w,h)
    ctx.restore()
  }
  ctx.fillStyle='white'
  ctx.font='800 34px Montserrat'
  ctx.fillText(label.toLocaleUpperCase('es-MX'),305,333,495)
  ctx.font='800 21px Montserrat'
  ctx.fillText(serial,305,427)
}
async function draw(output,id,label,width){
  if(!demo && !images[id]) throw new Error('No disponible')
  if(id===5)return renderCard(output,label||'TU NOMBRE')
  return certificate(output,id,label,serial,date,width,images[id])
}
async function preview(){
  const current=++revision
  const scratch=document.createElement('canvas')
  status.textContent=''
  try{
    await draw(scratch,selected===4?Number(model.value):selected,name(),1200)
    if(current!==revision)return
    canvas.width=scratch.width
    canvas.height=scratch.height
    canvas.getContext('2d').drawImage(scratch,0,0)
  }catch{
    status.textContent='No se pudo mostrar el modelo. Vuelve a verificar tu compra.'
  }
}
function photoSize(){
  const k=Math.max(230/photo.naturalWidth,285/photo.naturalHeight)*zoom.valueAsNumber/100
  return {w:photo.naturalWidth*k,h:photo.naturalHeight*k}
}
function reposition(x,y){
  if(!photo || selected!==5 || crop.disabled)return
  const {w,h}=photoSize()
  const clamp=(n,limit)=>Math.min(limit,Math.max(-limit,n))
  offsetX=clamp(x,(w-228)/2)
  offsetY=clamp(y,(h-283)/2)
  preview()
}
zoom.oninput=()=>reposition(offsetX,offsetY)
crop.onpointerdown=e=>{
  crop.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:offsetX,startY:offsetY}
}
crop.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const scale=856/canvas.getBoundingClientRect().width
  reposition(drag.startX+(e.clientX-drag.x)*scale,drag.startY+(e.clientY-drag.y)*scale)
}
crop.onlostpointercapture=()=>drag=null
crop.onkeydown=e=>{
  const delta={ArrowUp:[0,-6],ArrowDown:[0,6],ArrowLeft:[-6,0],ArrowRight:[6,0]}[e.key]
  if(!delta)return
  e.preventDefault()
  reposition(offsetX+delta[0],offsetY+delta[1])
}
function setPhoto(image){
  photo=image
  zoom.value=100
  offsetX=offsetY=0
  $('#adjust').hidden=!photo
  crop.hidden=selected!==5 || !photo
  $('#uploadLabel').textContent=photo?'Cambiar mi foto':'Subir mi foto'
  $('#photoTip').textContent=photo?'Arrastra tu foto en la credencial para centrarla. La foto se queda en tu dispositivo.':defaultTip
}
function clearPhoto(){
  photoInput.value=''
  setPhoto(null)
}
$('#remove').onclick=()=>{clearPhoto();preview()}
photoInput.onchange=async()=>{
  const file=photoInput.files[0]
  if(!file)return
  const img=new Image()
  const src=URL.createObjectURL(file)
  $('#pdf').disabled=true
  try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error()
    img.src=src
    await img.decode()
    if(photoInput.files[0]!==file)return
    setPhoto(img)
    await preview()
    if(selected===5)$('#preview').scrollIntoView({block:'nearest'})
  }catch{
    if(photoInput.files[0]!==file)return
    photoInput.value=''
    status.textContent='Prueba con otra foto en JPG, PNG o WebP.'
  }finally{
    URL.revokeObjectURL(src)
    if(!photoInput.files.length || photoInput.files[0]===file)$('#pdf').disabled=false
  }
}

async function download(bonus){
  const label=name()
  if(!/^[\p{L}\p{M} .’'-]+$/u.test(label)||(label.match(/\p{L}/gu)||[]).length<2){
    status.textContent='Escribe tu nombre con al menos dos letras, sin números.'
    field.focus()
    return
  }
  const controls=editor.querySelectorAll('button,input,select')
  controls.forEach(el=>el.disabled=true)
  status.textContent='Preparando tu archivo…'
  try{
    const work=document.createElement('canvas')
    let file
    if(bonus){
      if(!demo && !images[6])throw new Error('No disponible')
      await wallpaper(work,label,images[6])
      file=await new Promise(resolve=>work.toBlob(resolve))
    }else{
      const pdf=await PDFLib.PDFDocument.create()
      pdf.setTitle('ADN Rojiblanco · '+products[selected])
      const size=selected===5 ? [85.6*72/25.4,54*72/25.4] : [720,480]
      for(const id of selected===4?[0,1,2,3]:[selected]){
        await draw(work,id,label,demo?1200:3000)
        const jpg=await pdf.embedJpg(work.toDataURL('image/jpeg',.96))
        pdf.addPage(size).drawImage(jpg,{x:0,y:0,width:size[0],height:size[1]})
      }
      file=new Blob([await pdf.save()],{type:'application/pdf'})
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file)
    a.download=(demo?'Muestra-':'')+(bonus?'Fondo-Rojiblanco.png':products[selected]+'-'+serial+'.pdf')
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    status.textContent='Revisa las descargas de tu navegador.'
  }catch{
    status.textContent='No pudimos descargar el archivo. Inténtalo de nuevo.'
  }finally{
    controls.forEach(el=>el.disabled=false)
  }
}
field.oninput=preview
model.onchange=preview
custom.onsubmit=e=>{e.preventDefault();download(false)}
$('#bonus').onclick=()=>download(true)
$('#again').onclick=()=>{
  if(demo){window.location.href='/'+window.location.search;return}
  revision++
  images={}
  granted=[]
  cardBase=null
  clearArtwork()
  clearPhoto()
  canvas.width=canvas.width
  editor.hidden=true
  access.hidden=false
  $('#verify .message').textContent=''
  $('#transaction').value=''
  $('#transaction').focus()
}
if(demo){
  $('#again').textContent='Volver al test'
  const index=[0,1,2,3].includes(quiz.model)?quiz.model:3
  openEditor({products:params.has('solo')?[index]:[index,4,5],images:{}})
  if(params.get('ver')==='credencial')choose(5)
}

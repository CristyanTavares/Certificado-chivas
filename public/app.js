import { certificate, models, certificateDate, editionYear } from './certificate.js'
import { questions } from './content.js'
import { campaign } from './campaign.js'
import { penalty, shoot } from './penalty.js'

const app = document.querySelector('#app')
const modal = document.querySelector('#modal')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const key = 'adn-rojiblanco-v1'
const isDemo = () => !campaign.checkout
const labels = ['', 'Pregunta 1 de 3','Pregunta 2 de 3','Pregunta 3 de 3','Tu resultado','Elige tu modelo','Tu oferta']
const discount = Math.round(100*(1-campaign.offer/campaign.regular))
const money = price => '$'+price.toLocaleString('es-MX')+' MXN'
const icon = {
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q3 4 0 8m3-11q6 7 0 14"/>',
  silent: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 1 5 5m0-5-5 5"/>'
}
function svg(id) {
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[id]}</svg>`
}
function emptyState() {
  return {step:0, answers:[], name:'', model:null, redeemed:0,
    serial:'RJ-'+String(crypto.getRandomValues(new Uint32Array(1))[0]).padStart(10,'0')}
}
let state = emptyState()
try { Object.assign(state, JSON.parse(sessionStorage.getItem(key))) } catch {}
function save() {
  try { sessionStorage.setItem(key, JSON.stringify(state)) } catch {}
}
const selected = () => state.answers.map((id,i) => questions[i].options[id])
const crest = '<img class="crest" src="assets/escudo.svg" alt="Club Deportivo Guadalajara">'
const arrow = svg('next')
// Un solo audio fuera de #app para conservar la posición entre preguntas.
const anthem = new Audio()
anthem.preload = 'auto'
anthem.loop = true
anthem.volume = 0.7
anthem.src = campaign.anthem
let userPausedSound = false
let anthemUnlocked = false
const unlockEvents = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown']

function removeUnlock() {
  for (const type of unlockEvents) {
    window.removeEventListener(type, unlockAnthem, true)
  }
}
function addUnlock() {
  for (const type of unlockEvents) {
    window.addEventListener(type, unlockAnthem, {capture: true, passive: true})
  }
}
function markUnlocked() {
  anthemUnlocked = true
  removeUnlock()
  syncSound()
}
function soundButton(home=false) {
  const playing = !anthem.paused
  const label = playing ? 'Pausar el himno de Chivas' : 'Escuchar el himno de Chivas'
  return `<button class="square${home?' sound-home':''}" data-action="sound" aria-label="${label}" title="${label}" aria-pressed="${playing}">${svg(playing?'sound':'silent')}</button>`
}
function syncSound() {
  const button = app.querySelector('[data-action="sound"]')
  if (!button) return
  const playing = !anthem.paused
  const label = playing ? 'Pausar el himno de Chivas' : 'Escuchar el himno de Chivas'
  button.innerHTML = svg(playing?'sound':'silent')
  button.title = label
  button.setAttribute('aria-label',label)
  button.setAttribute('aria-pressed',playing)
}
anthem.addEventListener('play', syncSound)
anthem.addEventListener('playing', markUnlocked)
anthem.addEventListener('pause', syncSound)

function unlockAnthem(event) {
  if (userPausedSound || anthemUnlocked) return removeUnlock()
  if (event.target?.closest?.('[data-action="sound"]')) return
  anthem.volume = 0.7
  anthem.play().then(markUnlocked).catch(() => syncSound())
}
function startAnthem() {
  if (userPausedSound || anthemUnlocked) return
  addUnlock()
  anthem.volume = 0.7
  anthem.play().then(markUnlocked).catch(() => syncSound())
}
async function toggleSound() {
  removeUnlock()
  if (!anthem.paused) {
    userPausedSound = true
    return anthem.pause()
  }
  userPausedSound = false
  anthem.volume = 0.7
  try {
    await anthem.play()
    markUnlocked()
  } catch (error) {
    if (error.name==='AbortError') return
    anthem.pause()
    syncSound()
    const notice = document.createElement('p')
    notice.className='sound-notice'
    notice.setAttribute('role','status')
    notice.textContent='No se pudo reproducir el himno. Inténtalo de nuevo.'
    document.body.append(notice)
    setTimeout(()=>notice.remove(),3500)
  }
}
function celebrate() {
  if (reduced.matches) return
  const host = modal.open ? modal : document.body
  for (let i=0;i<55;i++) {
    const bit = document.createElement('i')
    bit.className = 'confetti'
    bit.style.background = ['#f83d4c','#ffda66','#fff'][i%3]
    bit.style.left = Math.random()*100+'%'
    host.append(bit)
    bit.animate([{transform:'translateY(0)'},{transform:`translate(${Math.random()*180-90}px,105vh) rotate(700deg)`}],
      {duration:1500+Math.random()*1400,delay:Math.random()*400,fill:'both'}).finished.then(()=>bit.remove())
  }
}
function landing() {
  return `<section class="landing">
    ${soundButton(true)}
    ${crest}
    <div class="edition"><span>Edición conmemorativa ${editionYear}</span></div>
    <h1><span>ADN</span> <strong>ROJIBLANCO</strong></h1>
    <p class="motto">Chivas es más que mi equipo.<br>Es parte de quien soy.</p>
    <div class="fan" role="img" aria-label="Certificados personalizados de Chivahermano">
      ${[1,2,0].map(i => `<img src="assets/cover${i}.webp" class="card c${i}" alt="" width="960" height="640">`).join('')}
    </div>
    <p class="intro">Responde 3 preguntas rápidas, descubre tu <b>ADN Rojiblanco</b> y mira tu certificado exclusivo de Chivahermano con tu nombre.</p>
    <button class="primary start" data-action="start">Hacer el test gratis ${arrow}</button>
    <small class="time">${svg('clock')} 3 preguntas <span>•</span> Menos de 1 minuto</small>
  </section>`
}
function header() {
  return `<header>
    <button class="square" data-action="back" aria-label="Volver">${svg('back')}</button>
    <div class="progress"><b>${labels[state.step]}</b>
    <div class="track" role="progressbar" aria-label="Avance" aria-valuenow="${state.step}" aria-valuemax="6"><i style="width:${100*state.step/6}%"></i></div></div>
    ${soundButton()}
  </header>`
}
function question() {
  const q = questions[state.step-1]
  return `<section class="question">
    ${q.image?`<img src="assets/${q.image}.webp" class="photo" alt="">`:crest}
    <h2>${q.title}</h2>
    <p class="subtitle">${q.subtitle}</p>
    <div class="answers">${q.options.map(([emoji,text],i)=>`
      <button class="answer ${state.answers[state.step-1]===i?'chosen':''}" data-answer="${i}">
        <span aria-hidden="true">${emoji}</span>${text}<i>${svg('check')}</i>
      </button>`).join('')}
    </div></section>`
}
function result() {
  const a = selected()
  return `<section class="result">
    ${crest}
    <h2>Chivahermano <em>${a[0][4]}</em></h2>
    <p class="profile">${a[0][3]} ${a[1][3]}<br>Tu lema es “${a[2][1]}”</p>
    <ul class="attributes">${a.map((answer,i)=>`<li><span aria-hidden="true">${answer[0]}</span><small>${questions[i].attribute}</small>${answer[2]}</li>`).join('')}</ul>
    <form id="customize" novalidate>
      <div class="name-box">
        <label for="name">¿Qué nombre quieres en tu certificado?</label>
        <input id="name" maxlength="50" autocomplete="name" autocapitalize="words" placeholder="Escribe tu nombre completo" aria-describedby="error">
        <p id="error" role="alert"></p>
        <small>Elige entre 4 modelos exclusivos en el siguiente paso.</small>
      </div>
      <button class="primary">Personalizar mi certificado ${arrow}</button>
    </form></section>`
}
function preview(i) {
  return `<canvas width="900" height="600" data-model="${i}" aria-label="Muestra con marca de agua de ${models[i][0]}"></canvas>`
}
function gallery() {
  const recommended = [0,2,1,3][state.answers[0]]
  return `<section class="gallery">
    <h2>Una pasión. Cuatro formas de hacerla eterna.</h2>
    <p class="subtitle">Elige el modelo que más va contigo. Toca la lupa para verlo de cerca.</p>
    <div class="models">${models.map(([title,desc],i)=>`
      <div class="model">
        ${recommended===i?'<span class="tag">Ideal para ti</span>':''}
        <button data-select="${i}" aria-pressed="${state.model===i}">
          ${preview(i)}<span class="details"><span><b>${title}</b><small>${desc}</small></span><i>${svg('check')}</i></span>
        </button>
        <button data-zoom="${i}" class="square" aria-label="Ampliar ${title}">${svg('zoom')}</button>
      </div>`).join('')}
    </div>
    <div class="sticky"><button data-action="continue" class="primary"></button></div></section>`
}
function updateChoice() {
  const button = app.querySelector('[data-action="continue"]')
  button.disabled = state.model===null
  button.innerHTML = button.disabled?'Elige un modelo': 'Continuar con '+models[state.model][0]+' '+arrow
  app.querySelectorAll('[data-select]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.select)===state.model))
}
function drawPreviews(host) {
  for (const canvas of host.querySelectorAll('canvas[data-model]')) {
    certificate(canvas,Number(canvas.dataset.model),state.name,state.serial,certificateDate(true),host===modal?2100:1200)
      .catch(()=>{ canvas.replaceWith('No se pudo cargar el certificado. Recarga la página para volver a intentarlo.') })
  }
}
function openModal(content, type) {
  modal.className = type
  modal.innerHTML = content
  modal.setAttribute('aria-labelledby','modal-title')
  if(!modal.open) modal.showModal()
  modal.querySelector('button')?.focus({preventScroll:true})
  drawPreviews(modal)
}
function zoom(i) {
  openModal(`<button class="square close" data-action="close" aria-label="Cerrar">${svg('close')}</button>
    <h2 id="modal-title">${models[i][0]}</h2>${preview(i)}
    <button class="primary" data-accept="${i}">Continuar con este modelo ${arrow}</button>
    <button class="link" data-action="close">Ver otros modelos</button>`,'zoom')
}
function prize() {
  openModal(`<div class="prize">
    <h2 id="modal-title">¡GOLAZO!</h2>
    <p>Ganaste un premio por tu penal</p>
    <ul><li>🏷️ <span>${discount}% de descuento<small>En tu certificado personalizado</small></span></li>
      <li>🎁 <span>Bono sorpresa<small>Descúbrelo al recibir tu certificado</small></span></li></ul>
    <button class="primary" data-action="redeem">Canjear mi premio ${arrow}</button>
  </div>`,'game')
  celebrate()
}
const remaining = () => state.redeemed+17*60000-Date.now()
function offer() {
  const raffle = campaign.giveaway
  return `<section class="offer">
    ${preview(state.model)}
    <h2>¡Felicidades, Chivahermano!<em>Así se verá tu certificado</em></h2>
    <div class="price">
      <div>De <s>${money(campaign.regular)}</s> a solo</div>
      <strong>${money(campaign.offer)}</strong>
      <b>${discount}% de descuento · Pago único</b>
    </div>
    ${isDemo()?'<div class="timer"></div>':''}
    <div class="benefits">
      <h3>¿Qué incluye?</h3>
      <ul><li>Certificado en PDF sin marca de agua.</li>
      <li>Tu compra incluye los cuatro modelos. Al volver en esta pestaña, verás primero el que elegiste.</li>
      <li>Folio conmemorativo individual.</li>
      <li class="bonus">Un bono sorpresa por tu gol.</li></ul>
      ${raffle?`<h3>${raffle.title}</h3><ul>${raffle.prizes.map(item=>'<li>'+item+'</li>').join('')}</ul>
        <a href="${raffle.rules}" target="_blank" rel="noopener">Ver bases del sorteo</a>`:''}
    </div>
    <button class="primary" data-action="checkout">${isDemo()?'Ver mi certificado':'Ir al pago'} ${arrow}</button>
    <small>${isDemo()?'Demostración · Sin cargos ni pagos reales':'Pago seguro · Entrega digital'}</small>
    <button class="link" data-action="back">Elegir otro modelo</button>
    <footer>Producto digital conmemorativo e independiente, sin afiliación oficial con el Club Deportivo Guadalajara.</footer>
    <button class="link" data-action="reset">Volver a hacer el test</button>
  </section>`
}
function tick() {
  const container = app.querySelector('.timer')
  const ms = remaining()
  const extra = ms <= 5*60000
  const seconds = Math.ceil((extra?ms:ms-5*60000)/1000)
  const pad = x=>String(x).padStart(2,'0')
  container.innerHTML = ms>0 ? `<b>🎁 ${extra?'¡Tienes 5 minutos extra!':'Ganaste un bono sorpresa'}</b>
    Tu bono vence en <strong>${pad(Math.floor(seconds/60))}:${pad(seconds%60)}</strong>`:
    'Terminó el tiempo del bono. Tu descuento sigue vigente.'
  app.querySelector('.bonus').hidden = ms<=0
}
let redirecting = false
function redirectWithParams(target) {
  const url = new URL(target, window.location.href)
  const params = new URLSearchParams(window.location.search)
  for (const [param, value] of params) {
    if (!url.searchParams.has(param)) url.searchParams.append(param, value)
  }
  window.location.href = url.toString()
}
function trackInitiateCheckout() {
  if (typeof window.fbq !== 'function') return false
  try {
    window.fbq('track', 'InitiateCheckout', {
      value: campaign.offer,
      currency: 'MXN',
      content_name: models[state.model]?.[0] || 'Certificado ADN Rojiblanco',
      content_type: 'product',
      num_items: 1
    })
    return true
  } catch {
    return false
  }
}
function checkout(button) {
  if (redirecting) return
  if(isDemo()) {
    redirecting = true
    redirectWithParams('/descarga/?demo=1&solo=1')
    return
  }
  try {
    const url = new URL(campaign.checkout)
    if (url.protocol!=='https:') throw new Error()
    redirecting = true
    if (button) button.disabled = true
    const target = url.toString()
    if (trackInitiateCheckout()) {
      setTimeout(() => redirectWithParams(target), 300)
    } else {
      redirectWithParams(target)
    }
  } catch {
    redirecting = false
    if (button) button.disabled = false
    openModal('<h2 id="modal-title">No se pudo abrir el pago</h2><button class="link" data-action="close">Volver a intentarlo</button>','error')
  }
}
window.addEventListener('pageshow', () => {
  redirecting = false
  const button = app.querySelector('[data-action="checkout"]')
  if (button) button.disabled = false
})
let interval
let pending
function render() {
  clearInterval(interval)
  clearTimeout(pending)
  if (modal.open) modal.close()
  const step = state.step
  document.body.classList.toggle('home',step===0)
  app.innerHTML=step===0 ? landing() : header() + (step<4?question():step===4?result():step===5?gallery():offer())
  if (step===4) app.querySelector('input').value = state.name
  if (step===5) updateChoice()
  if (step===6) {
    if(!state.redeemed) openModal(penalty(),'game')
    else if(isDemo()) {
      tick()
      interval = setInterval(tick,1000)
    }
  }
  drawPreviews(app)
  window.scrollTo(0,0)
  if (!modal.open) {
    const title = app.querySelector('h1,h2')
    title.tabIndex=-1
    title.focus({preventScroll:true})
  }
}
function go(step) {
  state.step=step
  save()
  render()
}
function transition(step) {
  if (reduced.matches) return go(step)
  if (modal.open) modal.close()
  const revealing = step===4
  const phrases = revealing ? selected().map((a,i)=>questions[i].attribute+' · '+a[2]) :
    ['Personalizando tu certificado…','Registrando tu ADN rojiblanco…','Preparando tu sorpresa…']
  app.innerHTML = `<section class="loading" role="status">
    ${revealing?`<div class="clip">${crest}<video muted playsinline loop autoplay aria-label="Javier Hernández, Chicharito, con la camiseta de Chivas"></video></div>
      <a class="credit" href="https://tenor.com/view/dealwithit-chicharito-soccer-mexico-gif-5537903" target="_blank" rel="noopener">Chicharito · Tenor</a>`:`<div class="ring">${crest}</div>`}
    <h2>${revealing?'Descubriendo tu ADN rojiblanco':'Preparando tu certificado'}</h2>
    <p></p></section>`
  window.scrollTo(0,0)
  if(revealing){
    const clip=app.querySelector('video')
    clip.muted=true
    clip.onplaying=()=>clip.classList.add('playing')
    clip.onerror=()=>{app.querySelector('.credit')?.remove()}
    clip.src=campaign.video
    clip.play().catch(()=>{})
  }
  app.querySelector('p').textContent=phrases[0]
  let i=0
  interval = setInterval(()=>{
    if (++i<phrases.length) app.querySelector('p').textContent=phrases[i]
    else { go(step); if(revealing) celebrate() }
  },revealing?1350:800)
}
function answer(button) {
  const index = state.step-1
  const id = Number(button.dataset.answer)
  app.querySelectorAll('.answer').forEach(b=>{
    b.disabled = true
    b.classList.toggle('chosen',b===button)
  })
  app.querySelector('.progress b').textContent='✓ '+questions[index].options[id][2]
  state.answers[index]=id
  pending=setTimeout(()=>index===2?transition(4):go(state.step+1),reduced.matches?0:460)
}
app.addEventListener('submit',e=>{
  e.preventDefault()
  const input = app.querySelector('#name')
  const name = input.value.normalize('NFC').trim().replace(/\s+/g,' ')
  if (!/^[\p{L}\p{M} .’'-]+$/u.test(name) || (name.match(/\p{L}/gu)||[]).length<2) {
    input.setAttribute('aria-invalid','true')
    app.querySelector('#error').textContent='Usa al menos dos letras, sin números ni símbolos especiales.'
    input.focus()
    return
  }
  state.name=name
  go(5)
})
app.addEventListener('input', e=>{
  if(e.target.id!=='name') return
  app.querySelector('#error').textContent=''
  e.target.removeAttribute('aria-invalid')
  state.name=e.target.value
  save()
})
modal.addEventListener('cancel',e=>{
  if(modal.classList.contains('game')) {
    e.preventDefault()
    go(5)
  }
})
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button || button.disabled) return
  const data=button.dataset
  if ('answer' in data) return answer(button)
  if ('select' in data) {
    state.model=Number(data.select)
    save()
    updateChoice()
  }
  if ('zoom' in data) return zoom(Number(data.zoom))
  if ('accept' in data) {
    state.model=Number(data.accept)
    save()
    return transition(6)
  }
  if ('kick' in data) {
    shoot(modal.querySelector('.pitch'),Number(data.kick))
    modal.querySelector('[role=status]').textContent='¡Gooooool!'
    pending = setTimeout(prize,reduced.matches?0:1300)
  }
  switch(data.action) {
    case 'start': go(1); break
    case 'back': go(state.step-1); break
    case 'sound': toggleSound(); break
    case 'continue': transition(6); break
    case 'close': modal.close(); break
    case 'redeem':
      state.redeemed=Date.now()
      go(6)
      app.querySelector('.price').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
      break
    case 'checkout': checkout(button); break
    case 'reset': userPausedSound=true; removeUnlock(); anthem.pause(); anthem.currentTime=0; state=emptyState(); go(0); break
  }
})
render()
startAnthem()

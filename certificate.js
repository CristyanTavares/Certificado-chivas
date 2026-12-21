export const models = [
  ['Clásico', 'Elegancia y tradición.', 'CHIVAHERMANO'],
  ['Rebaño Sagrado', 'El orgullo de ser de Chivas.', 'REBAÑO SAGRADO'],
  ['Pasión eterna', 'De generación en generación.', 'PASIÓN ETERNA'],
  ['De corazón', 'En las buenas y en las malas.', 'CHIVA DE CORAZÓN']
]

const images = new Map()
function load(path) {
  if (!images.has(path)) {
    const img = new Image()
    img.src = 'assets/' + path
    images.set(path, img.decode().then(() => img))
  }
  return images.get(path)
}

function medal(ctx, x, y) {
  ctx.save()
  ctx.translate(x, y)
  const gold = ctx.createLinearGradient(-43, -47, 44, 45)
  ;['#9c530c','#ffd467','#fff2ae','#b57314','#fad86a','#9a570b'].forEach((color,i) => gold.addColorStop(i/5,color))
  ctx.fillStyle = gold
  ctx.strokeStyle = '#995110'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (let i=0; i<96; i++) {
    const r = i%2 ? 49 : 54
    ctx.lineTo(r*Math.cos(i*Math.PI/48), r*Math.sin(i*Math.PI/48))
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  for (const r of [44,40,32]) {
    ctx.beginPath()
    ctx.arc(0,0,r,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.fillStyle = '#803908'
  ctx.font = '900 46px serif'
  ctx.fillText('★', 0,16)
  ctx.restore()
}

export async function certificate(canvas, index, name, serial, date, width = 1200) {
  const [paper, crest, mascot] = await Promise.all([
    load('diploma'+index+'.webp'), load('escudo.svg'), index===3 ? load('mascota.webp') : null,
    document.fonts.load('900 48px Cinzel'),
    document.fonts.load('400 40px Allura'), document.fonts.load('800 20px Montserrat')
  ])
  canvas.width = width
  canvas.height = Math.round(width * 2/3)
  const c = canvas.getContext('2d')
  c.scale(width/900,width/900)
  c.drawImage(paper,0,0,900,600)
  // En De corazón, reservar la columna izquierda para la mascota.
  if (mascot) {
    c.drawImage(mascot,21,66,316,474)
    c.translate(82,0)
  }
  c.textAlign = 'center'
  const dark = index === 1 || index === 2
  const ink = dark ? '#fff4cd' : '#081932'
  const red = dark ? '#ffdb79' : '#a10b20'
  const gilt = dark ? '#efc358' : '#966219'
  function text(str, x, y, font, color=ink, max=648) {
    c.font = font
    c.fillStyle = color
    c.fillText(str,x,y,max)
  }
  function rule(x,y,w) {
    c.fillStyle = gilt
    c.fillRect(x-w/2,y,w,2)
  }
  const centered = index===0 || index===3
  if (centered) {
    c.drawImage(crest,399,31,102,132)
    for(const side of [-1,1]){
      text('★  ★  ★',450+side*145,114,'900 23px serif',gilt)
      rule(450+side*150,130,124)
    }
  } else {
    for (const x of [198,702]) {
      c.drawImage(crest,x-52,72,104,135)
    }
    text('★  ★  ★',450,110,'900 29px serif',gilt)
    text('ADN ROJIBLANCO',450,147,'900 26px Cinzel',gilt)
  }
  text('C E R T I F I C A D O   D E',450,198,'800 26px Montserrat',ink,360)
  text(models[index][2],450,268,mascot?'900 58px Cinzel':'900 69px Cinzel',red,mascot?486:648)
  c.fillStyle = dark ? '#f7ce76' : '#101f39'
  c.beginPath()
  ;[[242,280],[658,280],[642,301],[658,322],[242,322],[258,301]].forEach(([x,y])=>c.lineTo(x,y))
  c.fill()
  text(['★   DE CORAZÓN   ★','★   CHIVAHERMANO   ★','★   CHIVAHERMANO   ★','★   DESDE 1906   ★'][index],450,310,'800 25px Montserrat',dark?'#351502':'#ffe09a',360)
  const display = name || 'TU NOMBRE AQUÍ'
  c.font = '900 50px Cinzel'
  const length = c.measureText(display).width
  const nameWidth = mascot ? 464 : 600
  if (length > (mascot ? 705 : 910) && display.includes(' ')) {
    const spaces = Array.from(display.matchAll(/ /g), m => m.index)
    const middle = spaces.reduce((a,b) => Math.abs(a-display.length/2)<Math.abs(b-display.length/2)?a:b)
    text('Se otorga con orgullo a',450,352,'400 34px Allura')
    text(display.slice(0,middle),450,388,'900 34px Cinzel',ink,nameWidth-10)
    text(display.slice(middle+1),450,424,'900 34px Cinzel',ink,nameWidth-10)
  } else {
    text('Se otorga con orgullo a',450,363,'400 44px Allura')
    text(display,450,420,length>nameWidth+100?'900 40px Cinzel':'900 50px Cinzel',ink,nameWidth)
  }
  rule(450,433,mascot?448:550)
  const y = index===1 ? 472 : 496
  if (index===2) {
    c.fillStyle='#570512e6'
    c.fillRect(194,467,512,68)
  }
  const offset = mascot ? 139 : 158
  const lineWidth = mascot ? 138 : 156
  text(date,450-offset,y,'800 17px Montserrat')
  text('Nº '+serial,450+offset,y,'800 17px Montserrat',ink,mascot?138:648)
  rule(450-offset,y+9,lineWidth)
  rule(450+offset,y+9,lineWidth)
  text('GUADALAJARA',450-offset,y+29,'800 13px Montserrat')
  text('EDICIÓN 2026',450+offset,y+29,'800 13px Montserrat')
  medal(c,450,index===1?492:517)
}

export async function wallpaper(canvas,name) {
  const [stadium,crest] = await Promise.all([load('vertical.webp'), load('escudo.svg'),
    document.fonts.load('400 100px Anton')])
  canvas.width=1080
  canvas.height=1920
  const c=canvas.getContext('2d')
  c.drawImage(stadium,0,0,1080,1920)
  c.fillStyle='#18011866'
  c.fillRect(0,0,1080,1920)
  c.drawImage(crest,364,562,352,456)
  c.textAlign='center'
  c.fillStyle='#ffda77'
  c.font='400 114px Anton'
  c.fillText('ADN ROJIBLANCO',540,1190)
  c.fillStyle='white'
  c.font='800 52px Montserrat'
  c.fillText(name.toLocaleUpperCase('es-MX'),540,1290,945)
}

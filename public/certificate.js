export const editionYear = 2027

export function certificateDate(sample = false) {
  const today = new Date().toLocaleDateString('es-MX', {
    timeZone:'America/Mexico_City', day:'2-digit', month:'2-digit', year:'numeric'
  })
  if (!sample) return today
  return today.replace(/\d{4}$/, String(editionYear)).replace('29/02/2027','28/02/2027')
}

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
    img.src = path.startsWith('data:image/webp;base64,') ? path : new URL('assets/' + path,import.meta.url).href
    images.set(path, img.decode().then(() => img))
  }
  return images.get(path)
}

export async function certificate(canvas, index, name, serial, date, width = 1200, artwork = null) {
  // La marca ya forma parte de la imagen pública, incluso al descargar el PNG.
  const [paper] = await Promise.all([
    load(artwork || 'diploma'+index+'.webp'), document.fonts.load('900 48px Cinzel'),
    document.fonts.load('400 40px Allura'), document.fonts.load('800 20px Montserrat')
  ])
  canvas.width = width
  canvas.height = Math.round(width * 2/3)
  const c = canvas.getContext('2d')
  c.scale(width/900,width/900)
  c.drawImage(paper,0,0,900,600)
  const mascot = index===3
  if (mascot) c.translate(82,0)
  c.textAlign = 'center'
  const ink = index===1 || index===2 ? '#fff4cd' : '#081932'
  function text(str, x, y, font, color=ink, max=648) {
    c.font = font
    c.fillStyle = color
    c.fillText(str,x,y,max)
  }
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
  const y = index===1 ? 472 : 496
  const offset = mascot ? 139 : 158
  text(date,450-offset,y,'800 17px Montserrat')
  text('Nº '+serial,450+offset,y,'800 17px Montserrat',ink,mascot?138:648)
}

export async function wallpaper(canvas,name,artwork = null) {
  const [paper] = await Promise.all([load(artwork || 'fondo-muestra.webp'),document.fonts.load('800 52px Montserrat')])
  canvas.width=1080
  canvas.height=1920
  const c=canvas.getContext('2d')
  c.drawImage(paper,0,0,1080,1920)
  c.textAlign='center'
  c.fillStyle='white'
  c.font='800 52px Montserrat'
  c.fillText(name.toLocaleUpperCase('es-MX'),540,1290,945)
}

export function clearArtwork() { images.clear() }

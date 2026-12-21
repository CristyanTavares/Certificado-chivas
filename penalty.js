const targets = ['Arriba a la izquierda','Arriba al centro','Arriba a la derecha',
  'Abajo a la izquierda','Abajo al centro','Abajo a la derecha']

// Dibujo original del portero y la portería. Las seis zonas dan el mismo premio.
export function penalty() {
  return `<div class="penalty-box">
    <h2 id="modal-title">¡Métele un gol a tu rival y <em>gana un premio!</em></h2>
    <div class="pitch">
      <div class="goal"></div>
      <svg aria-hidden="true" class="keeper" viewBox="0 0 120 132">
        <g stroke="#14233c" stroke-linecap="round" stroke-linejoin="round">
          <path d="M50 83 40 99 35 122m35-39 10 16 5 23" stroke="white" stroke-width="12"/>
          <path d="M35 124h-9m59 0h9" stroke-width="10"/>
          <path d="M44 43 23 55 10 33m66 10 21 12 13-22" stroke-width="15" stroke="#ffe139"/>
          <path d="M9 32 6 26m105 6 3-6" stroke-width="12" stroke="white"/>
          <path fill="#ffda22" stroke-width="2" d="M39 41 60 35 81 41 77 78H43Z"/>
          <path fill="#172952" d="M42 74H78L86 92 68 96 60 85 52 96 34 92Z"/>
          <circle fill="#bc7044" cx="60" cy="23" r="16"/>
          <path d="M44 23Q38 -1 60 3 82 -1 76 23L68 13 54 16 50 13Z" fill="#152137"/>
          <path d="M54 22v2m12-2v2m-9 7q3-2 6 0" stroke-width="3"/>
        </g>
        <text x="60" y="65" font-family="sans-serif" font-weight="900" font-size="24" text-anchor="middle" fill="#152137">1</text>
      </svg>
      <div class="ball" aria-hidden="true">⚽</div>
      ${targets.map((label,i)=>`<button class="target" data-kick="${i}" aria-label="${label}" style="left:${22+i%3*28}%;top:${i<3?22:56}%"></button>`).join('')}
    </div>
    <p role="status">Elige uno de los seis puntos y tira el penal.</p>
    <button class="link" data-action="back">Volver a los modelos</button></div>`
}

export function shoot(pitch,index) {
  const ball = pitch.querySelector('.ball')
  const target = pitch.querySelectorAll('.target')[index]
  const keeper = pitch.querySelector('.keeper')
  const direction = index%3===2 ? -1 : 1
  // Compartir las coordenadas porcentuales del blanco incluso si cambia el tamaño del campo.
  ball.style.left = target.style.left
  ball.style.top = target.style.top
  pitch.classList.add('shoot')
  pitch.querySelectorAll('button').forEach(button => button.disabled=true)
  keeper.style.transform = `translateX(${direction*68}%) rotate(${direction*64}deg)`
}

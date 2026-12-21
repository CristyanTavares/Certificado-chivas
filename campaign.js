// Precios de muestra, en MXN. El checkout debe validar el importe en el servidor.
export const campaign = {
  regular: 98,
  offer: 49,
  // Opcional: URL HTTPS del checkout y ruta del servidor que registra el pedido.
  checkout: '',
  orders: '',
  // Activar únicamente con condiciones publicadas y premios confirmados.
  giveaway: null // { title: '...', prizes: ['...', '...'], rules: 'https://...' }
}

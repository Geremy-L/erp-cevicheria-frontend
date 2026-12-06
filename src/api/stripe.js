import api from './axios'

export const getStripeConfig = () => api.get('/stripe/config')
export const crearPaymentIntent = (pedidoId, total) =>
  api.post('/stripe/crear-payment-intent', { pedidoId, total })
export const confirmarPago = (data) => api.post('/stripe/confirmar-pago', data)
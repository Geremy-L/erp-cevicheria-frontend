import api from './axios'

export const getPedidos = () => api.get('/pedidos')
export const getPedidosPorEstado = (estado) => api.get(`/pedidos/estado/${estado}`)
export const getPedidoPorId = (id) => api.get(`/pedidos/${id}`)
export const crearPedido = (data) => api.post('/pedidos', data)
export const cambiarEstadoPedido = (id, estado) => api.patch(`/pedidos/${id}/estado?estado=${estado}`)
export const agregarDetallePedido = (pedidoId, data) => api.post(`/pedidos/${pedidoId}/detalles`, data)
export const eliminarDetallePedido = (pedidoId, detalleId) => api.delete(`/pedidos/${pedidoId}/detalles/${detalleId}`)
export const eliminarPedido = (id) => api.delete(`/pedidos/${id}`)
import api from './axios'

export const getPedidos = () => api.get('/pedidos')
export const getProductos = () => api.get('/productos')
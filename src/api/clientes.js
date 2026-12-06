import api from './axios'

export const getClientes = () => api.get('/clientes')
export const buscarClientes = (nombre) => api.get(`/clientes/buscar?nombre=${nombre}`)
export const crearCliente = (data) => api.post('/clientes', data)
export const actualizarCliente = (id, data) => api.put(`/clientes/${id}`, data)
export const eliminarCliente = (id) => api.delete(`/clientes/${id}`)
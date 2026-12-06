import api from './axios'

export const getMesas = () => api.get('/mesas')
export const crearMesa = (data) => api.post('/mesas', data)
export const actualizarMesa = (id, data) => api.put(`/mesas/${id}`, data)
export const eliminarMesa = (id) => api.delete(`/mesas/${id}`)
export const cambiarEstadoMesa = (id, estado) => api.patch(`/mesas/${id}/estado?estado=${estado}`)
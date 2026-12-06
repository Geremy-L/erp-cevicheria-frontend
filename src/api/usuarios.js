import api from './axios'

export const getUsuarios = () => api.get('/usuarios')
export const crearUsuario = (data) => api.post('/usuarios', data)
export const actualizarUsuario = (id, data) => api.put(`/usuarios/${id}`, data)
export const eliminarUsuario = (id) => api.delete(`/usuarios/${id}`)
import axios from 'axios'

const API = 'http://localhost:8080'

export const login = async (nombreUsuario, password) => {
  const response = await axios.post(`${API}/auth/login`, {
    nombreUsuario,
    password
  })
  return response.data
}
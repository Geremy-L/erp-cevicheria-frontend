import { Navigate } from 'react-router-dom'

function RutaProtegida({ children, rol }) {
  const token = localStorage.getItem('token')
  const rolUsuario = localStorage.getItem('rol')

  if (!token) return <Navigate to="/login" />
  if (rol && rolUsuario !== rol) return <Navigate to="/login" />

  return children
}

export default RutaProtegida
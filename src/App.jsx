import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import RutaProtegida from './routes/RutaProtegida'
import DashboardAdmin from './pages/admin/DashboardAdmin'
import DashboardMozo from './pages/mozo/DashboardMozo'
import DashboardCocina from './pages/cocina/DashboardCocina'
import DashboardCajero from './pages/cajero/DashboardCajero'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin" element={
          <RutaProtegida rol="ADMIN"><DashboardAdmin /></RutaProtegida>
        }/>
        <Route path="/mozo" element={
          <RutaProtegida rol="MOZO"><DashboardMozo /></RutaProtegida>
        }/>
        <Route path="/cocina" element={
          <RutaProtegida rol="COCINA"><DashboardCocina /></RutaProtegida>
        }/>
        <Route path="/cajero" element={
          <RutaProtegida rol="CAJERO"><DashboardCajero /></RutaProtegida>
        }/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
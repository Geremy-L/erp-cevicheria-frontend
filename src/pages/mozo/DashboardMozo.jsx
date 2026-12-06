import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MesasMozo from './MesasMozo'
import CrearPedido from './CrearPedido'
import PedidosMozo from './PedidosMozo'
import BarraAccesibilidad from '../../components/BarraAccesibilidad'
import { useAccesibilidad } from '../../context/AccesibilidadContext'

function DashboardMozo() {
  const [seccion, setSeccion] = useState('mesas')
  const navigate = useNavigate()
  const nombre = localStorage.getItem('nombre')
  const { tema } = useAccesibilidad()

  const cerrarSesion = () => {
    localStorage.clear()
    navigate('/login')
  }

  const menuItems = [
    { key: 'mesas', icon: '🪑', label: 'Mesas' },
    { key: 'crear', icon: '➕', label: 'Nuevo Pedido' },
    { key: 'pedidos', icon: '📋', label: 'Mis Pedidos' },
  ]

  const renderSeccion = () => {
    switch (seccion) {
      case 'mesas': return <MesasMozo onCrearPedido={() => setSeccion('crear')} />
      case 'crear': return <CrearPedido onPedidoCreado={() => setSeccion('pedidos')} />
      case 'pedidos': return <PedidosMozo />
      default: return <MesasMozo />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: '220px', backgroundColor: tema.sidebar, color: 'white',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '0'
      }}>
        <div>
          {/* ✅ Imagen sidebar */}
          <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400"
              alt="El Rico Piura"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
              position: 'absolute', inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex', flexDirection: 'column',
              justifyContent: 'flex-end', padding: '12px'
            }}>
              <h2 style={{ margin: 0, fontSize: '16px', color: tema.primario }}>🐟 El Rico Piura</h2>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#ddd' }}>Panel Mozo</p>
            </div>
          </div>
          <nav style={{ padding: '8px 0' }}>
            {menuItems.map(item => (
              <div key={item.key}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '12px 20px', cursor: 'pointer', color: 'white',
                  borderRadius: '6px', margin: '2px 8px', fontSize: tema.fontSize,
                  backgroundColor: seccion === item.key ? tema.primario : 'transparent'
                }}
                onClick={() => setSeccion(item.key)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </nav>
        </div>
        <div style={{ padding: '20px', borderTop: `1px solid ${tema.sidebarBorde}` }}>
          <p style={{ color: '#aaa', fontSize: tema.fontSize, marginBottom: '10px' }}>👤 {nombre}</p>
          <button style={{
            width: '100%', padding: '10px', backgroundColor: '#c0392b',
            color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer',
            fontSize: tema.fontSize
          }} onClick={cerrarSesion}>🚪 Cerrar Sesión</button>
        </div>
      </div>

      {/* Contenido */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: tema.fondo }}>
        <BarraAccesibilidad />
        <div style={{ backgroundColor: tema.header, padding: '16px 24px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ margin: 0, color: tema.texto, fontSize: tema.fontSize }}>
            {menuItems.find(m => m.key === seccion)?.icon}{' '}
            {menuItems.find(m => m.key === seccion)?.label}
          </h2>
        </div>
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {renderSeccion()}
        </div>
      </div>
    </div>
  )
}

export default DashboardMozo
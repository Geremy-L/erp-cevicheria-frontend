import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Usuarios from './Usuarios'
import Productos from './Productos'
import Categorias from './Categorias'
import Mesas from './Mesas'
import Pedidos from './Pedidos'
import Reportes from './Reportes'
import BarraAccesibilidad from '../../components/BarraAccesibilidad'
import { useAccesibilidad } from '../../context/AccesibilidadContext'

function DashboardAdmin() {
  const [seccion, setSeccion] = useState('dashboard')
  const navigate = useNavigate()
  const nombre = localStorage.getItem('nombre')
  const { tema } = useAccesibilidad()

  const cerrarSesion = () => {
    localStorage.clear()
    navigate('/login')
  }

  const menuItems = [
    { key: 'dashboard', icon: '📊', label: 'Dashboard' },
    { key: 'usuarios', icon: '👥', label: 'Usuarios' },
    { key: 'productos', icon: '🍽️', label: 'Productos' },
    { key: 'categorias', icon: '📂', label: 'Categorías' },
    { key: 'mesas', icon: '🪑', label: 'Mesas' },
    { key: 'pedidos', icon: '📋', label: 'Pedidos' },
    { key: 'reportes', icon: '📈', label: 'Reportes' },
  ]

  const renderSeccion = () => {
    switch (seccion) {
      case 'usuarios': return <Usuarios />
      case 'productos': return <Productos />
      case 'categorias': return <Categorias />
      case 'mesas': return <Mesas />
      case 'pedidos': return <Pedidos />
      case 'reportes': return <Reportes />
      default: return <ResumenDashboard tema={tema} />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: '230px', backgroundColor: tema.sidebar, color: 'white',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '0'
      }}>
        <div>
          {/* ✅ Imagen en el sidebar */}
          <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
            <img
              src="https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400"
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
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#ddd' }}>Panel Admin</p>
            </div>
          </div>
          <nav style={{ padding: '8px 0' }}>
            {menuItems.map(item => (
              <div
                key={item.key}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '12px 20px', cursor: 'pointer', color: 'white',
                  borderRadius: '6px', margin: '2px 8px',
                  fontSize: tema.fontSize,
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
          }} onClick={cerrarSesion}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: tema.fondo }}>
        <BarraAccesibilidad />
        <div style={{ backgroundColor: tema.header, padding: '16px 24px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ margin: 0, color: tema.texto, fontSize: tema.fontSize }}>
            {menuItems.find(m => m.key === seccion)?.icon}{' '}
            {menuItems.find(m => m.key === seccion)?.label || 'Dashboard'}
          </h2>
        </div>
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {renderSeccion()}
        </div>
      </div>
    </div>
  )
}

function ResumenDashboard({ tema }) {
  const stats = [
    { titulo: 'Bienvenido', valor: 'El Rico Piura', color: tema.primario, icon: '🐟' },
    { titulo: 'Sistema', valor: 'Activo', color: tema.exito, icon: '✅' },
    { titulo: 'Rol', valor: 'Administrador', color: tema.info, icon: '👑' },
    { titulo: 'Estado', valor: 'En línea', color: '#8e44ad', icon: '🟢' },
  ]
  return (
    <div>
      {/* ✅ Banner imagen en el dashboard */}
      <div style={{
        width: '100%', height: '200px', borderRadius: '12px',
        overflow: 'hidden', marginBottom: '24px', position: 'relative'
      }}>
        <img
          src="https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=1200"
          alt="Cevicheria El Rico Piura"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <h2 style={{ color: '#e65c00', fontSize: '28px', margin: 0 }}>🐟 El Rico Piura</h2>
          <p style={{ color: 'white', margin: '8px 0 0', fontSize: '16px' }}>
            Sistema ERP — Panel de Administración
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        {stats.map(s => (
          <div key={s.titulo} style={{
            backgroundColor: tema.tarjeta, borderRadius: '10px', padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex',
            alignItems: 'center', gap: '16px', borderTop: `4px solid ${s.color}`
          }}>
            <div style={{ fontSize: '32px' }}>{s.icon}</div>
            <div>
              <p style={{ margin: 0, color: tema.textoSecundario, fontSize: '13px' }}>{s.titulo}</p>
              <p style={{ margin: '4px 0 0', fontSize: '20px', fontWeight: 'bold', color: s.color }}>{s.valor}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DashboardAdmin
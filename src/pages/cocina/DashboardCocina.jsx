import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPedidos, cambiarEstadoPedido } from '../../api/pedidos'
import BarraAccesibilidad from '../../components/BarraAccesibilidad'
import { useAccesibilidad } from '../../context/AccesibilidadContext'

function DashboardCocina() {
  const [pedidos, setPedidos] = useState([])
  const [mensaje, setMensaje] = useState('')
  const navigate = useNavigate()
  const nombre = localStorage.getItem('nombre')
  const { tema } = useAccesibilidad()

  useEffect(() => {
    cargarPedidos()
    const intervalo = setInterval(cargarPedidos, 20000)
    return () => clearInterval(intervalo)
  }, [])

  const cargarPedidos = async () => {
    try {
      const res = await getPedidos()
      setPedidos(res.data.filter(p =>
        p.estado === 'PENDIENTE' || p.estado === 'EN_PREPARACION'
      ))
    } catch (err) {
      console.error('Error al cargar pedidos', err)
    }
  }

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await cambiarEstadoPedido(id, nuevoEstado)
      mostrarMensaje(`Pedido #${id} → ${nuevoEstado}`)
      cargarPedidos()
    } catch (err) {
      mostrarMensaje('Error al cambiar estado')
    }
  }

  const mostrarMensaje = (msg) => {
    setMensaje(msg)
    setTimeout(() => setMensaje(''), 3000)
  }

  const cerrarSesion = () => {
    localStorage.clear()
    navigate('/login')
  }

  const pendientes = pedidos.filter(p => p.estado === 'PENDIENTE')
  const enPreparacion = pedidos.filter(p => p.estado === 'EN_PREPARACION')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: tema.sidebar, fontFamily: 'sans-serif' }}>
      <BarraAccesibilidad />

      {/* ✅ Header con imagen de fondo */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <img
          src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200"
          alt="Cocina"
          style={{ width: '100%', height: '90px', objectFit: 'cover', display: 'block' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0 24px'
        }}>
          <div>
            <h2 style={{ margin: 0, color: tema.primario, fontSize: '20px' }}>
              🐟 El Rico Piura — Panel Cocina
            </h2>
            <p style={{ margin: '2px 0 0', color: '#ddd', fontSize: tema.fontSize }}>
              👨‍🍳 {nombre} — se actualiza cada 20 segundos
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                backgroundColor: 'rgba(0,0,0,0.4)', padding: '6px 14px', borderRadius: '8px',
                border: '2px solid #f39c12'
              }}>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#f39c12' }}>{pendientes.length}</span>
                <span style={{ fontSize: '11px', color: '#aaa' }}>Pendientes</span>
              </div>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                backgroundColor: 'rgba(0,0,0,0.4)', padding: '6px 14px', borderRadius: '8px',
                border: `2px solid ${tema.info}`
              }}>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: tema.info }}>{enPreparacion.length}</span>
                <span style={{ fontSize: '11px', color: '#aaa' }}>En prep.</span>
              </div>
            </div>
            <button style={{
              padding: '8px 16px', backgroundColor: '#c0392b', color: 'white',
              border: 'none', borderRadius: '6px', cursor: 'pointer',
              fontWeight: 'bold', fontSize: tema.fontSize
            }} onClick={cerrarSesion}>🚪 Salir</button>
          </div>
        </div>
      </div>

      {mensaje && <div style={{
        margin: '12px 24px 0', backgroundColor: '#d4edda', color: '#155724',
        padding: '10px 16px', borderRadius: '6px', border: '1px solid #c3e6cb',
        fontWeight: 'bold', fontSize: tema.fontSize
      }}>{mensaje}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '20px', flex: 1, overflowY: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', backgroundColor: '#f39c12' }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: tema.fontSize }}>🔴 PENDIENTE ({pendientes.length})</h3>
          </div>
          <div style={{ flex: 1, backgroundColor: '#16213e', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
            {pendientes.length === 0
              ? <p style={{ color: '#666', textAlign: 'center', padding: '30px', fontSize: tema.fontSize }}>Sin pedidos pendientes</p>
              : pendientes.map(p => (
                <TarjetaCocina key={p.id} pedido={p} onCambiarEstado={cambiarEstado} tema={tema}
                  accion={{ label: '🍳 Iniciar Preparación', estado: 'EN_PREPARACION', color: tema.info }} />
              ))
            }
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', backgroundColor: tema.info }}>
            <h3 style={{ margin: 0, color: 'white', fontSize: tema.fontSize }}>🟡 EN PREPARACIÓN ({enPreparacion.length})</h3>
          </div>
          <div style={{ flex: 1, backgroundColor: '#16213e', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
            {enPreparacion.length === 0
              ? <p style={{ color: '#666', textAlign: 'center', padding: '30px', fontSize: tema.fontSize }}>Sin pedidos en preparación</p>
              : enPreparacion.map(p => (
                <TarjetaCocina key={p.id} pedido={p} onCambiarEstado={cambiarEstado} tema={tema}
                  accion={{ label: '✅ Marcar Listo', estado: 'LISTO', color: tema.exito }} />
              ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}

function TarjetaCocina({ pedido, onCambiarEstado, accion, tema }) {
  const tiempoTranscurrido = () => {
    const diff = new Date() - new Date(pedido.fechaHora)
    const minutos = Math.floor(diff / 60000)
    if (minutos < 1) return 'Hace un momento'
    if (minutos === 1) return 'Hace 1 minuto'
    return `Hace ${minutos} minutos`
  }

  const colorTiempo = () => {
    const diff = new Date() - new Date(pedido.fechaHora)
    const minutos = Math.floor(diff / 60000)
    if (minutos > 20) return tema.peligro
    if (minutos > 10) return '#f39c12'
    return tema.exito
  }

  return (
    <div style={{ backgroundColor: tema.sidebar, borderRadius: '10px', padding: '16px', border: `1px solid ${tema.sidebarBorde}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <h4 style={{ margin: 0, color: 'white', fontSize: tema.fontSize }}>Pedido #{pedido.id}</h4>
        <span style={{ fontSize: '12px', fontWeight: 'bold', color: colorTiempo() }}>⏱ {tiempoTranscurrido()}</span>
      </div>
      <p style={{ margin: '4px 0', color: '#aaa', fontSize: tema.fontSize }}>🪑 Mesa {pedido.numeroMesa}</p>
      {pedido.clienteNombre && <p style={{ margin: '4px 0', color: '#aaa', fontSize: tema.fontSize }}>👤 {pedido.clienteNombre}</p>}
      <div style={{ backgroundColor: '#16213e', borderRadius: '6px', padding: '10px', margin: '10px 0' }}>
        {pedido.detalles?.map(d => (
          <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: `1px solid ${tema.sidebarBorde}` }}>
            <span style={{ color: 'white', fontSize: tema.fontSize }}>{d.productoNombre}</span>
            <span style={{ color: tema.primario, fontWeight: 'bold', fontSize: tema.fontSize }}>x{d.cantidad}</span>
          </div>
        ))}
      </div>
      <button
        style={{ width: '100%', padding: '10px', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: tema.fontSize, backgroundColor: accion.color }}
        onClick={() => onCambiarEstado(pedido.id, accion.estado)}
      >
        {accion.label}
      </button>
    </div>
  )
}

export default DashboardCocina
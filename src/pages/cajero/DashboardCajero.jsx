import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import { getPedidos } from '../../api/pedidos'
import { getStripeConfig, crearPaymentIntent } from '../../api/stripe'
import FormularioPago from './FormularioPago'
import BarraAccesibilidad from '../../components/BarraAccesibilidad'
import { useAccesibilidad } from '../../context/AccesibilidadContext'

function DashboardCajero() {
  const [stripePromise, setStripePromise] = useState(null)
  const [pedidos, setPedidos] = useState([])
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)
  const [clientSecret, setClientSecret] = useState('')
  const [tipoComprobante, setTipoComprobante] = useState('BOLETA')
  const [mensaje, setMensaje] = useState('')
  const [seccion, setSeccion] = useState('cobrar')
  const navigate = useNavigate()
  const nombre = localStorage.getItem('nombre')
  const { tema } = useAccesibilidad()

  useEffect(() => {
    cargarStripe()
    cargarPedidos()
    const intervalo = setInterval(cargarPedidos, 20000)
    return () => clearInterval(intervalo)
  }, [])

  const cargarStripe = async () => {
    try {
      const res = await getStripeConfig()
      setStripePromise(loadStripe(res.data.publicKey))
    } catch (err) {
      console.error('Error cargando Stripe', err)
    }
  }

  const cargarPedidos = async () => {
    try {
      const res = await getPedidos()
      setPedidos(res.data.filter(p => p.estado === 'ENTREGADO'))
    } catch (err) {
      console.error('Error cargando pedidos', err)
    }
  }

  const iniciarPago = async (pedido) => {
    try {
      setPedidoSeleccionado(pedido)
      const res = await crearPaymentIntent(pedido.id, pedido.total)
      setClientSecret(res.data.clientSecret)
    } catch (err) {
      mostrarMensaje('Error al iniciar el pago: ' + (err.response?.data?.error || err.message))
    }
  }

  const onPagoExitoso = () => {
    mostrarMensaje('✅ Pago exitoso y comprobante emitido')
    setPedidoSeleccionado(null)
    setClientSecret('')
    cargarPedidos()
  }

  const mostrarMensaje = (msg) => {
    setMensaje(msg)
    setTimeout(() => setMensaje(''), 4000)
  }

  const cerrarSesion = () => {
    localStorage.clear()
    navigate('/login')
  }

  const menuItems = [
    { key: 'cobrar', icon: '💰', label: 'Cobrar Pedidos' },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{
        width: '220px', backgroundColor: tema.sidebar, color: 'white',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px 0'
      }}>
        <div>
          <div style={{ padding: '0 20px 20px', borderBottom: `1px solid ${tema.sidebarBorde}` }}>
            <h2 style={{ margin: 0, fontSize: '18px', color: tema.primario }}>🐟 El Rico Piura</h2>
            <p style={{ margin: '4px 0 0', fontSize: tema.fontSize, color: '#aaa' }}>Panel Cajero</p>
          </div>
          <nav>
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

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: tema.fondo }}>
        <BarraAccesibilidad />
        <div style={{ backgroundColor: tema.header, padding: '16px 24px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h2 style={{ margin: 0, color: tema.texto, fontSize: tema.fontSize }}>💰 Cobrar Pedidos</h2>
        </div>
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {mensaje && (
            <div style={{
              padding: '12px 20px', borderRadius: '8px', marginBottom: '16px',
              fontWeight: 'bold', fontSize: tema.fontSize,
              backgroundColor: mensaje.includes('✅') ? '#d4edda' : '#f8d7da',
              color: mensaje.includes('✅') ? '#155724' : '#721c24'
            }}>{mensaje}</div>
          )}

          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ width: '280px' }}>
              <p style={{ color: tema.textoSecundario, fontSize: tema.fontSize, marginBottom: '12px' }}>
                {pedidos.length} pedidos por cobrar
              </p>
              {pedidos.length === 0
                ? <p style={{ color: tema.textoSecundario, textAlign: 'center', padding: '40px', fontSize: tema.fontSize }}>No hay pedidos por cobrar</p>
                : pedidos.map(p => (
                  <div key={p.id}
                    style={{
                      backgroundColor: tema.tarjeta, borderRadius: '10px', padding: '16px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '12px', cursor: 'pointer',
                      border: pedidoSeleccionado?.id === p.id ? `2px solid ${tema.primario}` : '2px solid transparent'
                    }}
                    onClick={() => iniciarPago(p)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h4 style={{ margin: 0, color: tema.texto, fontSize: tema.fontSize }}>Pedido #{p.id}</h4>
                      <span style={{ backgroundColor: tema.exito, color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' }}>ENTREGADO</span>
                    </div>
                    <p style={{ margin: '3px 0', fontSize: tema.fontSize, color: tema.textoSecundario }}>🪑 Mesa {p.numeroMesa}</p>
                    <p style={{ margin: '3px 0', fontSize: tema.fontSize, color: tema.textoSecundario }}>👤 {p.clienteNombre || 'Sin cliente'}</p>
                    <p style={{ fontWeight: 'bold', color: tema.primario, margin: '6px 0', fontSize: '16px' }}>S/ {Number(p.total).toFixed(2)}</p>
                    <button style={{ width: '100%', padding: '8px', backgroundColor: tema.primario, color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: tema.fontSize }}>
                      💳 Cobrar
                    </button>
                  </div>
                ))
              }
            </div>

            {pedidoSeleccionado && clientSecret && stripePromise && (
              <div style={{ flex: 1, backgroundColor: tema.tarjeta, borderRadius: '10px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, color: tema.texto, fontSize: tema.fontSize }}>💳 Pago - Pedido #{pedidoSeleccionado.id}</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', backgroundColor: tema.fondo, padding: '16px', borderRadius: '8px', marginBottom: '20px', fontSize: tema.fontSize, color: tema.texto }}>
                  <div><strong>Mesa:</strong> Mesa {pedidoSeleccionado.numeroMesa}</div>
                  <div><strong>Cliente:</strong> {pedidoSeleccionado.clienteNombre || 'Sin cliente'}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: tema.sidebar, borderRadius: '8px', marginBottom: '20px' }}>
                  <span style={{ color: 'white', fontWeight: 'bold', fontSize: tema.fontSize }}>TOTAL:</span>
                  <span style={{ color: tema.primario, fontWeight: 'bold', fontSize: '24px' }}>S/ {Number(pedidoSeleccionado.total).toFixed(2)}</span>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: tema.fontSize, fontWeight: 'bold', color: tema.textoSecundario, marginBottom: '8px', display: 'block' }}>Tipo de Comprobante</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['BOLETA', 'FACTURA', 'SIN_COMPROBANTE'].map(tipo => (
                      <button key={tipo}
                        style={{
                          padding: '8px 16px', borderRadius: '6px', border: `1px solid ${tema.borde}`,
                          cursor: 'pointer', fontWeight: 'bold', fontSize: tema.fontSize,
                          backgroundColor: tipoComprobante === tipo ? tema.sidebar : tema.tarjeta,
                          color: tipoComprobante === tipo ? 'white' : tema.texto
                        }}
                        onClick={() => setTipoComprobante(tipo)}
                      >{tipo}</button>
                    ))}
                  </div>
                </div>
                <Elements stripe={stripePromise}>
                  <FormularioPago
                    pedido={pedidoSeleccionado}
                    onPagoExitoso={onPagoExitoso}
                  />
                </Elements>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardCajero
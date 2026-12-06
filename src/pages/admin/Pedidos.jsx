import { useState, useEffect } from 'react'
import { getPedidos, cambiarEstadoPedido } from '../../api/pedidos'

function Pedidos() {
  const [pedidos, setPedidos] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [mensaje, setMensaje] = useState('')
  const [pedidoDetalle, setPedidoDetalle] = useState(null)

  useEffect(() => {
    cargarPedidos()
  }, [])

  const cargarPedidos = async () => {
    try {
      const res = await getPedidos()
      setPedidos(res.data)
    } catch (err) {
      console.error('Error al cargar pedidos', err)
    }
  }

  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await cambiarEstadoPedido(id, nuevoEstado)
      setMensaje(`Pedido actualizado a ${nuevoEstado}`)
      cargarPedidos()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al cambiar estado')
    }
  }

  const colorEstado = (estado) => {
    if (estado === 'PENDIENTE') return '#f39c12'
    if (estado === 'EN_PREPARACION') return '#2980b9'
    if (estado === 'LISTO') return '#27ae60'
    if (estado === 'ENTREGADO') return '#95a5a6'
    return '#95a5a6'
  }

  const siguienteEstado = (estado) => {
    if (estado === 'PENDIENTE') return 'EN_PREPARACION'
    if (estado === 'EN_PREPARACION') return 'LISTO'
    if (estado === 'LISTO') return 'ENTREGADO'
    return null
  }

  const pedidosFiltrados = filtroEstado === 'TODOS'
    ? pedidos
    : pedidos.filter(p => p.estado === filtroEstado)

  return (
    <div>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      {/* Filtros */}
      <div style={styles.filtros}>
        {['TODOS', 'PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO'].map(estado => (
          <button
            key={estado}
            style={{
              ...styles.btnFiltro,
              backgroundColor: filtroEstado === estado ? '#1a1a2e' : 'white',
              color: filtroEstado === estado ? 'white' : '#333'
            }}
            onClick={() => setFiltroEstado(estado)}
          >
            {estado}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div style={styles.tablaContenedor}>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Fecha</th>
              <th style={styles.th}>Mesa</th>
              <th style={styles.th}>Cliente</th>
              <th style={styles.th}>Mozo</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Estado</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pedidosFiltrados.map(p => (
              <tr key={p.id} style={styles.tr}>
                <td style={styles.td}>#{p.id}</td>
                <td style={styles.td}>
                  {new Date(p.fechaHora).toLocaleString('es-PE')}
                </td>
                <td style={styles.td}>Mesa {p.numeroMesa}</td>
                <td style={styles.td}>{p.clienteNombre || 'Sin cliente'}</td>
                <td style={styles.td}>{p.usuarioNombre}</td>
                <td style={styles.td}>S/ {Number(p.total).toFixed(2)}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, backgroundColor: colorEstado(p.estado) }}>
                    {p.estado}
                  </span>
                </td>
                <td style={styles.td}>
                  <button
                    style={styles.btnDetalle}
                    onClick={() => setPedidoDetalle(p)}
                  >
                    👁️ Ver
                  </button>
                  {siguienteEstado(p.estado) && (
                    <button
                      style={styles.btnAvanzar}
                      onClick={() => cambiarEstado(p.id, siguienteEstado(p.estado))}
                    >
                      ▶️ {siguienteEstado(p.estado)}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {pedidoDetalle && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitulo}>Detalle Pedido #{pedidoDetalle.id}</h3>
              <button style={styles.btnCerrar} onClick={() => setPedidoDetalle(null)}>✕</button>
            </div>
            <div style={styles.infoGrid}>
              <div><strong>Mesa:</strong> {pedidoDetalle.numeroMesa}</div>
              <div><strong>Mozo:</strong> {pedidoDetalle.usuarioNombre}</div>
              <div><strong>Cliente:</strong> {pedidoDetalle.clienteNombre || 'Sin cliente'}</div>
              <div><strong>Estado:</strong>
                <span style={{ ...styles.badge, backgroundColor: colorEstado(pedidoDetalle.estado), marginLeft: '8px' }}>
                  {pedidoDetalle.estado}
                </span>
              </div>
            </div>
            <h4 style={styles.subtitulo}>Productos</h4>
            <table style={styles.tabla}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Producto</th>
                  <th style={styles.th}>Cant.</th>
                  <th style={styles.th}>Precio</th>
                  <th style={styles.th}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {pedidoDetalle.detalles?.map(d => (
                  <tr key={d.id} style={styles.tr}>
                    <td style={styles.td}>{d.productoNombre}</td>
                    <td style={styles.td}>{d.cantidad}</td>
                    <td style={styles.td}>S/ {Number(d.precioUnitario).toFixed(2)}</td>
                    <td style={styles.td}>S/ {Number(d.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={styles.totalFinal}>
              Total: S/ {Number(pedidoDetalle.total).toFixed(2)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  mensaje: {
    backgroundColor: '#d4edda', color: '#155724', padding: '12px 16px',
    borderRadius: '6px', marginBottom: '16px', border: '1px solid #c3e6cb'
  },
  filtros: { display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' },
  btnFiltro: {
    padding: '8px 16px', borderRadius: '20px', border: '1px solid #ddd',
    cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
  },
  tablaContenedor: {
    backgroundColor: 'white', borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden'
  },
  tabla: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#1a1a2e' },
  th: { color: 'white', padding: '14px 16px', textAlign: 'left', fontSize: '14px' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#333' },
  badge: {
    color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
  },
  btnDetalle: {
    backgroundColor: '#2980b9', color: 'white', border: 'none',
    padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', marginRight: '6px'
  },
  btnAvanzar: {
    backgroundColor: '#27ae60', color: 'white', border: 'none',
    padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px'
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 1000
  },
  modal: {
    backgroundColor: 'white', borderRadius: '10px', padding: '30px',
    width: '600px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    maxHeight: '90vh', overflowY: 'auto'
  },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  modalTitulo: { margin: 0, color: '#1a1a2e' },
  btnCerrar: {
    background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#666'
  },
  infoGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
    marginBottom: '20px', backgroundColor: '#f9f9f9', padding: '16px', borderRadius: '8px'
  },
  subtitulo: { margin: '0 0 12px', color: '#333' },
  totalFinal: {
    textAlign: 'right', fontSize: '18px', fontWeight: 'bold',
    color: '#e65c00', marginTop: '16px', padding: '12px',
    borderTop: '2px solid #f0f0f0'
  },
}

export default Pedidos
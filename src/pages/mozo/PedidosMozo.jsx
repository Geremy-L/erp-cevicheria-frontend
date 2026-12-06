import { useState, useEffect } from 'react'
import { getPedidos, cambiarEstadoPedido, agregarDetallePedido, eliminarDetallePedido, eliminarPedido } from '../../api/pedidos'
import { getProductos } from '../../api/productos'

function PedidosMozo() {
  const [pedidos, setPedidos] = useState([])
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)
  const [productos, setProductos] = useState([])
  const [modalAgregar, setModalAgregar] = useState(false)
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    cargarPedidos()
    cargarProductos()
    const intervalo = setInterval(cargarPedidos, 30000)
    return () => clearInterval(intervalo)
  }, [])

  const cargarPedidos = async () => {
    try {
      const res = await getPedidos()
      const activos = res.data.filter(p => p.estado !== 'ENTREGADO')
      setPedidos(activos)
      // Actualizar pedido seleccionado si está abierto
      if (pedidoSeleccionado) {
        const actualizado = activos.find(p => p.id === pedidoSeleccionado.id)
        if (actualizado) setPedidoSeleccionado(actualizado)
      }
    } catch (err) {
      console.error('Error al cargar pedidos', err)
    }
  }

  const cargarProductos = async () => {
    try {
      const res = await getProductos()
      setProductos(res.data.filter(p => p.estado === 'DISPONIBLE'))
    } catch (err) {
      console.error('Error al cargar productos', err)
    }
  }

  const cambiarEstado = async (id, estado) => {
    try {
      await cambiarEstadoPedido(id, estado)
      mostrarMensaje(`Pedido marcado como ${estado}`)
      cargarPedidos()
    } catch (err) {
      mostrarMensaje('Error al cambiar estado')
    }
  }

  const handleAgregarDetalle = async () => {
    if (!productoId) { mostrarMensaje('Selecciona un producto'); return }
    try {
      const res = await agregarDetallePedido(pedidoSeleccionado.id, {
        productoId: parseInt(productoId),
        cantidad: parseInt(cantidad)
      })
      setPedidoSeleccionado(res.data)
      setModalAgregar(false)
      setProductoId('')
      setCantidad(1)
      mostrarMensaje('Producto agregado correctamente')
      cargarPedidos()
    } catch (err) {
      mostrarMensaje('Error al agregar producto')
    }
  }

  const handleEliminarDetalle = async (detalleId) => {
    if (!window.confirm('¿Eliminar este producto del pedido?')) return
    try {
      const res = await eliminarDetallePedido(pedidoSeleccionado.id, detalleId)
      setPedidoSeleccionado(res.data)
      mostrarMensaje('Producto eliminado del pedido')
      cargarPedidos()
    } catch (err) {
      mostrarMensaje('Error al eliminar producto')
    }
  }

  const handleEliminarPedido = async (id) => {
    if (!window.confirm('¿Eliminar este pedido completo?')) return
    try {
      await eliminarPedido(id)
      setPedidoSeleccionado(null)
      mostrarMensaje('Pedido eliminado correctamente')
      cargarPedidos()
    } catch (err) {
      mostrarMensaje('Error al eliminar pedido')
    }
  }

  const mostrarMensaje = (msg) => {
    setMensaje(msg)
    setTimeout(() => setMensaje(''), 3000)
  }

  const colorEstado = (estado) => {
    if (estado === 'PENDIENTE') return '#f39c12'
    if (estado === 'EN_PREPARACION') return '#2980b9'
    if (estado === 'LISTO') return '#27ae60'
    return '#95a5a6'
  }

  return (
    <div style={styles.contenedor}>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      {/* Lista de pedidos */}
      <div style={styles.lista}>
        <p style={styles.subtitulo}>{pedidos.length} pedidos activos</p>
        {pedidos.length === 0
          ? <p style={styles.sinPedidos}>No hay pedidos activos</p>
          : pedidos.map(p => (
            <div
              key={p.id}
              style={{
                ...styles.tarjeta,
                borderLeft: `4px solid ${colorEstado(p.estado)}`,
                backgroundColor: pedidoSeleccionado?.id === p.id ? '#fff8f5' : 'white'
              }}
              onClick={() => setPedidoSeleccionado(p)}
            >
              <div style={styles.tarjetaHeader}>
                <h4 style={styles.pedidoId}>Pedido #{p.id}</h4>
                <span style={{ ...styles.badge, backgroundColor: colorEstado(p.estado) }}>
                  {p.estado}
                </span>
              </div>
              <p style={styles.info}>🪑 Mesa {p.numeroMesa}</p>
              <p style={styles.info}>👤 {p.clienteNombre || 'Sin cliente'}</p>
              <p style={styles.total}>S/ {Number(p.total).toFixed(2)}</p>
            </div>
          ))
        }
      </div>

      {/* Detalle del pedido */}
      {pedidoSeleccionado && (
        <div style={styles.detalle}>
          <div style={styles.detalleHeader}>
            <h3 style={styles.detalleTitulo}>Pedido #{pedidoSeleccionado.id}</h3>
            <button style={styles.btnCerrar} onClick={() => setPedidoSeleccionado(null)}>✕</button>
          </div>

          <div style={styles.infoGrid}>
            <div><strong>Mesa:</strong> {pedidoSeleccionado.numeroMesa}</div>
            <div><strong>Cliente:</strong> {pedidoSeleccionado.clienteNombre || 'Sin cliente'}</div>
            <div><strong>Mozo:</strong> {pedidoSeleccionado.usuarioNombre}</div>
            <div><strong>Estado:</strong>
              <span style={{ ...styles.badge, backgroundColor: colorEstado(pedidoSeleccionado.estado), marginLeft: '8px' }}>
                {pedidoSeleccionado.estado}
              </span>
            </div>
          </div>

          <h4 style={styles.subtituloDetalle}>Productos</h4>
          <div style={styles.detallesLista}>
            {pedidoSeleccionado.detalles?.map(d => (
              <div key={d.id} style={styles.detalleItem}>
                <div style={styles.detalleInfo}>
                  <span style={styles.detalleNombre}>{d.productoNombre}</span>
                  <span style={styles.detalleCantidad}>x{d.cantidad}</span>
                  <span style={styles.detalleSubtotal}>S/ {Number(d.subtotal).toFixed(2)}</span>
                </div>
                {pedidoSeleccionado.estado === 'PENDIENTE' && (
                  <button style={styles.btnEliminarDetalle}
                    onClick={() => handleEliminarDetalle(d.id)}>
                    🗑️
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={styles.totalLinea}>
            <span>Total:</span>
            <span style={styles.totalMonto}>S/ {Number(pedidoSeleccionado.total).toFixed(2)}</span>
          </div>

          {/* Botones de acción */}
          <div style={styles.botones}>
            {pedidoSeleccionado.estado === 'PENDIENTE' && (
              <>
                <button style={styles.btnAgregar} onClick={() => setModalAgregar(true)}>
                  ➕ Agregar Producto
                </button>
                <button style={styles.btnEliminar}
                  onClick={() => handleEliminarPedido(pedidoSeleccionado.id)}>
                  🗑️ Eliminar Pedido
                </button>
              </>
            )}
            {pedidoSeleccionado.estado === 'LISTO' && (
              <button style={styles.btnEntregar}
                onClick={() => cambiarEstado(pedidoSeleccionado.id, 'ENTREGADO')}>
                ✅ Marcar Entregado
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal agregar producto */}
      {modalAgregar && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitulo}>➕ Agregar Producto</h3>
            <div style={styles.campo}>
              <label style={styles.label}>Producto</label>
              <select style={styles.input} value={productoId}
                onChange={(e) => setProductoId(e.target.value)}>
                <option value="">-- Selecciona un producto --</option>
                {productos.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} - S/ {Number(p.precio).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Cantidad</label>
              <input style={styles.input} type="number" min="1" value={cantidad}
                onChange={(e) => setCantidad(e.target.value)} />
            </div>
            <div style={styles.modalBotones}>
              <button style={styles.btnCancelar} onClick={() => setModalAgregar(false)}>Cancelar</button>
              <button style={styles.btnGuardar} onClick={handleAgregarDetalle}>Agregar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  contenedor: { display: 'flex', gap: '20px', height: '100%' },
  mensaje: {
    position: 'fixed', top: '20px', right: '20px', backgroundColor: '#d4edda',
    color: '#155724', padding: '12px 20px', borderRadius: '8px',
    border: '1px solid #c3e6cb', zIndex: 999, fontWeight: 'bold'
  },
  lista: { width: '300px', overflowY: 'auto' },
  subtitulo: { color: '#888', fontSize: '13px', marginBottom: '12px' },
  sinPedidos: { color: '#888', textAlign: 'center', padding: '40px' },
  tarjeta: {
    backgroundColor: 'white', borderRadius: '10px', padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '12px', cursor: 'pointer'
  },
  tarjetaHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  pedidoId: { margin: 0, color: '#1a1a2e' },
  badge: { color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' },
  info: { margin: '3px 0', fontSize: '13px', color: '#666' },
  total: { fontWeight: 'bold', color: '#e65c00', margin: '6px 0 0' },
  detalle: {
    flex: 1, backgroundColor: 'white', borderRadius: '10px',
    padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowY: 'auto'
  },
  detalleHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  detalleTitulo: { margin: 0, color: '#1a1a2e' },
  btnCerrar: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#666' },
  infoGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px',
    backgroundColor: '#f9f9f9', padding: '16px', borderRadius: '8px', marginBottom: '20px'
  },
  subtituloDetalle: { margin: '0 0 12px', color: '#333' },
  detallesLista: { marginBottom: '16px' },
  detalleItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid #f0f0f0'
  },
  detalleInfo: { display: 'flex', gap: '12px', alignItems: 'center', flex: 1 },
  detalleNombre: { flex: 1, fontSize: '14px', color: '#333', fontWeight: 'bold' },
  detalleCantidad: { color: '#e65c00', fontWeight: 'bold', fontSize: '14px' },
  detalleSubtotal: { color: '#27ae60', fontWeight: 'bold', fontSize: '14px' },
  btnEliminarDetalle: {
    background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', marginLeft: '8px'
  },
  totalLinea: {
    display: 'flex', justifyContent: 'space-between', padding: '12px 0',
    borderTop: '2px solid #f0f0f0', marginBottom: '16px'
  },
  totalMonto: { fontSize: '20px', fontWeight: 'bold', color: '#e65c00' },
  botones: { display: 'flex', gap: '10px' },
  btnAgregar: {
    flex: 1, padding: '10px', backgroundColor: '#2980b9', color: 'white',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
  },
  btnEliminar: {
    flex: 1, padding: '10px', backgroundColor: '#e74c3c', color: 'white',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
  },
  btnEntregar: {
    width: '100%', padding: '12px', backgroundColor: '#27ae60', color: 'white',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px'
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 1000
  },
  modal: {
    backgroundColor: 'white', borderRadius: '10px', padding: '30px',
    width: '380px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
  },
  modalTitulo: { margin: '0 0 20px', color: '#1a1a2e' },
  campo: { marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: 'bold', color: '#555' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '14px' },
  modalBotones: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' },
  btnCancelar: {
    padding: '10px 20px', borderRadius: '6px', border: '1px solid #ddd',
    backgroundColor: 'white', cursor: 'pointer'
  },
  btnGuardar: {
    padding: '10px 20px', borderRadius: '6px', border: 'none',
    backgroundColor: '#e65c00', color: 'white', cursor: 'pointer', fontWeight: 'bold'
  },
}

export default PedidosMozo
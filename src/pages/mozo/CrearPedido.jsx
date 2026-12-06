import { useState, useEffect } from 'react'
import { getMesas } from '../../api/mesas'
import { getProductos } from '../../api/productos'
import { getCategorias } from '../../api/categorias'
import { buscarClientes, crearCliente } from '../../api/clientes'
import { crearPedido } from '../../api/pedidos'

function CrearPedido({ onPedidoCreado }) {
  const [mesas, setMesas] = useState([])
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('TODAS')
  const [mesaId, setMesaId] = useState('')
  const [carrito, setCarrito] = useState([])
  const [mensaje, setMensaje] = useState('')

  // Cliente
  const [busquedaCliente, setBusquedaCliente] = useState('')
  const [resultadosCliente, setResultadosCliente] = useState([])
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null)
  const [mostrarDropdown, setMostrarDropdown] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const [mesasRes, productosRes, categoriasRes] = await Promise.all([
        getMesas(),
        getProductos(),
        getCategorias()
      ])
      setMesas(mesasRes.data.filter(m => m.estado === 'DISPONIBLE'))
      setProductos(productosRes.data.filter(p => p.estado === 'DISPONIBLE'))
      setCategorias(categoriasRes.data)
    } catch (err) {
      console.error('Error al cargar datos', err)
    }
  }

  // Buscar cliente mientras escribe
  const handleBusquedaCliente = async (valor) => {
    setBusquedaCliente(valor)
    setClienteSeleccionado(null)
    if (valor.trim().length < 2) {
      setResultadosCliente([])
      setMostrarDropdown(false)
      return
    }
    try {
      const res = await buscarClientes(valor)
      setResultadosCliente(res.data)
      setMostrarDropdown(true)
    } catch (err) {
      console.error('Error buscando cliente', err)
    }
  }

  const seleccionarCliente = (cliente) => {
    setClienteSeleccionado(cliente)
    setBusquedaCliente(cliente.nombre)
    setMostrarDropdown(false)
  }

  const crearNuevoCliente = async () => {
    if (!busquedaCliente.trim()) return
    try {
      const res = await crearCliente({ nombre: busquedaCliente, estado: 'ACTIVO' })
      setClienteSeleccionado(res.data)
      setMostrarDropdown(false)
      setMensaje(`Cliente "${busquedaCliente}" creado correctamente`)
      setTimeout(() => setMensaje(''), 2000)
    } catch (err) {
      setMensaje('Error al crear cliente')
    }
  }

  const agregarAlCarrito = (producto) => {
    const existente = carrito.find(c => c.productoId === producto.id)
    if (existente) {
      setCarrito(carrito.map(c =>
        c.productoId === producto.id ? { ...c, cantidad: c.cantidad + 1 } : c
      ))
    } else {
      setCarrito([...carrito, {
        productoId: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: 1
      }])
    }
  }

  const quitarDelCarrito = (productoId) => {
    const existente = carrito.find(c => c.productoId === productoId)
    if (existente.cantidad === 1) {
      setCarrito(carrito.filter(c => c.productoId !== productoId))
    } else {
      setCarrito(carrito.map(c =>
        c.productoId === productoId ? { ...c, cantidad: c.cantidad - 1 } : c
      ))
    }
  }

  const total = carrito.reduce((acc, c) => acc + c.precio * c.cantidad, 0)

  const confirmarPedido = async () => {
    if (!mesaId) { setMensaje('Selecciona una mesa'); return }
    if (carrito.length === 0) { setMensaje('Agrega al menos un producto'); return }

    try {
      const usuarioId = 1
      await crearPedido({
        usuarioId,
        mesaId: parseInt(mesaId),
        clienteId: clienteSeleccionado ? clienteSeleccionado.id : null,
        detalles: carrito.map(c => ({ productoId: c.productoId, cantidad: c.cantidad }))
      })
      setMensaje('¡Pedido creado correctamente!')
      setCarrito([])
      setMesaId('')
      setBusquedaCliente('')
      setClienteSeleccionado(null)
      setTimeout(() => { setMensaje(''); onPedidoCreado() }, 1500)
    } catch (err) {
      setMensaje('Error al crear el pedido')
    }
  }

  const productosFiltrados = categoriaSeleccionada === 'TODAS'
    ? productos
    : productos.filter(p => p.categoriaNombre === categoriaSeleccionada)

  const cantidadEnCarrito = (productoId) => {
    const item = carrito.find(c => c.productoId === productoId)
    return item ? item.cantidad : 0
  }

  return (
    <div style={styles.contenedor}>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      <div style={styles.izquierda}>
        {/* Mesa y Cliente */}
        <div style={styles.card}>
          <div style={styles.dosColumnas}>
            <div>
              <h4 style={styles.cardTitulo}>🪑 Mesa</h4>
              <select style={styles.select} value={mesaId} onChange={(e) => setMesaId(e.target.value)}>
                <option value="">-- Selecciona --</option>
                {mesas.map(m => (
                  <option key={m.id} value={m.id}>Mesa {m.numeroMesa} ({m.capacidad} personas)</option>
                ))}
              </select>
            </div>
            <div style={{ position: 'relative' }}>
              <h4 style={styles.cardTitulo}>👤 Cliente</h4>
              <input
                style={styles.select}
                placeholder="Buscar o escribir nombre..."
                value={busquedaCliente}
                onChange={(e) => handleBusquedaCliente(e.target.value)}
              />
              {/* Dropdown resultados */}
              {mostrarDropdown && (
                <div style={styles.dropdown}>
                  {resultadosCliente.map(c => (
                    <div key={c.id} style={styles.dropdownItem} onClick={() => seleccionarCliente(c)}>
                      👤 {c.nombre}
                    </div>
                  ))}
                  <div style={styles.dropdownCrear} onClick={crearNuevoCliente}>
                    ➕ Crear cliente "{busquedaCliente}"
                  </div>
                </div>
              )}
              {clienteSeleccionado && (
                <p style={styles.clienteSeleccionado}>✅ {clienteSeleccionado.nombre}</p>
              )}
            </div>
          </div>
        </div>

        {/* Filtros categoría */}
        <div style={styles.filtros}>
          <button
            style={{ ...styles.btnCategoria, backgroundColor: categoriaSeleccionada === 'TODAS' ? '#e65c00' : 'white', color: categoriaSeleccionada === 'TODAS' ? 'white' : '#333' }}
            onClick={() => setCategoriaSeleccionada('TODAS')}
          >Todas</button>
          {categorias.map(cat => (
            <button key={cat.id}
              style={{ ...styles.btnCategoria, backgroundColor: categoriaSeleccionada === cat.nombre ? '#e65c00' : 'white', color: categoriaSeleccionada === cat.nombre ? 'white' : '#333' }}
              onClick={() => setCategoriaSeleccionada(cat.nombre)}
            >{cat.nombre}</button>
          ))}
        </div>

        {/* Productos */}
        <div style={styles.productosGrid}>
          {productosFiltrados.map(prod => {
            const cantidad = cantidadEnCarrito(prod.id)
            return (
              <div key={prod.id} style={{
                ...styles.productoCard,
                border: cantidad > 0 ? '2px solid #e65c00' : '2px solid transparent'
              }} onClick={() => agregarAlCarrito(prod)}>
                {cantidad > 0 && (
                  <div style={styles.cantidadBadge}>{cantidad}</div>
                )}
                <p style={styles.productoNombre}>{prod.nombre}</p>
                <p style={styles.productoPrecio}>S/ {Number(prod.precio).toFixed(2)}</p>
                <p style={styles.productoCategoria}>{prod.categoriaNombre}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Carrito */}
      <div style={styles.derecha}>
        <div style={styles.card}>
          <h4 style={styles.cardTitulo}>🛒 Pedido
            {carrito.length > 0 && <span style={styles.carritoCount}>{carrito.reduce((a, c) => a + c.cantidad, 0)}</span>}
          </h4>
          {carrito.length === 0
            ? <p style={styles.sinProductos}>Sin productos aún</p>
            : carrito.map(c => (
              <div key={c.productoId} style={styles.carritoItem}>
                <div style={styles.carritoInfo}>
                  <span style={styles.carritoNombre}>{c.nombre}</span>
                  <span style={styles.carritoSubtotal}>S/ {(c.precio * c.cantidad).toFixed(2)}</span>
                </div>
                <div style={styles.carritoControles}>
                  <button style={styles.btnMenos} onClick={() => quitarDelCarrito(c.productoId)}>−</button>
                  <span style={styles.cantidad}>{c.cantidad}</span>
                  <button style={styles.btnMas} onClick={() => agregarAlCarrito({ id: c.productoId, precio: c.precio })}>+</button>
                </div>
              </div>
            ))
          }
          {carrito.length > 0 && (
            <>
              <div style={styles.totalLinea}>
                <span>Total:</span>
                <span style={styles.totalMonto}>S/ {total.toFixed(2)}</span>
              </div>
              <button style={styles.btnConfirmar} onClick={confirmarPedido}>
                ✅ Confirmar Pedido
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  contenedor: { display: 'flex', gap: '20px' },
  mensaje: {
    position: 'fixed', top: '20px', right: '20px', backgroundColor: '#d4edda',
    color: '#155724', padding: '12px 20px', borderRadius: '8px',
    border: '1px solid #c3e6cb', zIndex: 999, fontWeight: 'bold'
  },
  izquierda: { flex: 1 },
  derecha: { width: '300px' },
  card: {
    backgroundColor: 'white', borderRadius: '10px', padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '16px'
  },
  cardTitulo: { margin: '0 0 12px', color: '#1a1a2e', display: 'flex', alignItems: 'center', gap: '8px' },
  dosColumnas: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  select: {
    width: '100%', padding: '10px', borderRadius: '6px',
    border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box'
  },
  dropdown: {
    position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white',
    border: '1px solid #ddd', borderRadius: '6px', zIndex: 100,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: '200px', overflowY: 'auto'
  },
  dropdownItem: {
    padding: '10px 14px', cursor: 'pointer', fontSize: '14px',
    borderBottom: '1px solid #f0f0f0'
  },
  dropdownCrear: {
    padding: '10px 14px', cursor: 'pointer', fontSize: '14px',
    color: '#e65c00', fontWeight: 'bold', backgroundColor: '#fff8f5'
  },
  clienteSeleccionado: { margin: '6px 0 0', fontSize: '13px', color: '#27ae60', fontWeight: 'bold' },
  filtros: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' },
  btnCategoria: {
    padding: '6px 14px', borderRadius: '20px', border: '1px solid #ddd',
    cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
  },
  productosGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px'
  },
  productoCard: {
    backgroundColor: 'white', borderRadius: '8px', padding: '14px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)', cursor: 'pointer', position: 'relative'
  },
  cantidadBadge: {
    position: 'absolute', top: '-8px', right: '-8px', backgroundColor: '#e65c00',
    color: 'white', borderRadius: '50%', width: '24px', height: '24px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: 'bold'
  },
  productoNombre: { margin: '0 0 6px', fontWeight: 'bold', fontSize: '14px', color: '#333' },
  productoPrecio: { margin: '0 0 4px', color: '#e65c00', fontWeight: 'bold', fontSize: '16px' },
  productoCategoria: { margin: 0, fontSize: '11px', color: '#888' },
  sinProductos: { color: '#888', textAlign: 'center', padding: '20px' },
  carritoCount: {
    backgroundColor: '#e65c00', color: 'white', borderRadius: '50%',
    width: '22px', height: '22px', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold'
  },
  carritoItem: { borderBottom: '1px solid #f0f0f0', padding: '10px 0' },
  carritoInfo: { display: 'flex', justifyContent: 'space-between', marginBottom: '6px' },
  carritoNombre: { fontSize: '14px', color: '#333', fontWeight: 'bold' },
  carritoSubtotal: { fontSize: '14px', color: '#e65c00', fontWeight: 'bold' },
  carritoControles: { display: 'flex', alignItems: 'center', gap: '10px' },
  btnMenos: {
    width: '28px', height: '28px', borderRadius: '50%', border: 'none',
    backgroundColor: '#e74c3c', color: 'white', cursor: 'pointer', fontWeight: 'bold'
  },
  btnMas: {
    width: '28px', height: '28px', borderRadius: '50%', border: 'none',
    backgroundColor: '#27ae60', color: 'white', cursor: 'pointer', fontWeight: 'bold'
  },
  cantidad: { fontWeight: 'bold', fontSize: '16px', minWidth: '20px', textAlign: 'center' },
  totalLinea: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', marginTop: '8px', borderTop: '2px solid #f0f0f0'
  },
  totalMonto: { fontSize: '20px', fontWeight: 'bold', color: '#e65c00' },
  btnConfirmar: {
    width: '100%', padding: '12px', backgroundColor: '#27ae60',
    color: 'white', border: 'none', borderRadius: '8px',
    cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', marginTop: '8px'
  },
}

export default CrearPedido
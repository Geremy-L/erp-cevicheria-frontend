import { useState, useEffect } from 'react'
import { getProductos, crearProducto, actualizarProducto, eliminarProducto } from '../../api/productos'
import { getCategorias } from '../../api/categorias'

function Productos() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [modalAbierto, setModalAbierto] = useState(false)
  const [productoEditando, setProductoEditando] = useState(null)
  const [form, setForm] = useState({ nombre: '', descripcion: '', precio: '', estado: 'DISPONIBLE', categoriaId: '' })
  const [mensaje, setMensaje] = useState('')
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    cargarProductos()
    cargarCategorias()
  }, [])

  const cargarProductos = async () => {
    try {
      const res = await getProductos()
      setProductos(res.data)
    } catch (err) {
      console.error('Error al cargar productos', err)
    }
  }

  const cargarCategorias = async () => {
    try {
      const res = await getCategorias()
      setCategorias(res.data)
    } catch (err) {
      console.error('Error al cargar categorías', err)
    }
  }

  const abrirModalCrear = () => {
    setProductoEditando(null)
    setForm({ nombre: '', descripcion: '', precio: '', estado: 'DISPONIBLE', categoriaId: '' })
    setModalAbierto(true)
  }

  const abrirModalEditar = (producto) => {
    setProductoEditando(producto)
    setForm({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      estado: producto.estado,
      categoriaId: producto.categoriaId
    })
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setProductoEditando(null)
  }

  const guardar = async () => {
    if (!form.nombre.trim() || !form.precio || !form.categoriaId) {
      setMensaje('Nombre, precio y categoría son obligatorios')
      return
    }
    try {
      if (productoEditando) {
        await actualizarProducto(productoEditando.id, form)
        setMensaje('Producto actualizado correctamente')
      } else {
        await crearProducto(form)
        setMensaje('Producto creado correctamente')
      }
      cerrarModal()
      cargarProductos()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al guardar el producto')
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return
    try {
      await eliminarProducto(id)
      setMensaje('Producto eliminado correctamente')
      cargarProductos()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al eliminar el producto')
    }
  }

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoriaNombre?.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      <div style={styles.headerSeccion}>
        <input
          style={styles.buscador}
          placeholder="🔍 Buscar producto o categoría..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button style={styles.btnAgregar} onClick={abrirModalCrear}>
          + Nuevo Producto
        </button>
      </div>

      <div style={styles.tablaContenedor}>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>Descripción</th>
              <th style={styles.th}>Precio</th>
              <th style={styles.th}>Categoría</th>
              <th style={styles.th}>Estado</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map(prod => (
              <tr key={prod.id} style={styles.tr}>
                <td style={styles.td}>{prod.id}</td>
                <td style={styles.td}>{prod.nombre}</td>
                <td style={styles.td}>{prod.descripcion}</td>
                <td style={styles.td}>S/ {Number(prod.precio).toFixed(2)}</td>
                <td style={styles.td}>{prod.categoriaNombre}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: prod.estado === 'DISPONIBLE' ? '#27ae60' : '#e74c3c'
                  }}>
                    {prod.estado}
                  </span>
                </td>
                <td style={styles.td}>
                  <button style={styles.btnEditar} onClick={() => abrirModalEditar(prod)}>
                    ✏️ Editar
                  </button>
                  <button style={styles.btnEliminar} onClick={() => eliminar(prod.id)}>
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitulo}>
              {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
            </h3>
            <div style={styles.campo}>
              <label style={styles.label}>Nombre</label>
              <input
                style={styles.input}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Nombre del producto"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Descripción</label>
              <input
                style={styles.input}
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                placeholder="Descripción del producto"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Precio (S/)</label>
              <input
                style={styles.input}
                type="number"
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Categoría</label>
              <select
                style={styles.input}
                value={form.categoriaId}
                onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Estado</label>
              <select
                style={styles.input}
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
              >
                <option value="DISPONIBLE">DISPONIBLE</option>
                <option value="INACTIVO">INACTIVO</option>
              </select>
            </div>
            <div style={styles.modalBotones}>
              <button style={styles.btnCancelar} onClick={cerrarModal}>Cancelar</button>
              <button style={styles.btnGuardar} onClick={guardar}>Guardar</button>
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
  headerSeccion: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '16px', gap: '12px'
  },
  buscador: {
    padding: '10px 14px', borderRadius: '6px', border: '1px solid #ddd',
    fontSize: '14px', width: '300px', outline: 'none'
  },
  btnAgregar: {
    backgroundColor: '#e65c00', color: 'white', border: 'none',
    padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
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
  btnEditar: {
    backgroundColor: '#2980b9', color: 'white', border: 'none',
    padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginRight: '8px'
  },
  btnEliminar: {
    backgroundColor: '#e74c3c', color: 'white', border: 'none',
    padding: '6px 12px', borderRadius: '4px', cursor: 'pointer'
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 1000
  },
  modal: {
    backgroundColor: 'white', borderRadius: '10px',
    padding: '30px', width: '420px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
  },
  modalTitulo: { margin: '0 0 20px', color: '#1a1a2e' },
  campo: { marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: 'bold', color: '#555' },
  input: {
    padding: '10px', borderRadius: '6px', border: '1px solid #ddd',
    fontSize: '14px', outline: 'none'
  },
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

export default Productos
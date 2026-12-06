import { useState, useEffect } from 'react'
import { getCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } from '../../api/categorias'

function Categorias() {
  const [categorias, setCategorias] = useState([])
  const [modalAbierto, setModalAbierto] = useState(false)
  const [categoriaEditando, setCategoriaEditando] = useState(null)
  const [form, setForm] = useState({ nombre: '', estado: 'ACTIVO' })
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    cargarCategorias()
  }, [])

  const cargarCategorias = async () => {
    try {
      const res = await getCategorias()
      setCategorias(res.data)
    } catch (err) {
      console.error('Error al cargar categorías', err)
    }
  }

  const abrirModalCrear = () => {
    setCategoriaEditando(null)
    setForm({ nombre: '', estado: 'ACTIVO' })
    setModalAbierto(true)
  }

  const abrirModalEditar = (categoria) => {
    setCategoriaEditando(categoria)
    setForm({ nombre: categoria.nombre, estado: categoria.estado })
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setForm({ nombre: '', estado: 'ACTIVO' })
    setCategoriaEditando(null)
  }

  const guardar = async () => {
    if (!form.nombre.trim()) {
      setMensaje('El nombre es obligatorio')
      return
    }
    try {
      if (categoriaEditando) {
        await actualizarCategoria(categoriaEditando.id, form)
        setMensaje('Categoría actualizada correctamente')
      } else {
        await crearCategoria(form)
        setMensaje('Categoría creada correctamente')
      }
      cerrarModal()
      cargarCategorias()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al guardar la categoría')
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) return
    try {
      await eliminarCategoria(id)
      setMensaje('Categoría eliminada correctamente')
      cargarCategorias()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al eliminar la categoría')
    }
  }

  return (
    <div>
      {/* Mensaje */}
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      {/* Header */}
      <div style={styles.headerSeccion}>
        <p style={styles.total}>{categorias.length} categorías registradas</p>
        <button style={styles.btnAgregar} onClick={abrirModalCrear}>
          + Nueva Categoría
        </button>
      </div>

      {/* Tabla */}
      <div style={styles.tablaContenedor}>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>Estado</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map(cat => (
              <tr key={cat.id} style={styles.tr}>
                <td style={styles.td}>{cat.id}</td>
                <td style={styles.td}>{cat.nombre}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: cat.estado === 'ACTIVO' ? '#27ae60' : '#e74c3c'
                  }}>
                    {cat.estado}
                  </span>
                </td>
                <td style={styles.td}>
                  <button style={styles.btnEditar} onClick={() => abrirModalEditar(cat)}>
                    ✏️ Editar
                  </button>
                  <button style={styles.btnEliminar} onClick={() => eliminar(cat.id)}>
                    🗑️ Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalAbierto && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitulo}>
              {categoriaEditando ? 'Editar Categoría' : 'Nueva Categoría'}
            </h3>
            <div style={styles.campo}>
              <label style={styles.label}>Nombre</label>
              <input
                style={styles.input}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Nombre de la categoría"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Estado</label>
              <select
                style={styles.input}
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
              >
                <option value="ACTIVO">ACTIVO</option>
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
    alignItems: 'center', marginBottom: '16px'
  },
  total: { color: '#666', margin: 0 },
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
    padding: '30px', width: '400px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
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

export default Categorias
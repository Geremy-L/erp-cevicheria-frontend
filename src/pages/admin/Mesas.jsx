import { useState, useEffect } from 'react'
import { getMesas, crearMesa, actualizarMesa, eliminarMesa, cambiarEstadoMesa } from '../../api/mesas'

function Mesas() {
  const [mesas, setMesas] = useState([])
  const [modalAbierto, setModalAbierto] = useState(false)
  const [mesaEditando, setMesaEditando] = useState(null)
  const [form, setForm] = useState({ numeroMesa: '', capacidad: '', estado: 'DISPONIBLE' })
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    cargarMesas()
  }, [])

  const cargarMesas = async () => {
    try {
      const res = await getMesas()
      setMesas(res.data)
    } catch (err) {
      console.error('Error al cargar mesas', err)
    }
  }

  const abrirModalCrear = () => {
    setMesaEditando(null)
    setForm({ numeroMesa: '', capacidad: '', estado: 'DISPONIBLE' })
    setModalAbierto(true)
  }

  const abrirModalEditar = (mesa) => {
    setMesaEditando(mesa)
    setForm({ numeroMesa: mesa.numeroMesa, capacidad: mesa.capacidad, estado: mesa.estado })
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setMesaEditando(null)
  }

  const guardar = async () => {
    if (!form.numeroMesa || !form.capacidad) {
      setMensaje('Número de mesa y capacidad son obligatorios')
      return
    }
    try {
      if (mesaEditando) {
        await actualizarMesa(mesaEditando.id, form)
        setMensaje('Mesa actualizada correctamente')
      } else {
        await crearMesa(form)
        setMensaje('Mesa creada correctamente')
      }
      cerrarModal()
      cargarMesas()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al guardar la mesa')
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta mesa?')) return
    try {
      await eliminarMesa(id)
      setMensaje('Mesa eliminada correctamente')
      cargarMesas()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al eliminar la mesa')
    }
  }

  const colorEstado = (estado) => {
    if (estado === 'DISPONIBLE') return '#27ae60'
    if (estado === 'OCUPADA') return '#e74c3c'
    if (estado === 'RESERVADA') return '#f39c12'
    return '#95a5a6'
  }

  return (
    <div>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      <div style={styles.headerSeccion}>
        <p style={styles.total}>{mesas.length} mesas registradas</p>
        <button style={styles.btnAgregar} onClick={abrirModalCrear}>
          + Nueva Mesa
        </button>
      </div>

      {/* Tarjetas de mesas */}
      <div style={styles.grid}>
        {mesas.map(mesa => (
          <div key={mesa.id} style={{ ...styles.tarjeta, borderTop: `4px solid ${colorEstado(mesa.estado)}` }}>
            <div style={styles.tarjetaHeader}>
              <h3 style={styles.numeroMesa}>Mesa {mesa.numeroMesa}</h3>
              <span style={{ ...styles.badge, backgroundColor: colorEstado(mesa.estado) }}>
                {mesa.estado}
              </span>
            </div>
            <p style={styles.capacidad}>👥 Capacidad: {mesa.capacidad} personas</p>
            <div style={styles.tarjetaBotones}>
              <button style={styles.btnEditar} onClick={() => abrirModalEditar(mesa)}>
                ✏️ Editar
              </button>
              <button style={styles.btnEliminar} onClick={() => eliminar(mesa.id)}>
                🗑️ Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalAbierto && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitulo}>
              {mesaEditando ? 'Editar Mesa' : 'Nueva Mesa'}
            </h3>
            <div style={styles.campo}>
              <label style={styles.label}>Número de Mesa</label>
              <input
                style={styles.input}
                type="number"
                value={form.numeroMesa}
                onChange={(e) => setForm({ ...form, numeroMesa: e.target.value })}
                placeholder="Ej: 1"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Capacidad</label>
              <input
                style={styles.input}
                type="number"
                value={form.capacidad}
                onChange={(e) => setForm({ ...form, capacidad: e.target.value })}
                placeholder="Ej: 4"
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Estado</label>
              <select
                style={styles.input}
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
              >
                <option value="DISPONIBLE">DISPONIBLE</option>
                <option value="OCUPADA">OCUPADA</option>
                <option value="RESERVADA">RESERVADA</option>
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
    alignItems: 'center', marginBottom: '20px'
  },
  total: { color: '#666', margin: 0 },
  btnAgregar: {
    backgroundColor: '#e65c00', color: 'white', border: 'none',
    padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px'
  },
  tarjeta: {
    backgroundColor: 'white', borderRadius: '10px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  tarjetaHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  numeroMesa: { margin: 0, color: '#1a1a2e', fontSize: '18px' },
  badge: {
    color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold'
  },
  capacidad: { color: '#666', fontSize: '14px', margin: '0 0 16px' },
  tarjetaBotones: { display: 'flex', gap: '8px' },
  btnEditar: {
    flex: 1, backgroundColor: '#2980b9', color: 'white', border: 'none',
    padding: '6px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px'
  },
  btnEliminar: {
    flex: 1, backgroundColor: '#e74c3c', color: 'white', border: 'none',
    padding: '6px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px'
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

export default Mesas
import { useState, useEffect } from 'react'
import { getUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario } from '../../api/usuarios'
import { getRoles } from '../../api/roles'

function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])
  const [modalAbierto, setModalAbierto] = useState(false)
  const [usuarioEditando, setUsuarioEditando] = useState(null)
  const [form, setForm] = useState({
    nombre: '', apellido: '', dni: '', telefono: '',
    nombreUsuario: '', password: '', estado: 'ACTIVO', rolId: ''
  })
  const [mensaje, setMensaje] = useState('')
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    cargarUsuarios()
    cargarRoles()
  }, [])

  const cargarUsuarios = async () => {
    try {
      const res = await getUsuarios()
      setUsuarios(res.data)
    } catch (err) {
      console.error('Error al cargar usuarios', err)
    }
  }

  const cargarRoles = async () => {
    try {
      const res = await getRoles()
      setRoles(res.data)
    } catch (err) {
      console.error('Error al cargar roles', err)
    }
  }

  const abrirModalCrear = () => {
    setUsuarioEditando(null)
    setForm({
      nombre: '', apellido: '', dni: '', telefono: '',
      nombreUsuario: '', password: '', estado: 'ACTIVO', rolId: ''
    })
    setModalAbierto(true)
  }

  const abrirModalEditar = (usuario) => {
    setUsuarioEditando(usuario)
    setForm({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      dni: usuario.dni,
      telefono: usuario.telefono,
      nombreUsuario: usuario.nombreUsuario,
      password: '',
      estado: usuario.estado,
      rolId: usuario.rolId
    })
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setUsuarioEditando(null)
  }

  const guardar = async () => {
    if (!form.nombre || !form.apellido || !form.nombreUsuario || !form.rolId) {
      setMensaje('Nombre, apellido, usuario y rol son obligatorios')
      return
    }
    if (!usuarioEditando && !form.password) {
      setMensaje('La contraseña es obligatoria al crear un usuario')
      return
    }
    try {
      if (usuarioEditando) {
        await actualizarUsuario(usuarioEditando.id, form)
        setMensaje('Usuario actualizado correctamente')
      } else {
        await crearUsuario(form)
        setMensaje('Usuario creado correctamente')
      }
      cerrarModal()
      cargarUsuarios()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al guardar el usuario')
    }
  }

  const eliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return
    try {
      await eliminarUsuario(id)
      setMensaje('Usuario eliminado correctamente')
      cargarUsuarios()
      setTimeout(() => setMensaje(''), 3000)
    } catch (err) {
      setMensaje('Error al eliminar el usuario')
    }
  }

  const colorRol = (rol) => {
    if (rol === 'ADMIN') return '#8e44ad'
    if (rol === 'MOZO') return '#2980b9'
    if (rol === 'CAJERO') return '#27ae60'
    if (rol === 'COCINA') return '#e65c00'
    return '#95a5a6'
  }

  const usuariosFiltrados = usuarios.filter(u =>
    u.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.apellido?.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.nombreUsuario?.toLowerCase().includes(busqueda.toLowerCase()) ||
    u.rolNombre?.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div>
      {mensaje && <div style={styles.mensaje}>{mensaje}</div>}

      <div style={styles.headerSeccion}>
        <input
          style={styles.buscador}
          placeholder="🔍 Buscar por nombre, usuario o rol..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button style={styles.btnAgregar} onClick={abrirModalCrear}>
          + Nuevo Usuario
        </button>
      </div>

      <div style={styles.tablaContenedor}>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>DNI</th>
              <th style={styles.th}>Teléfono</th>
              <th style={styles.th}>Usuario</th>
              <th style={styles.th}>Rol</th>
              <th style={styles.th}>Estado</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.map(u => (
              <tr key={u.id} style={styles.tr}>
                <td style={styles.td}>{u.id}</td>
                <td style={styles.td}>{u.nombre} {u.apellido}</td>
                <td style={styles.td}>{u.dni}</td>
                <td style={styles.td}>{u.telefono}</td>
                <td style={styles.td}>{u.nombreUsuario}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, backgroundColor: colorRol(u.rolNombre) }}>
                    {u.rolNombre}
                  </span>
                </td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    backgroundColor: u.estado === 'ACTIVO' ? '#27ae60' : '#e74c3c'
                  }}>
                    {u.estado}
                  </span>
                </td>
                <td style={styles.td}>
                  <button style={styles.btnEditar} onClick={() => abrirModalEditar(u)}>
                    ✏️ Editar
                  </button>
                  <button style={styles.btnEliminar} onClick={() => eliminar(u.id)}>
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
              {usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}
            </h3>
            <div style={styles.grid2}>
              <div style={styles.campo}>
                <label style={styles.label}>Nombre</label>
                <input style={styles.input} value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Nombre" />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Apellido</label>
                <input style={styles.input} value={form.apellido}
                  onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                  placeholder="Apellido" />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>DNI</label>
                <input style={styles.input} value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                  placeholder="DNI" />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Teléfono</label>
                <input style={styles.input} value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  placeholder="Teléfono" />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Nombre de Usuario</label>
                <input style={styles.input} value={form.nombreUsuario}
                  onChange={(e) => setForm({ ...form, nombreUsuario: e.target.value })}
                  placeholder="Nombre de usuario" />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>
                  {usuarioEditando ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                </label>
                <input style={styles.input} type="password" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={usuarioEditando ? 'Dejar vacío para no cambiar' : 'Contraseña'} />
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Rol</label>
                <select style={styles.input} value={form.rolId}
                  onChange={(e) => setForm({ ...form, rolId: e.target.value })}>
                  <option value="">Selecciona un rol</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.nombre}</option>
                  ))}
                </select>
              </div>
              <div style={styles.campo}>
                <label style={styles.label}>Estado</label>
                <select style={styles.input} value={form.estado}
                  onChange={(e) => setForm({ ...form, estado: e.target.value })}>
                  <option value="ACTIVO">ACTIVO</option>
                  <option value="INACTIVO">INACTIVO</option>
                </select>
              </div>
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
    backgroundColor: 'white', borderRadius: '10px', padding: '30px',
    width: '600px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    maxHeight: '90vh', overflowY: 'auto'
  },
  modalTitulo: { margin: '0 0 20px', color: '#1a1a2e' },
  grid2: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px'
  },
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

export default Usuarios
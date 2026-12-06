import { useState, useEffect } from 'react'
import { getMesas } from '../../api/mesas'

function MesasMozo({ onCrearPedido }) {
  const [mesas, setMesas] = useState([])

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

  const colorEstado = (estado) => {
    if (estado === 'DISPONIBLE') return '#27ae60'
    if (estado === 'OCUPADA') return '#e74c3c'
    if (estado === 'RESERVADA') return '#f39c12'
    return '#95a5a6'
  }

  return (
    <div>
      <div style={styles.resumen}>
        <div style={styles.stat}>
          <span style={styles.statNum}>{mesas.filter(m => m.estado === 'DISPONIBLE').length}</span>
          <span style={styles.statLabel}>Disponibles</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statNum, color: '#e74c3c' }}>{mesas.filter(m => m.estado === 'OCUPADA').length}</span>
          <span style={styles.statLabel}>Ocupadas</span>
        </div>
        <div style={styles.stat}>
          <span style={{ ...styles.statNum, color: '#f39c12' }}>{mesas.filter(m => m.estado === 'RESERVADA').length}</span>
          <span style={styles.statLabel}>Reservadas</span>
        </div>
      </div>

      <div style={styles.grid}>
        {mesas.map(mesa => (
          <div key={mesa.id} style={{ ...styles.tarjeta, borderTop: `4px solid ${colorEstado(mesa.estado)}` }}>
            <div style={styles.tarjetaHeader}>
              <h3 style={styles.numeroMesa}>Mesa {mesa.numeroMesa}</h3>
              <span style={{ ...styles.badge, backgroundColor: colorEstado(mesa.estado) }}>
                {mesa.estado}
              </span>
            </div>
            <p style={styles.capacidad}>👥 {mesa.capacidad} personas</p>
            {mesa.estado === 'DISPONIBLE' && (
              <button style={styles.btnPedido} onClick={onCrearPedido}>
                ➕ Crear Pedido
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  resumen: {
    display: 'flex', gap: '20px', marginBottom: '24px'
  },
  stat: {
    backgroundColor: 'white', borderRadius: '10px', padding: '16px 24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex',
    flexDirection: 'column', alignItems: 'center', minWidth: '100px'
  },
  statNum: { fontSize: '28px', fontWeight: 'bold', color: '#27ae60' },
  statLabel: { fontSize: '12px', color: '#888', marginTop: '4px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' },
  tarjeta: {
    backgroundColor: 'white', borderRadius: '10px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  tarjetaHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  numeroMesa: { margin: 0, color: '#1a1a2e' },
  badge: { color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' },
  capacidad: { color: '#666', fontSize: '14px', margin: '0 0 12px' },
  btnPedido: {
    width: '100%', padding: '8px', backgroundColor: '#e65c00',
    color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
  },
}

export default MesasMozo
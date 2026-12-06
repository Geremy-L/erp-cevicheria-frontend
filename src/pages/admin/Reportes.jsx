import { useState, useEffect } from 'react'
import { getPedidos } from '../../api/reportes'
import { generarExcelReporte } from '../../utils/generarExcel'

function Reportes() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [generando, setGenerando] = useState(false)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const res = await getPedidos()
      setPedidos(res.data)
    } catch (err) {
      console.error('Error al cargar reportes', err)
    } finally {
      setCargando(false)
    }
  }

  const handleDescargarExcel = async () => {
    if (pedidos.length === 0) return alert('No hay datos para exportar.')
    setGenerando(true)
    try {
      await generarExcelReporte(pedidos)
    } catch (err) {
      console.error('Error al generar Excel', err)
      alert('Ocurrió un error al generar el reporte.')
    } finally {
      setGenerando(false)
    }
  }

  // Pedidos de hoy
  const hoy = new Date().toLocaleDateString('es-PE')
  const pedidosHoy = pedidos.filter(p =>
    new Date(p.fechaHora).toLocaleDateString('es-PE') === hoy
  )

  const ingresosHoy = pedidosHoy
    .filter(p => p.estado === 'PAGADO')
    .reduce((acc, p) => acc + Number(p.total), 0)

  const ingresosTotal = pedidos
    .filter(p => p.estado === 'PAGADO')
    .reduce((acc, p) => acc + Number(p.total), 0)

  const porEstado = {
    PENDIENTE:      pedidos.filter(p => p.estado === 'PENDIENTE').length,
    EN_PREPARACION: pedidos.filter(p => p.estado === 'EN_PREPARACION').length,
    LISTO:          pedidos.filter(p => p.estado === 'LISTO').length,
    ENTREGADO:      pedidos.filter(p => p.estado === 'ENTREGADO').length,
    PAGADO:         pedidos.filter(p => p.estado === 'PAGADO').length,
  }

  const productosMap = {}
  pedidos.forEach(p => {
    p.detalles?.forEach(d => {
      if (!productosMap[d.productoNombre]) {
        productosMap[d.productoNombre] = { cantidad: 0, ingresos: 0 }
      }
      productosMap[d.productoNombre].cantidad += d.cantidad
      productosMap[d.productoNombre].ingresos += Number(d.subtotal)
    })
  })

  const topProductos = Object.entries(productosMap)
    .map(([nombre, data]) => ({ nombre, ...data }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 5)

  const ultimos7Dias = []
  for (let i = 6; i >= 0; i--) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - i)
    const fechaStr = fecha.toLocaleDateString('es-PE')
    const pedidosDia = pedidos.filter(p =>
      new Date(p.fechaHora).toLocaleDateString('es-PE') === fechaStr
    )
    ultimos7Dias.push({
      fecha: fecha.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' }),
      cantidad: pedidosDia.length,
      ingresos: pedidosDia
        .filter(p => p.estado === 'PAGADO')
        .reduce((acc, p) => acc + Number(p.total), 0)
    })
  }

  const maxCantidad = Math.max(...ultimos7Dias.map(d => d.cantidad), 1)

  if (cargando) return <div style={styles.cargando}>Cargando reportes...</div>

  return (
    <div>
      {/* ── BARRA SUPERIOR ── */}
      <div style={styles.topBar}>
        <h2 style={styles.pageTitle}>📊 Reportes</h2>
        <button
          onClick={handleDescargarExcel}
          disabled={generando}
          style={{ ...styles.btnExcel, ...(generando ? styles.btnExcelDisabled : {}) }}
        >
          {generando ? (
            <>
              <span style={styles.spinnerIcon}>⏳</span> Generando...
            </>
          ) : (
            <>
              <span style={styles.excelIcon}>⬇️</span> Descargar Excel
            </>
          )}
        </button>
      </div>

      {/* Tarjetas resumen */}
      <div style={styles.tarjetasGrid}>
        <TarjetaStat titulo="Pedidos Hoy"    valor={pedidosHoy.length}              color="#e65c00" icon="📋" />
        <TarjetaStat titulo="Ingresos Hoy"   valor={`S/ ${ingresosHoy.toFixed(2)}`} color="#27ae60" icon="💰" />
        <TarjetaStat titulo="Total Pedidos"  valor={pedidos.length}                 color="#2980b9" icon="📊" />
        <TarjetaStat titulo="Ingresos Total" valor={`S/ ${ingresosTotal.toFixed(2)}`} color="#8e44ad" icon="💵" />
      </div>

      <div style={styles.dobleGrid}>
        {/* Pedidos por estado */}
        <div style={styles.card}>
          <h3 style={styles.cardTitulo}>📊 Pedidos por Estado</h3>
          {Object.entries(porEstado).map(([estado, cantidad]) => (
            <div key={estado} style={styles.barraFila}>
              <span style={styles.barraLabel}>{estado}</span>
              <div style={styles.barraContenedor}>
                <div style={{
                  ...styles.barra,
                  width: `${(cantidad / (pedidos.length || 1)) * 100}%`,
                  backgroundColor: colorEstado(estado)
                }} />
              </div>
              <span style={styles.barraCantidad}>{cantidad}</span>
            </div>
          ))}
        </div>

        {/* Top productos */}
        <div style={styles.card}>
          <h3 style={styles.cardTitulo}>🏆 Top 5 Productos Más Vendidos</h3>
          {topProductos.length === 0
            ? <p style={styles.sinDatos}>Sin datos aún</p>
            : topProductos.map((prod, i) => (
              <div key={prod.nombre} style={styles.productoFila}>
                <span style={styles.productoRanking}>#{i + 1}</span>
                <div style={styles.productoInfo}>
                  <span style={styles.productoNombre}>{prod.nombre}</span>
                  <span style={styles.productoSub}>{prod.cantidad} unidades vendidas</span>
                </div>
                <span style={styles.productoIngreso}>S/ {prod.ingresos.toFixed(2)}</span>
              </div>
            ))
          }
        </div>
      </div>

      {/* Gráfico últimos 7 días */}
      <div style={styles.card}>
        <h3 style={styles.cardTitulo}>📅 Pedidos Últimos 7 Días</h3>
        <div style={styles.grafico}>
          {ultimos7Dias.map((dia, i) => (
            <div key={i} style={styles.barraVerticalContenedor}>
              <span style={styles.barraVerticalValor}>{dia.cantidad}</span>
              <div style={styles.barraVerticalWrapper}>
                <div style={{
                  ...styles.barraVertical,
                  height: `${(dia.cantidad / maxCantidad) * 100}%`,
                }} />
              </div>
              <span style={styles.barraVerticalLabel}>{dia.fecha}</span>
              <span style={styles.barraVerticalIngreso}>S/{dia.ingresos.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla últimos pedidos */}
      <div style={styles.card}>
        <h3 style={styles.cardTitulo}>🕐 Últimos 10 Pedidos</h3>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Fecha</th>
              <th style={styles.th}>Mesa</th>
              <th style={styles.th}>Mozo</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.slice(-10).reverse().map(p => (
              <tr key={p.id} style={styles.tr}>
                <td style={styles.td}>#{p.id}</td>
                <td style={styles.td}>{new Date(p.fechaHora).toLocaleString('es-PE')}</td>
                <td style={styles.td}>Mesa {p.numeroMesa}</td>
                <td style={styles.td}>{p.usuarioNombre}</td>
                <td style={styles.td}>S/ {Number(p.total).toFixed(2)}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, backgroundColor: colorEstado(p.estado) }}>
                    {p.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TarjetaStat({ titulo, valor, color, icon }) {
  return (
    <div style={{ ...styles.tarjeta, borderTop: `4px solid ${color}` }}>
      <div style={styles.tarjetaIcon}>{icon}</div>
      <div>
        <p style={styles.tarjetaTitulo}>{titulo}</p>
        <p style={{ ...styles.tarjetaValor, color }}>{valor}</p>
      </div>
    </div>
  )
}

const colorEstado = (estado) => {
  if (estado === 'PENDIENTE') return '#f39c12'
  if (estado === 'EN_PREPARACION') return '#2980b9'
  if (estado === 'LISTO') return '#27ae60'
  if (estado === 'ENTREGADO') return '#95a5a6'
  if (estado === 'PAGADO') return '#e65c00'
  return '#95a5a6'
}

const styles = {
  cargando: { textAlign: 'center', padding: '40px', color: '#666' },

  topBar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '24px',
  },
  pageTitle: { margin: 0, color: '#1a1a2e', fontSize: '20px' },

  btnExcel: {
    display: 'flex', alignItems: 'center', gap: '8px',
    backgroundColor: '#1D6F42',  // verde Excel
    color: 'white',
    border: 'none', borderRadius: '8px',
    padding: '10px 20px', fontSize: '14px', fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(29,111,66,0.35)',
    transition: 'background 0.2s, transform 0.1s',
  },
  btnExcelDisabled: {
    backgroundColor: '#aaa', cursor: 'not-allowed', boxShadow: 'none',
  },
  excelIcon:  { fontSize: '16px' },
  spinnerIcon:{ fontSize: '16px' },

  tarjetasGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px', marginBottom: '24px'
  },
  tarjeta: {
    backgroundColor: 'white', borderRadius: '10px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '16px'
  },
  tarjetaIcon:  { fontSize: '32px' },
  tarjetaTitulo:{ margin: 0, color: '#888', fontSize: '13px' },
  tarjetaValor: { margin: '4px 0 0', fontSize: '22px', fontWeight: 'bold' },
  dobleGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px'
  },
  card: {
    backgroundColor: 'white', borderRadius: '10px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px'
  },
  cardTitulo: { margin: '0 0 20px', color: '#1a1a2e', fontSize: '16px' },
  barraFila:  { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' },
  barraLabel: { width: '130px', fontSize: '12px', color: '#555', fontWeight: 'bold' },
  barraContenedor: { flex: 1, backgroundColor: '#f0f0f0', borderRadius: '4px', height: '12px' },
  barra:      { height: '12px', borderRadius: '4px', transition: 'width 0.3s' },
  barraCantidad: { width: '30px', textAlign: 'right', fontSize: '13px', fontWeight: 'bold', color: '#333' },
  productoFila: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 0', borderBottom: '1px solid #f0f0f0'
  },
  productoRanking: {
    width: '28px', height: '28px', backgroundColor: '#e65c00', color: 'white',
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: 'bold', flexShrink: 0
  },
  productoInfo:   { flex: 1, display: 'flex', flexDirection: 'column' },
  productoNombre: { fontSize: '14px', fontWeight: 'bold', color: '#333' },
  productoSub:    { fontSize: '12px', color: '#888' },
  productoIngreso:{ fontSize: '14px', fontWeight: 'bold', color: '#27ae60' },
  sinDatos:       { color: '#888', textAlign: 'center', padding: '20px' },
  grafico: {
    display: 'flex', alignItems: 'flex-end', gap: '12px',
    height: '180px', padding: '0 8px'
  },
  barraVerticalContenedor: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', height: '100%'
  },
  barraVerticalValor: { fontSize: '12px', fontWeight: 'bold', color: '#333', marginBottom: '4px' },
  barraVerticalWrapper: {
    flex: 1, width: '100%', display: 'flex',
    alignItems: 'flex-end', backgroundColor: '#f0f0f0', borderRadius: '4px'
  },
  barraVertical: {
    width: '100%', backgroundColor: '#e65c00',
    borderRadius: '4px', transition: 'height 0.3s'
  },
  barraVerticalLabel:   { fontSize: '11px', color: '#666', marginTop: '6px', textAlign: 'center' },
  barraVerticalIngreso: { fontSize: '10px', color: '#27ae60', fontWeight: 'bold' },
  tabla:  { width: '100%', borderCollapse: 'collapse' },
  thead:  { backgroundColor: '#1a1a2e' },
  th:     { color: 'white', padding: '12px 16px', textAlign: 'left', fontSize: '13px' },
  tr:     { borderBottom: '1px solid #f0f0f0' },
  td:     { padding: '10px 16px', fontSize: '13px', color: '#333' },
  badge:  { color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' },
}

export default Reportes
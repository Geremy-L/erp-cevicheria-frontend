import { useState } from 'react'
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js'
import { confirmarPago } from '../../api/stripe'

function FormularioPago({ pedido, onPagoExitoso }) {
  const stripe = useStripe()
  const elements = useElements()
  const [tipoComprobante, setTipoComprobante] = useState('BOLETA')
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [exitoso, setExitoso] = useState(false)

  const procesarPago = async () => {
    if (!stripe || !elements) return
    setProcesando(true)
    setMensaje('')

    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: elements.getElement(CardElement),
        billing_details: { name: pedido.clienteNombre || 'Cliente El Rico Piura' }
      })

      if (error) {
        setMensaje('❌ Error: ' + error.message)
        setProcesando(false)
        return
      }

      const res = await confirmarPago({
        paymentMethodId: paymentMethod.id,
        pedidoId: pedido.id,
        tipoPago: 'TARJETA',
        tipoComprobante
      })

      if (res.data.status === 'succeeded') {
        setExitoso(true)
        setMensaje('✅ Pago procesado correctamente')
        setTimeout(() => onPagoExitoso(), 2000)
      }
    } catch (err) {
      setMensaje('❌ Error: ' + (err.response?.data?.error || err.message))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div style={styles.contenedor}>
      <h3 style={styles.titulo}>💳 Cobrar Pedido #{pedido.id}</h3>

      <div style={styles.infoGrid}>
        <div><strong>Mesa:</strong> Mesa {pedido.numeroMesa}</div>
        <div><strong>Cliente:</strong> {pedido.clienteNombre || 'Sin cliente'}</div>
        <div><strong>Mozo:</strong> {pedido.usuarioNombre}</div>
        <div><strong>Fecha:</strong> {new Date(pedido.fechaHora).toLocaleString('es-PE')}</div>
      </div>

      <h4 style={styles.subtitulo}>Productos</h4>
      <div style={styles.detalles}>
        {pedido.detalles?.map(d => (
          <div key={d.id} style={styles.detalleItem}>
            <span style={styles.detalleNombre}>{d.productoNombre}</span>
            <span style={styles.detalleCantidad}>x{d.cantidad}</span>
            <span style={styles.detalleSubtotal}>S/ {Number(d.subtotal).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div style={styles.totalLinea}>
        <span style={styles.totalLabel}>TOTAL A COBRAR:</span>
        <span style={styles.totalMonto}>S/ {Number(pedido.total).toFixed(2)}</span>
      </div>

      {!exitoso && (
        <>
          <div style={styles.campo}>
            <label style={styles.label}>Tipo de Comprobante</label>
            <div style={styles.opciones}>
              {['BOLETA', 'FACTURA', 'SIN_COMPROBANTE'].map(tipo => (
                <button key={tipo}
                  style={{
                    ...styles.btnOpcion,
                    backgroundColor: tipoComprobante === tipo ? '#1a1a2e' : 'white',
                    color: tipoComprobante === tipo ? 'white' : '#333'
                  }}
                  onClick={() => setTipoComprobante(tipo)}
                >{tipo}</button>
              ))}
            </div>
          </div>

          <div style={styles.campo}>
            <label style={styles.label}>💳 Datos de la Tarjeta</label>
            <div style={styles.cardContainer}>
              <CardElement options={{
                style: {
                  base: { fontSize: '16px', color: '#333', '::placeholder': { color: '#aaa' } },
                  invalid: { color: '#e74c3c' }
                }
              }} />
            </div>
            <p style={styles.cardHint}>
              Tarjeta de prueba: <strong>4242 4242 4242 4242</strong> | Exp: 12/28 | CVC: 123
            </p>
          </div>

          {mensaje && (
            <div style={{
              ...styles.mensaje,
              backgroundColor: mensaje.includes('✅') ? '#d4edda' : '#f8d7da',
              color: mensaje.includes('✅') ? '#155724' : '#721c24'
            }}>{mensaje}</div>
          )}

          <button
            style={{ ...styles.btnCobrar, opacity: procesando ? 0.7 : 1 }}
            onClick={procesarPago}
            disabled={procesando || !stripe}
          >
            {procesando ? '⏳ Procesando...' : `💳 Pagar S/ ${Number(pedido.total).toFixed(2)}`}
          </button>
        </>
      )}

      {exitoso && (
        <div style={styles.exitoContainer}>
          <div style={styles.exitoIcon}>✅</div>
          <h3 style={styles.exitoTitulo}>Pago Exitoso</h3>
          <p style={styles.exitoTexto}>El pago fue procesado y el comprobante emitido correctamente.</p>
        </div>
      )}
    </div>
  )
}

const styles = {
  contenedor: { backgroundColor: 'white', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  titulo: { margin: '0 0 20px', color: '#1a1a2e' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', backgroundColor: '#f9f9f9', padding: '16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
  subtitulo: { margin: '0 0 12px', color: '#333' },
  detalles: { marginBottom: '16px' },
  detalleItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' },
  detalleNombre: { flex: 1, fontSize: '14px', color: '#333' },
  detalleCantidad: { color: '#e65c00', fontWeight: 'bold', marginRight: '12px' },
  detalleSubtotal: { color: '#27ae60', fontWeight: 'bold' },
  totalLinea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', backgroundColor: '#1a1a2e', borderRadius: '8px', marginBottom: '20px' },
  totalLabel: { color: 'white', fontWeight: 'bold', fontSize: '14px' },
  totalMonto: { color: '#e65c00', fontWeight: 'bold', fontSize: '24px' },
  campo: { marginBottom: '16px' },
  label: { fontSize: '14px', fontWeight: 'bold', color: '#555', marginBottom: '8px', display: 'block' },
  opciones: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  btnOpcion: { padding: '8px 16px', borderRadius: '6px', border: '1px solid #ddd', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' },
  cardContainer: { border: '1px solid #ddd', borderRadius: '8px', padding: '14px', backgroundColor: '#fafafa' },
  cardHint: { fontSize: '12px', color: '#888', marginTop: '8px', backgroundColor: '#fff8e1', padding: '8px', borderRadius: '4px' },
  mensaje: { padding: '12px 16px', borderRadius: '6px', marginBottom: '12px', fontWeight: 'bold' },
  btnCobrar: { width: '100%', padding: '14px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' },
  exitoContainer: { textAlign: 'center', padding: '40px 20px' },
  exitoIcon: { fontSize: '64px', marginBottom: '16px' },
  exitoTitulo: { color: '#27ae60', margin: '0 0 8px' },
  exitoTexto: { color: '#666', fontSize: '14px' },
}

export default FormularioPago
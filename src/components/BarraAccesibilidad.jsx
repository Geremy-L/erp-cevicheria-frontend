import { useAccesibilidad } from '../context/AccesibilidadContext'

function BarraAccesibilidad() {
  const { altoContraste, toggleAltoContraste, tamanoTexto, cambiarTamano, tema } = useAccesibilidad()

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '6px 20px', flexWrap: 'wrap',
      backgroundColor: altoContraste ? '#111' : '#16213e',
      borderBottom: `2px solid ${tema.primario}`
    }}>
      <span style={{ color: tema.primario, fontWeight: 'bold', fontSize: '13px' }}>
        ♿ Accesibilidad:
      </span>

      <button
        style={{
          padding: '4px 12px', borderRadius: '20px', cursor: 'pointer',
          fontWeight: 'bold', fontSize: '13px',
          backgroundColor: altoContraste ? tema.primario : 'transparent',
          color: altoContraste ? '#000' : tema.primario,
          border: `1px solid ${tema.primario}`
        }}
        onClick={toggleAltoContraste}
        title="Activar/desactivar alto contraste"
      >
        {altoContraste ? '🌑 Contraste ON' : '🌕 Contraste OFF'}
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ color: tema.primario, fontSize: '12px' }}>Texto:</span>
        {[
          { key: 'normal', label: 'A', size: '13px' },
          { key: 'grande', label: 'A', size: '16px' },
          { key: 'extragrande', label: 'A', size: '19px' },
        ].map(op => (
          <button
            key={op.key}
            style={{
              width: '32px', height: '32px', borderRadius: '6px',
              cursor: 'pointer', fontWeight: 'bold',
              fontSize: op.size,
              backgroundColor: tamanoTexto === op.key ? tema.primario : 'transparent',
              color: tamanoTexto === op.key ? '#000' : tema.primario,
              border: `1px solid ${tema.primario}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            onClick={() => cambiarTamano(op.key)}
            title={`Tamaño ${op.key}`}
          >
            {op.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default BarraAccesibilidad
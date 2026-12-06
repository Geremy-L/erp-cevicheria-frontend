import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/auth'

function Login() {
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = await login(nombreUsuario, password)
      localStorage.setItem('token', data.token)
      localStorage.setItem('rol', data.rol)
      localStorage.setItem('nombre', data.nombre)

      if (data.rol === 'ADMIN') navigate('/admin')
      else if (data.rol === 'MOZO') navigate('/mozo')
      else if (data.rol === 'COCINA') navigate('/cocina')
      else if (data.rol === 'CAJERO') navigate('/cajero')
    } catch (err) {
      setError('Usuario o contraseña incorrectos')
    }
  }

  return (
    <div style={styles.contenedor}>

      {/* Panel izquierdo - Imagen ceviche */}
      <div style={styles.panelImagen}>
        <div style={styles.overlay}>
          <div style={styles.overlayContenido}>
            <h1 style={styles.overlayTitulo}> El Rico Piura</h1>
            <p style={styles.overlaySubtitulo}>
              Los mejores ceviches y mariscos en Lima - Sta. Clara
            </p>
            <div style={styles.badges}>
              <span style={styles.badge}>🦐 Mariscos frescos</span>
              <span style={styles.badge}>🍋 Ceviche auténtico</span>
              <span style={styles.badge}>👨‍🍳 Tradición piurana</span>
            </div>
          </div>
        </div>
      </div>

      {/* Panel central - Formulario */}
      <div style={styles.panelForm}>
        <div style={styles.card}>
          <div style={styles.logoContenedor}>
            <div style={styles.logoIcono}></div>
            <h2 style={styles.titulo}>El Rico Piura</h2>
            <p style={styles.subtitulo}>Sistema De Gestion Integral</p>
          </div>

          <form onSubmit={handleLogin}>
            <div style={styles.campo}>
              <label style={styles.label}>Usuario</label>
              <input
                style={styles.input}
                type="text"
                value={nombreUsuario}
                onChange={(e) => setNombreUsuario(e.target.value)}
                placeholder="Ingresa tu usuario"
                required
              />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Contraseña</label>
              <input
                style={styles.input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>
            {error && <p style={styles.error}>{error}</p>}
            <button style={styles.boton} type="submit">Ingresar</button>
          </form>

          <p style={styles.footer}>© 2026 El Rico Piura — Todos los derechos reservados</p>
        </div>
      </div>

      {/* Panel derecho - Foto del restaurante */}
      <div style={styles.panelRestaurante}>
        <div style={styles.overlayRestaurante}>
          <div style={styles.restauranteContenido}>
            <h2 style={styles.restauranteTitulo}>Nuestro Restaurante</h2>
            <p style={styles.restauranteSubtitulo}>
              Ambiente acogedor y familiar en el corazón de Piura
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .login-panel-restaurante { display: none !important; }
        }
        @media (max-width: 768px) {
          .login-contenedor { flex-direction: column !important; }
          .login-panel-imagen { min-height: 200px !important; flex: none !important; }
          .login-panel-form { width: 100% !important; min-width: unset !important; }
        }
      `}</style>
    </div>
  )
}

const styles = {
  contenedor: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Segoe UI', sans-serif",
  },

  /* ── Panel izquierdo ── */
  panelImagen: {
    flex: 1,
    minWidth: '260px',
    backgroundImage: 'url(https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=1200)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  overlay: {
    position: 'absolute', inset: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  overlayContenido: {
    textAlign: 'center', padding: '40px', color: 'white',
  },
  overlayTitulo: {
    fontSize: '38px', fontWeight: 'bold',
    color: '#e65c00', margin: '0 0 16px',
  },
  overlaySubtitulo: {
    fontSize: '16px', color: '#f0f0f0',
    margin: '0 0 28px', lineHeight: '1.6',
  },
  badges: {
    display: 'flex', flexDirection: 'column',
    gap: '10px', alignItems: 'center',
  },
  badge: {
    backgroundColor: 'rgba(230,92,0,0.85)',
    color: 'white', padding: '8px 20px',
    borderRadius: '20px', fontSize: '13px', fontWeight: 'bold',
  },

  /* ── Panel central (formulario) ── */
  panelForm: {
    width: '420px',
    minWidth: '320px',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    boxSizing: 'border-box',
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '16px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '340px',
    boxSizing: 'border-box',
  },
  logoContenedor: { textAlign: 'center', marginBottom: '28px' },
  logoIcono: { fontSize: '48px', marginBottom: '8px' },
  titulo: { margin: '0 0 4px', color: '#e65c00', fontSize: '22px', fontWeight: 'bold' },
  subtitulo: { margin: 0, color: '#888', fontSize: '13px' },
  campo: {
    marginBottom: '16px',
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  label: { fontSize: '14px', fontWeight: 'bold', color: '#555' },
  input: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    width: '100%',
  },
  boton: {
    width: '100%', padding: '12px',
    backgroundColor: '#e65c00',
    color: 'white', border: 'none',
    borderRadius: '8px', fontSize: '16px',
    cursor: 'pointer', marginTop: '8px', fontWeight: 'bold',
  },
  error: {
    color: '#d32f2f', fontSize: '13px',
    textAlign: 'center', marginBottom: '8px',
    backgroundColor: '#fdecea',
    padding: '8px', borderRadius: '6px',
  },
  footer: {
    textAlign: 'center', color: '#aaa',
    fontSize: '11px', marginTop: '24px',
  },

  /* ── Panel derecho (foto restaurante) ── */
  panelRestaurante: {
    flex: 1,
    minWidth: '1250px',
    backgroundImage: 'url(/src/assets/restaurante.png)',
    backgroundSize: 'cover',
    backgroundPosition: 'center top',
    position: 'relative',
  },
  overlayRestaurante: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
  },
  restauranteContenido: {
    textAlign: 'center',
    padding: '32px',
    color: 'white',
  },
  restauranteTitulo: {
    fontSize: '24px', fontWeight: 'bold',
    color: '#ffb347', margin: '0 0 8px',
  },
  restauranteSubtitulo: {
    fontSize: '14px', color: '#f0f0f0',
    margin: 0, lineHeight: '1.5',
  },
}

export default Login
import { createContext, useContext, useState } from 'react'

const AccesibilidadContext = createContext()

export function AccesibilidadProvider({ children }) {
  const [altoContraste, setAltoContraste] = useState(false)
  const [tamanoTexto, setTamanoTexto] = useState('normal')

  const toggleAltoContraste = () => setAltoContraste(!altoContraste)
  const cambiarTamano = (tamano) => setTamanoTexto(tamano)

  const tamanoValor = {
    normal: '14px',
    grande: '17px',
    extragrande: '20px'
  }

  const tema = {
    fondo: altoContraste ? '#000000' : '#f5f5f5',
    sidebar: altoContraste ? '#000000' : '#1a1a2e',
    sidebarBorde: altoContraste ? '#ffffff' : '#333',
    header: altoContraste ? '#000000' : '#ffffff',
    tarjeta: altoContraste ? '#111111' : '#ffffff',
    texto: altoContraste ? '#ffffff' : '#333333',
    textoSecundario: altoContraste ? '#ffff00' : '#666666',
    textoMenu: altoContraste ? '#ffffff' : '#ffffff',
    primario: altoContraste ? '#ffff00' : '#e65c00',
    borde: altoContraste ? '#ffffff' : '#dddddd',
    exito: altoContraste ? '#00ff00' : '#27ae60',
    peligro: altoContraste ? '#ff4444' : '#e74c3c',
    info: altoContraste ? '#00ffff' : '#2980b9',
    fontSize: tamanoValor[tamanoTexto]
  }

  return (
    <AccesibilidadContext.Provider value={{
      altoContraste, toggleAltoContraste,
      tamanoTexto, cambiarTamano, tema
    }}>
      {children}
    </AccesibilidadContext.Provider>
  )
}

export function useAccesibilidad() {
  return useContext(AccesibilidadContext)
}
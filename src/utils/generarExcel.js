
import * as XLSX from 'xlsx'

const COLOR = {
  NARANJA:     'FFE65C00',
  NARANJA_CLR: 'FFFFF3E0',
  VERDE:       'FF27AE60',
  VERDE_CLR:   'FFE8F5E9',
  AZUL:        'FF1A1A2E',
  GRIS_HDR:    'FF2C3E50',
  BLANCO:      'FFFFFFFF',
  GRIS_CLR:    'FFF8F9FA',
  MORADO:      'FF8E44AD',
}

const ESTADO_COLOR = {
  PENDIENTE:      'FFF39C12',
  EN_PREPARACION: 'FF2980B9',
  LISTO:          'FF27AE60',
  ENTREGADO:      'FF95A5A6',
  PAGADO:         'FFE65C00',
}

// Estilo base para celdas de encabezado
const hdrStyle = (bgColor = COLOR.GRIS_HDR) => ({
  font:      { name: 'Arial', bold: true, color: { rgb: 'FFFFFFFF' }, sz: 11 },
  fill:      { patternType: 'solid', fgColor: { rgb: bgColor } },
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
  border:    borde(),
})

// Estilo base para celdas de datos
const datStyle = (opts = {}) => ({
  font:      { name: 'Arial', bold: opts.bold || false, color: { rgb: opts.color || 'FF333333' }, sz: 10 },
  fill:      { patternType: 'solid', fgColor: { rgb: opts.bg || COLOR.BLANCO } },
  alignment: { horizontal: opts.align || 'left', vertical: 'center' },
  border:    borde(),
  ...(opts.numFmt ? { numFmt: opts.numFmt } : {}),
})

const borde = () => {
  const s = { style: 'thin', color: { rgb: 'FFDEE2E6' } }
  return { top: s, bottom: s, left: s, right: s }
}

// Celda con valor y estilo
const C = (v, style) => ({ v, s: style, t: typeof v === 'number' ? 'n' : 's' })

export function generarExcelReporte(pedidos) {
  const wb = XLSX.utils.book_new()
  const hoy = new Date()
  const fechaStr = hoy.toLocaleDateString('es-PE', { day:'2-digit', month:'long', year:'numeric' })

  // ──────────────────────────────────────────
  // CÁLCULOS GLOBALES
  // ──────────────────────────────────────────
  const hoyStr = hoy.toLocaleDateString('es-PE')
  const pedidosHoy   = pedidos.filter(p => new Date(p.fechaHora).toLocaleDateString('es-PE') === hoyStr)
  const ingresosHoy  = pedidosHoy.filter(p => p.estado === 'PAGADO').reduce((a, p) => a + Number(p.total), 0)
  const ingresosTotal= pedidos.filter(p => p.estado === 'PAGADO').reduce((a, p) => a + Number(p.total), 0)

  const porEstado = {}
  ;['PENDIENTE','EN_PREPARACION','LISTO','ENTREGADO','PAGADO'].forEach(e => {
    porEstado[e] = pedidos.filter(p => p.estado === e).length
  })

  // Últimos 7 días
  const ultimos7 = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const dStr = d.toLocaleDateString('es-PE')
    const dias = pedidos.filter(p => new Date(p.fechaHora).toLocaleDateString('es-PE') === dStr)
    const pagados = dias.filter(p => p.estado === 'PAGADO')
    const ingresos = pagados.reduce((a, p) => a + Number(p.total), 0)
    ultimos7.push({
      fecha:    dStr,
      dia:      d.toLocaleDateString('es-PE', { weekday: 'long' }),
      total:    dias.length,
      pagados:  pagados.length,
      ingresos,
      ticket:   pagados.length > 0 ? ingresos / pagados.length : 0,
    })
  }

  // Top productos
  const prodMap = {}
  pedidos.forEach(p => p.detalles?.forEach(d => {
    if (!prodMap[d.productoNombre]) prodMap[d.productoNombre] = { cant: 0, ing: 0 }
    prodMap[d.productoNombre].cant += d.cantidad
    prodMap[d.productoNombre].ing  += Number(d.subtotal)
  }))
  const topProds = Object.entries(prodMap)
    .map(([n, v]) => ({ nombre: n, ...v }))
    .sort((a, b) => b.cant - a.cant)

  // ──────────────────────────────────────────
  // HOJA 1 — RESUMEN EJECUTIVO
  // ──────────────────────────────────────────
  const ws1 = {}
  const merge1 = []

  const addMerge = (r1, c1, r2, c2) => merge1.push({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } })

  // Título (fila 0)
  ws1['A1'] = C(`REPORTE DE INGRESOS Y PEDIDOS — ${fechaStr}`, {
    font: { name:'Arial', bold:true, color:{ rgb:COLOR.BLANCO }, sz:16 },
    fill: { patternType:'solid', fgColor:{ rgb:COLOR.NARANJA } },
    alignment: { horizontal:'center', vertical:'center' },
  })
  addMerge(0,0,0,7)

  // Subtítulo (fila 1)
  ws1['A2'] = C('Generado automáticamente desde el sistema de gestión', {
    font: { name:'Arial', italic:true, color:{ rgb:'FF888888' }, sz:10 },
    fill: { patternType:'solid', fgColor:{ rgb:COLOR.NARANJA_CLR } },
    alignment: { horizontal:'center', vertical:'center' },
  })
  addMerge(1,0,1,7)

  // KPI cards (filas 3-6, 2 columnas c/u)
  const kpis = [
    { cols:[0,1], titulo:'PEDIDOS HOY',      valor: pedidosHoy.length,            cv:COLOR.AZUL,    cb:'FFEBF5FB' },
    { cols:[2,3], titulo:'INGRESOS HOY',     valor:`S/ ${ingresosHoy.toFixed(2)}`, cv:COLOR.VERDE,   cb:COLOR.VERDE_CLR },
    { cols:[4,5], titulo:'TOTAL PEDIDOS',    valor: pedidos.length,               cv:'FF2980B9',    cb:'FFEBF5FB' },
    { cols:[6,7], titulo:'INGRESOS TOTALES', valor:`S/ ${ingresosTotal.toFixed(2)}`,cv:COLOR.NARANJA, cb:COLOR.NARANJA_CLR },
  ]

  kpis.forEach(({ cols, titulo, valor, cv, cb }) => {
    const [c1, c2] = cols
    const cellT = XLSX.utils.encode_cell({ r:3, c:c1 })
    const cellV = XLSX.utils.encode_cell({ r:5, c:c1 })
    ws1[cellT] = C(titulo, {
      font: { name:'Arial', bold:true, color:{ rgb:'FF666666' }, sz:9 },
      fill: { patternType:'solid', fgColor:{ rgb:cb } },
      alignment: { horizontal:'center', vertical:'center' },
    })
    ws1[cellV] = C(valor, {
      font: { name:'Arial', bold:true, color:{ rgb:cv }, sz:20 },
      fill: { patternType:'solid', fgColor:{ rgb:cb } },
      alignment: { horizontal:'center', vertical:'center' },
    })
    addMerge(3,c1,4,c2)
    addMerge(5,c1,6,c2)
  })

  // Encabezado tabla estados (fila 8)
  ws1['A9'] = C('PEDIDOS POR ESTADO', hdrStyle(COLOR.GRIS_HDR))
  addMerge(8,0,8,3)
  ;['ESTADO','CANTIDAD','% DEL TOTAL','OBSERVACIÓN'].forEach((h,j) => {
    const cell = XLSX.utils.encode_cell({ r:9, c:j })
    ws1[cell] = C(h, hdrStyle(COLOR.AZUL))
  })

  const obsMap = {
    PENDIENTE:'Esperando atención', EN_PREPARACION:'En cocina',
    LISTO:'Listo para entregar', ENTREGADO:'Entregado al cliente', PAGADO:'Completado y cobrado',
  }
  ;['PENDIENTE','EN_PREPARACION','LISTO','ENTREGADO','PAGADO'].forEach((est, i) => {
    const r = 10 + i
    const bg = i % 2 === 0 ? 'FFF9F9F9' : COLOR.BLANCO
    const pct = pedidos.length > 0 ? ((porEstado[est] / pedidos.length) * 100).toFixed(1) + '%' : '0.0%'
    ws1[XLSX.utils.encode_cell({r, c:0})] = C(est, datStyle({ bold:true, color:ESTADO_COLOR[est], bg }))
    ws1[XLSX.utils.encode_cell({r, c:1})] = C(porEstado[est], datStyle({ align:'center', bg }))
    ws1[XLSX.utils.encode_cell({r, c:2})] = C(pct, datStyle({ align:'center', color:'FF666666', bg }))
    ws1[XLSX.utils.encode_cell({r, c:3})] = C(obsMap[est], datStyle({ color:'FF777777', bg }))
  })

  // Fila total
  const rTot = 15
  ws1[XLSX.utils.encode_cell({r:rTot,c:0})] = C('TOTAL', hdrStyle(COLOR.NARANJA))
  ws1[XLSX.utils.encode_cell({r:rTot,c:1})] = C(pedidos.length, hdrStyle(COLOR.NARANJA))
  ws1[XLSX.utils.encode_cell({r:rTot,c:2})] = C('100%', hdrStyle(COLOR.NARANJA))
  ws1[XLSX.utils.encode_cell({r:rTot,c:3})] = C('', hdrStyle(COLOR.NARANJA))

  ws1['!ref'] = `A1:H${rTot+1}`
  ws1['!merges'] = merge1
  ws1['!cols'] = [24,16,16,30,22,16,22,22].map(w => ({ wch:w }))
  ws1['!rows'] = [
    {hpt:40},{hpt:20},{hpt:8},{hpt:30},{hpt:30},{hpt:30},{hpt:30},{hpt:8},
    {hpt:26},{hpt:24},...Array(6).fill({hpt:22}),{hpt:26}
  ]
  XLSX.utils.book_append_sheet(wb, ws1, 'Resumen')

  // HOJA 2 — DETALLE PEDIDOS

  const ws2 = {}
  const merge2 = []

  ws2['A1'] = C('DETALLE COMPLETO DE PEDIDOS', {
    font: { name:'Arial', bold:true, color:{ rgb:COLOR.BLANCO }, sz:14 },
    fill: { patternType:'solid', fgColor:{ rgb:COLOR.AZUL } },
    alignment: { horizontal:'center', vertical:'center' },
  })
  merge2.push({ s:{r:0,c:0}, e:{r:0,c:6} })

  ;['ID','FECHA Y HORA','MESA','MOZO / USUARIO','TOTAL (S/)','ESTADO','# ITEMS'].forEach((h,j) => {
    ws2[XLSX.utils.encode_cell({r:1,c:j})] = C(h, hdrStyle(COLOR.NARANJA))
  })

  const pedidosOrdenados = [...pedidos].sort((a,b) => new Date(b.fechaHora) - new Date(a.fechaHora))
  pedidosOrdenados.forEach((p, i) => {
    const r = 2 + i
    const bg = i % 2 === 0 ? 'FFF9F9F9' : COLOR.BLANCO
    ws2[XLSX.utils.encode_cell({r,c:0})] = C(`#${p.id}`, datStyle({ align:'center', bg }))
    ws2[XLSX.utils.encode_cell({r,c:1})] = C(new Date(p.fechaHora).toLocaleString('es-PE'), datStyle({ bg }))
    ws2[XLSX.utils.encode_cell({r,c:2})] = C(`Mesa ${p.numeroMesa}`, datStyle({ align:'center', bg }))
    ws2[XLSX.utils.encode_cell({r,c:3})] = C(p.usuarioNombre || '-', datStyle({ bg }))
    ws2[XLSX.utils.encode_cell({r,c:4})] = C(Number(p.total), datStyle({ align:'right', bold:true, bg, numFmt:'"S/ "#,##0.00' }))
    ws2[XLSX.utils.encode_cell({r,c:5})] = C(p.estado, datStyle({ bold:true, color:ESTADO_COLOR[p.estado]||'FF333333', bg }))
    ws2[XLSX.utils.encode_cell({r,c:6})] = C(p.detalles?.length || 0, datStyle({ align:'center', bg }))
  })

  const lastRow2 = 2 + pedidosOrdenados.length
  // Fila total
  ws2[XLSX.utils.encode_cell({r:lastRow2,c:0})] = C('TOTAL', hdrStyle(COLOR.NARANJA))
  merge2.push({ s:{r:lastRow2,c:0}, e:{r:lastRow2,c:3} })
  ws2[XLSX.utils.encode_cell({r:lastRow2,c:4})] = C(
    pedidos.filter(p=>p.estado==='PAGADO').reduce((a,p)=>a+Number(p.total),0),
    { ...hdrStyle(COLOR.NARANJA), numFmt:'"S/ "#,##0.00' }
  )
  ws2[XLSX.utils.encode_cell({r:lastRow2,c:5})] = C('Solo pedidos PAGADO', hdrStyle(COLOR.NARANJA))
  ws2[XLSX.utils.encode_cell({r:lastRow2,c:6})] = C('', hdrStyle(COLOR.NARANJA))

  ws2['!ref'] = `A1:G${lastRow2+1}`
  ws2['!merges'] = merge2
  ws2['!cols'] = [10,22,10,22,14,18,10].map(w => ({ wch:w }))
  XLSX.utils.book_append_sheet(wb, ws2, 'Detalle Pedidos')

 // HOJA 3 — INGRESOS POR PERÍODO
  
  const ws3 = {}
  const merge3 = []

  ws3['A1'] = C('INGRESOS POR PERÍODO — ÚLTIMOS 7 DÍAS', {
    font: { name:'Arial', bold:true, color:{ rgb:COLOR.BLANCO }, sz:14 },
    fill: { patternType:'solid', fgColor:{ rgb:COLOR.VERDE } },
    alignment: { horizontal:'center', vertical:'center' },
  })
  merge3.push({ s:{r:0,c:0}, e:{r:0,c:5} })

  ;['FECHA','DÍA','PEDIDOS TOTALES','PEDIDOS PAGADOS','INGRESOS (S/)','TICKET PROMEDIO (S/)'].forEach((h,j) => {
    ws3[XLSX.utils.encode_cell({r:1,c:j})] = C(h, hdrStyle(COLOR.VERDE))
  })

  ultimos7.forEach((d, i) => {
    const r = 2 + i
    const bg = i % 2 === 0 ? 'FFF9F9F9' : COLOR.BLANCO
    ws3[XLSX.utils.encode_cell({r,c:0})] = C(d.fecha, datStyle({ align:'center', bg }))
    ws3[XLSX.utils.encode_cell({r,c:1})] = C(d.dia, datStyle({ bg }))
    ws3[XLSX.utils.encode_cell({r,c:2})] = C(d.total, datStyle({ align:'center', bg }))
    ws3[XLSX.utils.encode_cell({r,c:3})] = C(d.pagados, datStyle({ align:'center', bg }))
    ws3[XLSX.utils.encode_cell({r,c:4})] = C(d.ingresos, datStyle({ align:'right', bold:true, color:COLOR.VERDE.replace('FF',''), bg, numFmt:'"S/ "#,##0.00' }))
    ws3[XLSX.utils.encode_cell({r,c:5})] = C(d.ticket, datStyle({ align:'right', bg, numFmt:'"S/ "#,##0.00' }))
  })

  // Totales 7 días
  const r3tot = 9
  const totalIng7 = ultimos7.reduce((a,d) => a+d.ingresos, 0)
  const totalPed7 = ultimos7.reduce((a,d) => a+d.total, 0)
  const totalPag7 = ultimos7.reduce((a,d) => a+d.pagados, 0)
  ws3[XLSX.utils.encode_cell({r:r3tot,c:0})] = C('TOTAL 7 DÍAS', hdrStyle(COLOR.VERDE))
  merge3.push({ s:{r:r3tot,c:0}, e:{r:r3tot,c:1} })
  ws3[XLSX.utils.encode_cell({r:r3tot,c:2})] = C(totalPed7, hdrStyle(COLOR.VERDE))
  ws3[XLSX.utils.encode_cell({r:r3tot,c:3})] = C(totalPag7, hdrStyle(COLOR.VERDE))
  ws3[XLSX.utils.encode_cell({r:r3tot,c:4})] = C(totalIng7, { ...hdrStyle(COLOR.VERDE), numFmt:'"S/ "#,##0.00' })
  ws3[XLSX.utils.encode_cell({r:r3tot,c:5})] = C(totalPag7>0 ? totalIng7/totalPag7 : 0, { ...hdrStyle(COLOR.VERDE), numFmt:'"S/ "#,##0.00' })

  ws3['!ref'] = `A1:F${r3tot+1}`
  ws3['!merges'] = merge3
  ws3['!cols'] = [16,14,18,18,18,22].map(w => ({ wch:w }))
  XLSX.utils.book_append_sheet(wb, ws3, 'Ingresos por Periodo')

  // HOJA 4 — TOP PRODUCTOS
  const ws4 = {}

  ws4['A1'] = C('PRODUCTOS MÁS VENDIDOS', {
    font: { name:'Arial', bold:true, color:{ rgb:COLOR.BLANCO }, sz:14 },
    fill: { patternType:'solid', fgColor:{ rgb:COLOR.MORADO } },
    alignment: { horizontal:'center', vertical:'center' },
  })

  ;['#','PRODUCTO','UNIDADES VENDIDAS','INGRESOS (S/)','% DE INGRESOS TOTAL'].forEach((h,j) => {
    ws4[XLSX.utils.encode_cell({r:1,c:j})] = C(h, hdrStyle(COLOR.MORADO))
  })

  topProds.forEach((prod, i) => {
    const r = 2 + i
    const bg = i % 2 === 0 ? 'FFF9F9F9' : COLOR.BLANCO
    const pct = ingresosTotal > 0 ? ((prod.ing / ingresosTotal) * 100).toFixed(1) + '%' : '0.0%'
    ws4[XLSX.utils.encode_cell({r,c:0})] = C(`#${i+1}`, datStyle({ align:'center', bold:true, bg }))
    ws4[XLSX.utils.encode_cell({r,c:1})] = C(prod.nombre, datStyle({ bold: i<3, bg }))
    ws4[XLSX.utils.encode_cell({r,c:2})] = C(prod.cant, datStyle({ align:'center', bg }))
    ws4[XLSX.utils.encode_cell({r,c:3})] = C(prod.ing, datStyle({ align:'right', bold:true, color:COLOR.VERDE.replace('FF',''), bg, numFmt:'"S/ "#,##0.00' }))
    ws4[XLSX.utils.encode_cell({r,c:4})] = C(pct, datStyle({ align:'center', color:'FF8E44AD', bg }))
  })

  ws4['!ref'] = `A1:E${2+topProds.length}`
  ws4['!merges'] = [{ s:{r:0,c:0}, e:{r:0,c:4} }]
  ws4['!cols'] = [6,32,20,18,22].map(w => ({ wch:w }))
  XLSX.utils.book_append_sheet(wb, ws4, 'Top Productos')

 
  // DESCARGAR
  const fecha = hoy.toISOString().slice(0,10)
  XLSX.writeFile(wb, `reporte_ingresos_${fecha}.xlsx`)
}

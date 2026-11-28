import express from 'express'
import cors from 'cors'
import { pool } from './config/conexion.bd.js'

import rutasAutenticacion from './modulos/autenticacion/rutas.autenticacion.js'
import rutasPerfil from './modulos/perfil/rutas.perfil.js'
import rutasUsuarios from './modulos/usuarios/rutas.usuarios.js'
import rutasPassword from './modulos/perfil/rutas.password.js'
import rutasConsultaUsuarios from './modulos/usuarios/rutas.consulta.usuarios.js'
import rutasRolUsuarios from './modulos/usuarios/rutas.rol.usuarios.js'
import rutasEstadoUsuarios from './modulos/usuarios/rutas.estado.usuarios.js'
import rutasContactoUsuarios from './modulos/usuarios/rutas.contacto.usuarios.js'
import rutasActividad from './modulos/perfil/rutas.actividad.js'
import rutasTorneos from './modulos/torneos/rutas.torneos.js'
import rutasCategorias from './modulos/torneos/rutas.categorias.js'
import rutasJugadores from './modulos/jugadores/rutas.jugadores.js'
import rutasMisInscripciones from './modulos/torneos/rutas.mis.inscripciones.js'
import rutasInscripciones from './modulos/torneos/rutas.inscripciones.js'
import rutasCanchas from './modulos/canchas/rutas.canchas.js'
import rutasPartidos from './modulos/partidos/rutas.partidos.js'
import rutasZonas from './modulos/torneos/rutas.zonas.torneos.js'
import rutasRanking from './modulos/ranking/rutas.ranking.js'
import rutasCalendario from './modulos/calendario/rutas.calendario.js'
import rutasSocios from './modulos/socios/rutas.socios.js'
import rutasCuotas from './modulos/cuotas/rutas.cuotas.js'
import rutasMisCuotas from './modulos/cuotas/rutas.mis.cuotas.js'
import rutasReglasPuntuacion from './modulos/reglas/rutas.reglas.puntuacion.js'
import rutasReservas from './modulos/reservas/rutas.reservas.js'
import rutasMisReservas from './modulos/reservas/rutas.mis.reservas.js'
import rutasReservasFijas from './modulos/reservas/rutas.reservas.fijas.js'
import rutasMisContratos from './modulos/reservas/rutas.mis.contratos.js'
import rutasProductos from './modulos/productos/rutas.productos.js'
import rutasCaja from './modulos/caja/rutas.caja.js'
import rutasPos from './modulos/pos/rutas.pos.js'
import rutasTienda from './modulos/tienda/rutas.tienda.js'
import rutasPagos from './modulos/pagos/rutas.pagos.js'
import rutasComunicados from './modulos/comunicados/rutas.comunicados.js'
import rutasPortal from './modulos/portal/rutas.portal.js'
import rutasDashboard from './modulos/dashboard/rutas.dashboard.js'
import rutasReportes from './modulos/reportes/rutas.reportes.js'
import rutasNotificaciones from './modulos/notificaciones/rutas.notificaciones.js'

const app = express()

// CORS
const origenes = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origen) => origen.trim())
  : '*'

// Middlewares
// `Content-Disposition` se expone para que el front lea el nombre del archivo en las descargas (reportes)
app.use(cors({ origin: origenes, exposedHeaders: ['Content-Disposition'] }))
app.use(express.json())

// Ruta de salud: además de responder, comprueba que la base de datos contesta
app.get('/health', async (req, res) => {
  try {
    await pool.query('select 1')
    res.status(200).json({ mensaje: 'API de Viper funcionando correctamente' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ mensaje: 'No se pudo conectar con la base de datos' })
  }
})

// Rutas de los módulos
app.use('/api/auth', rutasAutenticacion)
app.use('/api/perfil/password', rutasPassword)
app.use('/api/perfil/actividad', rutasActividad)
app.use('/api/perfil', rutasPerfil)
app.use('/api/usuarios', rutasUsuarios)
app.use('/api/usuarios', rutasConsultaUsuarios)
app.use('/api/usuarios', rutasRolUsuarios)
app.use('/api/usuarios', rutasEstadoUsuarios)
app.use('/api/usuarios', rutasContactoUsuarios)
app.use('/api/torneos', rutasTorneos)
app.use('/api/mis-inscripciones', rutasMisInscripciones)
app.use('/api/inscripciones', rutasInscripciones)
app.use('/api/jugadores', rutasJugadores)
app.use('/api/categorias', rutasCategorias)
app.use('/api/canchas', rutasCanchas)
app.use('/api/partidos', rutasPartidos)
app.use('/api/zonas', rutasZonas)
app.use('/api/ranking', rutasRanking)
app.use('/api/calendario', rutasCalendario)
app.use('/api/socios', rutasSocios)
app.use('/api/cuotas', rutasCuotas)
app.use('/api/mis-cuotas', rutasMisCuotas)
app.use('/api/reglas-puntuacion', rutasReglasPuntuacion)
app.use('/api/reservas', rutasReservas)
app.use('/api/mis-reservas', rutasMisReservas)
app.use('/api/reservas-fijas', rutasReservasFijas)
app.use('/api/mis-contratos', rutasMisContratos)
app.use('/api/productos', rutasProductos)
app.use('/api/caja', rutasCaja)
app.use('/api/pos', rutasPos)
app.use('/api/tienda', rutasTienda)
app.use('/api/pagos', rutasPagos)
app.use('/api/comunicados', rutasComunicados)
app.use('/api/portal', rutasPortal)
app.use('/api/dashboard', rutasDashboard)
app.use('/api/notificaciones', rutasNotificaciones)
app.use('/api/reportes', rutasReportes)

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Errores que no capturó ningún controller (por ejemplo, un JSON mal formado)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo del pedido no es un JSON válido' })
  }
  console.error(err)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
})

export default app
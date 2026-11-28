import { contarNoLeidas, listarNotificaciones, marcarLeida, marcarTodasLeidas } from './modelo.notificaciones.js'

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const entero = (valor, porDefecto, maximo) => {
  const n = Number(valor)
  return Number.isInteger(n) && n >= 1 ? Math.min(n, maximo) : porDefecto
}

// GET /api/notificaciones?pagina=&limite=  → { notificaciones: [...], total, noLeidas, pagina, totalPaginas }
export const listar = async (req, res) => {
  try {
    const datos = await listarNotificaciones(req.usuario.id, { pagina: entero(req.query.pagina, 1, 100000), limite: entero(req.query.limite, 10, 50) })
    return res.status(200).json(datos)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ mensaje: 'No se pudieron cargar las notificaciones' })
  }
}

// GET /api/notificaciones/resumen  → { noLeidas }  (lo consulta la campanita cada tanto)
export const resumen = async (req, res) => {
  try {
    return res.status(200).json({ noLeidas: await contarNoLeidas(req.usuario.id) })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ mensaje: 'No se pudieron cargar las notificaciones' })
  }
}

// POST /api/notificaciones/:id/leer
export const leer = async (req, res) => {
  if (!REGEX_UUID.test(req.params.id)) return res.status(404).json({ mensaje: 'Notificación no encontrada' })
  try {
    if (!(await marcarLeida(req.params.id, req.usuario.id))) return res.status(404).json({ mensaje: 'Notificación no encontrada' })
    return res.status(200).json({ mensaje: 'Notificación leída' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ mensaje: 'No se pudo marcar la notificación' })
  }
}

// POST /api/notificaciones/leer-todas
export const leerTodas = async (req, res) => {
  try {
    return res.status(200).json({ mensaje: 'Notificaciones leídas', marcadas: await marcarTodasLeidas(req.usuario.id) })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ mensaje: 'No se pudieron marcar las notificaciones' })
  }
}
import { pool } from '../../config/conexion.bd.js'

// Notificaciones dentro de la app (la campanita). Una fila por persona: así cada una marca como leída las suyas.
//   tipo → qué la originó: PAGO_ACREDITADO | INSCRIPCION_ANULADA | COMUNICADO
//   ruta → pantalla de la app a la que lleva al tocarla (opcional)

const COLUMNAS = `id, tipo, titulo, mensaje, ruta, leida_en is not null as leida, creada_en as "creadaEn"`

// Crea la misma notificación para varias personas. Nunca interrumpe la operación que la originó: si falla, se registra y sigue.
export const notificar = async (usuarioIds, { tipo, titulo, mensaje = null, ruta = null }, db = pool) => {
  const ids = [...new Set(usuarioIds.filter(Boolean))]
  if (ids.length === 0) return 0
  try {
    const { rowCount } = await db.query(
      `insert into notificacion (usuario_id, tipo, titulo, mensaje, ruta)
       select unnest($1::uuid[]), $2, $3, $4, $5`,
      [ids, tipo, titulo, mensaje, ruta]
    )
    return rowCount
  } catch (error) {
    console.error('No se pudo crear la notificación', error)
    return 0
  }
}

// Variante para avisar a todos los usuarios activos que cumplan una condición (por ejemplo, los socios).
// `filtro` es un fragmento de SQL sobre `u` (usuario): se arma acá, nunca con texto del usuario.
export const notificarATodos = async (filtro, datos, db = pool) => {
  try {
    const { rows } = await db.query(`select u.id from usuario u where u.estado = 'ACTIVO' and ${filtro}`)
    return await notificar(rows.map((r) => r.id), datos, db)
  } catch (error) {
    console.error('No se pudo avisar a los usuarios', error)
    return 0
  }
}

// Las de una persona, de la más nueva a la más vieja, de a `limite`. Devuelve también cuántas sin leer tiene en total.
export const listarNotificaciones = async (usuarioId, { pagina = 1, limite = 10 } = {}) => {
  const [{ rows }, { rows: conteo }] = await Promise.all([
    pool.query(
      `select ${COLUMNAS} from notificacion where usuario_id = $1 order by creada_en desc, id limit $2 offset $3`,
      [usuarioId, limite, (pagina - 1) * limite]
    ),
    pool.query(
      `select count(*)::int as total, count(*) filter (where leida_en is null)::int as "noLeidas" from notificacion where usuario_id = $1`,
      [usuarioId]
    ),
  ])
  const { total, noLeidas } = conteo[0]
  return { notificaciones: rows, total, noLeidas, pagina, totalPaginas: Math.max(1, Math.ceil(total / limite)) }
}

export const contarNoLeidas = async (usuarioId) => {
  const { rows } = await pool.query('select count(*)::int as n from notificacion where usuario_id = $1 and leida_en is null', [usuarioId])
  return rows[0].n
}

// Marca una como leída; solo si es de esa persona. Devuelve false si no existe o es de otra.
export const marcarLeida = async (id, usuarioId) => {
  const { rowCount } = await pool.query(
    'update notificacion set leida_en = coalesce(leida_en, now()) where id = $1 and usuario_id = $2',
    [id, usuarioId]
  )
  return rowCount === 1
}

export const marcarTodasLeidas = async (usuarioId) => {
  const { rowCount } = await pool.query('update notificacion set leida_en = now() where usuario_id = $1 and leida_en is null', [usuarioId])
  return rowCount
}
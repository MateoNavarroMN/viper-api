import { pool } from '../../config/conexion.bd.js'
import { notificar, notificarATodos } from './modelo.notificaciones.js'

// Los avisos que genera el sistema: qué dicen y a quién le llegan. Cada función se llama DESPUÉS de confirmar la operación
// que los origina y nunca la rompe (notificar() registra el error y sigue). Los textos no llevan códigos internos.

const PAGO = {
  RESERVA: { titulo: 'Se acreditó el pago de tu reserva', ruta: '/portal/reservas', destinatario: `select cliente_usuario_id as id from reserva where id = $1` },
  INSCRIPCION: {
    titulo: 'Se acreditó el pago de tu inscripción',
    ruta: '/portal/torneos',
    destinatario: `select j.usuario_id as id from inscripcion i join jugador j on j.id = i.titular_jugador_id where i.id = $1`,
  },
  CUOTA: {
    titulo: 'Se acreditó el pago de tu cuota',
    ruta: '/perfil',
    destinatario: `select j.usuario_id as id from cuota_mensual c join socio s on s.id = c.socio_id join jugador j on j.id = s.jugador_id where c.id = $1`,
  },
}

// El pago en línea se acreditó: avisa a quien pagó. La tienda no avisa (la vende recepción en el mostrador).
export const avisarPagoAcreditado = async ({ concepto, origenId, monto }) => {
  const caso = PAGO[concepto]
  if (!caso || !origenId) return 0
  try {
    const { rows } = await pool.query(caso.destinatario, [origenId])
    return await notificar(rows.map((r) => r.id), { tipo: 'PAGO_ACREDITADO', titulo: caso.titulo, mensaje: `Recibimos $ ${Number(monto).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} por Mercado Pago.`, ruta: caso.ruta })
  } catch (error) {
    console.error('No se pudo avisar el pago acreditado', error)
    return 0
  }
}

// Recepción anuló una inscripción: avisa al titular y a su compañero.
export const avisarInscripcionAnulada = async (inscripcionId) => {
  try {
    const { rows } = await pool.query(
      `select j.usuario_id as id, t.nombre as torneo
         from inscripcion i
         join torneo t on t.id = i.torneo_id
         join jugador j on j.id in (i.titular_jugador_id, i.companero_jugador_id)
        where i.id = $1`,
      [inscripcionId]
    )
    if (rows.length === 0) return 0
    return await notificar(rows.map((r) => r.id), { tipo: 'INSCRIPCION_ANULADA', titulo: 'Se anuló tu inscripción', mensaje: `La inscripción a ${rows[0].torneo} se anuló porque no se había pagado.`, ruta: '/portal/torneos' })
  } catch (error) {
    console.error('No se pudo avisar la inscripción anulada', error)
    return 0
  }
}

// Se publicó un comunicado: lo ven los jugadores (los socios activos, si es solo para socios).
export const avisarComunicadoPublicado = (comunicado) => {
  const soloSocios = comunicado.alcance === 'SOLO_SOCIOS'
  const filtro = soloSocios
    ? `u.rol = 'JUGADOR' and exists (select 1 from jugador j join socio s on s.jugador_id = j.id where j.usuario_id = u.id and s.estado = 'ACTIVO')`
    : `u.rol = 'JUGADOR'`
  return notificarATodos(filtro, { tipo: 'COMUNICADO', titulo: 'Novedad del club', mensaje: comunicado.titulo, ruta: '/portal/novedades' })
}
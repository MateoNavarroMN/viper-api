import { Router } from 'express'
import { autenticar, autorizar } from '../../middlewares/autenticacion.middleware.js'
import { torneoModificable } from '../../middlewares/torneo.middleware.js'
import { cancelarMia, listarMias } from './controlador.inscripciones.js'

const router = Router()

// Se monta en /api/mis-inscripciones (ver app.js): GET /api/mis-inscripciones y POST /api/mis-inscripciones/:id/cancelar, solo JUGADOR
router.get('/', autenticar, autorizar('JUGADOR'), listarMias)
router.post('/:id/cancelar', autenticar, autorizar('JUGADOR'), torneoModificable('inscripcion'), cancelarMia)

export default router
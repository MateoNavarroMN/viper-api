import { Router } from 'express'
import { autenticar } from '../../middlewares/autenticacion.middleware.js'
import { leer, leerTodas, listar, resumen } from './controlador.notificaciones.js'

const router = Router()

// Se monta en /api/notificaciones (ver app.js). Las ve cualquier usuario con sesión, y solo las suyas.
router.get('/', autenticar, listar)
router.get('/resumen', autenticar, resumen)
router.post('/leer-todas', autenticar, leerTodas)
router.post('/:id/leer', autenticar, leer)

export default router
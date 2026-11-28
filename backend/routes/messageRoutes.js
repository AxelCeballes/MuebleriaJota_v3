const express = require('express');
const {
  crearMensaje,
  obtenerMensajesAdmin,
  contarMensajesSinLeer,
  marcarMensajeLeido,
  eliminarMensaje,
} = require('../controllers/messageController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', crearMensaje);
router.get('/', requireAuth, requireRole('admin'), obtenerMensajesAdmin);
router.get('/sin-leer', requireAuth, requireRole('admin'), contarMensajesSinLeer);
router.patch('/:id/leido', requireAuth, requireRole('admin'), marcarMensajeLeido);
router.delete('/:id', requireAuth, requireRole('admin'), eliminarMensaje);

module.exports = router;

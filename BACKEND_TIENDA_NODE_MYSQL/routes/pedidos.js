const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidosController');

router.get('/', pedidosController.getAll);
router.get('/:id', pedidosController.getById);
router.post('/', pedidosController.create);
router.put('/:id', pedidosController.update);
router.patch('/:id/estado', pedidosController.updateStatus);
router.delete('/:id', pedidosController.delete);

module.exports = router;

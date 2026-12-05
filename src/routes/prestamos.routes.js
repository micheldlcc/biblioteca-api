const router = require('express').Router();
const c = require('../controllers/prestamos.controller');
router.get('/', c.listar);
router.post('/', c.crear);
router.put('/:id/devolver', c.devolver);
module.exports = router;

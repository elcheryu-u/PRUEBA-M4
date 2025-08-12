const express = require('express');
const { getAll, getOne, create, update, remove, getSchema } = require('../controllers/entityController');

const router = express.Router();
router.get('/:table/schema', getSchema);
router.get('/:table', getAll);
router.get('/:table/:id/:field_name', getOne);
router.post('/:table', create);
router.put('/:table/:id/:field_name', update);
router.delete('/:table/:id/:field_name', remove);

module.exports = router;
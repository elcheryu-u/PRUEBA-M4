const express = require('express');
const { executeQuery } = require('../controllers/queriesController');

const router = express.Router();
router.post('/:type', executeQuery);

module.exports = router;
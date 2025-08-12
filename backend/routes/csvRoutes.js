const express = require('express');
const { uploadCSV } = require('../controllers/csvController');

const router = express.Router();

router.post('/:table', uploadCSV);

module.exports = router;
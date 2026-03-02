const express = require('express');
const router = express.Router();
const { exportReport } = require('../controllers/reportController');

// you may want to protect this route so only admins can export, but for now assume auth is applied globally or not required
router.get('/export', exportReport);

module.exports = router;

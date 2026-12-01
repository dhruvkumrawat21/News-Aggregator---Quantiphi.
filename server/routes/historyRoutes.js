const express = require('express');
const historyController = require('../controllers/historyController');

const router = express.Router();

router.get('/', historyController.listHistory);
router.post('/', historyController.recordHistory);

module.exports = router;

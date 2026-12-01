const express = require('express');
const newsController = require('../controllers/newsController');

const router = express.Router();

router.get('/', newsController.listNews);
router.get('/search', newsController.searchNews);
router.get('/categories', newsController.getCategories);
router.get('/:id', newsController.getNewsById);
router.post('/:id/summarize', newsController.summarizeNews);

module.exports = router;

const express = require('express');
const bookmarkController = require('../controllers/bookmarkController');

const router = express.Router();

router.get('/', bookmarkController.listBookmarks);
router.post('/', bookmarkController.createBookmark);
router.delete('/:id', bookmarkController.deleteBookmark);

module.exports = router;

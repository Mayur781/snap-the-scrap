const express = require('express');
const router = express.Router();
const plasticItemsController = require('../controllers/plasticItems');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST api/plastic-items
// @desc    Submit a new plastic item with image
// @access  Private
router.post('/', auth, upload.single('image'), plasticItemsController.submitPlasticItem);

// @route   GET api/plastic-items
// @desc    Get user's submitted plastic items
// @access  Private
router.get('/', auth, plasticItemsController.getPlasticItems);

module.exports = router;

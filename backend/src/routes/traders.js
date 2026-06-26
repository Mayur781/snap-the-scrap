const express = require('express');
const router = express.Router();
const tradersController = require('../controllers/traders');

// @route   GET api/traders
// @desc    Get all available traders with optional plastic filter
// @access  Public
router.get('/', tradersController.getTraders);

module.exports = router;

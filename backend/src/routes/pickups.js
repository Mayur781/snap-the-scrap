const express = require('express');
const router = express.Router();
const pickupsController = require('../controllers/pickups');
const auth = require('../middleware/auth');

// @route   POST api/pickups
// @desc    Schedule a pickup
// @access  Private
router.post('/', auth, pickupsController.schedulePickup);

// @route   GET api/pickups/:userId
// @desc    Get pickups for a specific user
// @access  Private
router.get('/:userId', auth, pickupsController.getPickupsByUser);

// @route   GET api/pickups/trader/:traderId
// @desc    Get pickups for a specific trader
// @access  Public (For demo/trader panel availability)
router.get('/trader/:traderId', pickupsController.getPickupsByTrader);

// @route   PUT api/pickups/:id/status
// @desc    Update status of a pickup (scheduled -> completed/cancelled)
// @access  Public
router.put('/:id/status', pickupsController.updatePickupStatus);

module.exports = router;

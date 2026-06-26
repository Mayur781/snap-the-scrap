const { poolPromise, sql } = require('../config/db');

// Schedule a new pickup
exports.schedulePickup = async (req, res) => {
  const { trader_id, plastic_item_id, scheduled_date, notes } = req.body;
  const user_id = req.user.id;

  if (!trader_id || !plastic_item_id || !scheduled_date) {
    return res.status(400).json({ message: 'Trader ID, Plastic Item ID, and Scheduled Date are required.' });
  }

  try {
    const pool = await poolPromise;

    // Check if the plastic item is already scheduled/collected
    const itemCheck = await pool.request()
      .input('item_id', sql.Int, plastic_item_id)
      .query('SELECT status FROM PlasticItems WHERE id = @item_id');

    if (itemCheck.recordset.length === 0) {
      return res.status(404).json({ message: 'Plastic item not found.' });
    }

    if (itemCheck.recordset[0].status === 'collected') {
      return res.status(400).json({ message: 'This item has already been collected.' });
    }

    // Create Pickup
    const result = await pool.request()
      .input('user_id', sql.Int, user_id)
      .input('trader_id', sql.Int, trader_id)
      .input('plastic_item_id', sql.Int, plastic_item_id)
      .input('scheduled_date', sql.Date, scheduled_date)
      .input('notes', sql.NVarChar, notes || null)
      .query(`
        INSERT INTO Pickups (user_id, trader_id, plastic_item_id, scheduled_date, status, notes)
        OUTPUT INSERTED.id, INSERTED.user_id, INSERTED.trader_id, INSERTED.plastic_item_id, INSERTED.scheduled_date, INSERTED.status, INSERTED.notes, INSERTED.created_at
        VALUES (@user_id, @trader_id, @plastic_item_id, @scheduled_date, 'scheduled', @notes)
      `);

    res.status(201).json({
      message: 'Pickup Scheduled! ♻️',
      pickup: result.recordset[0]
    });
  } catch (err) {
    console.error('Error scheduling pickup:', err);
    res.status(500).json({ message: 'Server error while scheduling pickup.' });
  }
};

// Get pickups by User ID
exports.getPickupsByUser = async (req, res) => {
  const userIdParam = req.params.userId;

  // Security check: ensure requesting user is accessing their own records
  if (parseInt(userIdParam, 10) !== req.user.id) {
    return res.status(403).json({ message: 'Access denied. You can only view your own pickups.' });
  }

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, userIdParam)
      .query(`
        SELECT p.*, 
               t.name as trader_name, 
               t.business_name as trader_business_name, 
               t.phone as trader_phone,
               t.email as trader_email,
               t.address as trader_address,
               pi.image_url, 
               pi.plastic_type, 
               pi.weight_kg,
               pi.description as item_description
        FROM Pickups p
        JOIN Traders t ON p.trader_id = t.id
        JOIN PlasticItems pi ON p.plastic_item_id = pi.id
        WHERE p.user_id = @user_id
        ORDER BY p.scheduled_date DESC, p.created_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching pickups for user:', err);
    res.status(500).json({ message: 'Server error while fetching pickups.' });
  }
};

// Get pickups by Trader ID
exports.getPickupsByTrader = async (req, res) => {
  const traderIdParam = req.params.traderId;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('trader_id', sql.Int, traderIdParam)
      .query(`
        SELECT p.*, 
               u.name as user_name, 
               u.phone as user_phone, 
               u.email as user_email,
               u.address as user_address,
               pi.image_url, 
               pi.plastic_type, 
               pi.weight_kg,
               pi.description as item_description
        FROM Pickups p
        JOIN Users u ON p.user_id = u.id
        JOIN PlasticItems pi ON p.plastic_item_id = pi.id
        WHERE p.trader_id = @trader_id
        ORDER BY p.scheduled_date DESC, p.created_at DESC
      `);

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching pickups for trader:', err);
    res.status(500).json({ message: 'Server error while fetching pickups.' });
  }
};

// Update status of a pickup (scheduled -> completed/cancelled)
exports.updatePickupStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'completed' or 'cancelled'

  if (!status || !['completed', 'cancelled', 'scheduled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid or missing status.' });
  }

  try {
    const pool = await poolPromise;

    // Get the pickup details to find associated plastic item
    const pickupResult = await pool.request()
      .input('pickup_id', sql.Int, id)
      .query('SELECT plastic_item_id FROM Pickups WHERE id = @pickup_id');

    if (pickupResult.recordset.length === 0) {
      return res.status(404).json({ message: 'Pickup not found.' });
    }

    const plastic_item_id = pickupResult.recordset[0].plastic_item_id;

    // Begin a transaction to ensure both updates succeed
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Update Pickup Status
      await transaction.request()
        .input('pickup_id', sql.Int, id)
        .input('status', sql.NVarChar, status)
        .query('UPDATE Pickups SET status = @status WHERE id = @pickup_id');

      // Update PlasticItem status depending on pickup status
      let itemStatus = 'pending';
      if (status === 'completed') {
        itemStatus = 'collected';
      }

      await transaction.request()
        .input('item_id', sql.Int, plastic_item_id)
        .input('status', sql.NVarChar, itemStatus)
        .query('UPDATE PlasticItems SET status = @status WHERE id = @item_id');

      await transaction.commit();
      res.json({ message: `Pickup status updated to ${status} and item status updated to ${itemStatus}.` });
    } catch (transErr) {
      await transaction.rollback();
      throw transErr;
    }
  } catch (err) {
    console.error('Error updating pickup status:', err);
    res.status(500).json({ message: 'Server error while updating pickup status.' });
  }
};

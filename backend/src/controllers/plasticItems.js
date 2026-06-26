const { poolPromise, sql } = require('../config/db');

// Submit a new plastic item for recycling
exports.submitPlasticItem = async (req, res) => {
  const { plastic_type, weight_kg, description } = req.body;
  const user_id = req.user.id;

  if (!plastic_type || !weight_kg) {
    return res.status(400).json({ message: 'Plastic type and weight (kg) are required fields.' });
  }

  // Handle uploaded file
  let image_url = null;
  if (req.file) {
    image_url = `/uploads/${req.file.filename}`;
  } else {
    return res.status(400).json({ message: 'Please upload an image of the plastic scrap.' });
  }

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, user_id)
      .input('image_url', sql.NVarChar, image_url)
      .input('plastic_type', sql.NVarChar, plastic_type)
      .input('weight_kg', sql.Decimal(10, 2), parseFloat(weight_kg))
      .input('description', sql.NVarChar, description || null)
      .query(`
        INSERT INTO PlasticItems (user_id, image_url, plastic_type, weight_kg, description, status)
        OUTPUT INSERTED.id, INSERTED.user_id, INSERTED.image_url, INSERTED.plastic_type, INSERTED.weight_kg, INSERTED.description, INSERTED.status, INSERTED.created_at
        VALUES (@user_id, @image_url, @plastic_type, @weight_kg, @description, 'pending')
      `);

    res.status(201).json({
      message: 'Scrap Snapped! 📸 Your item has been submitted.',
      item: result.recordset[0]
    });
  } catch (err) {
    console.error('Error submitting plastic item:', err);
    res.status(500).json({ message: 'Server error while submitting item.' });
  }
};

// Get all plastic items submitted by the current user
exports.getPlasticItems = async (req, res) => {
  const user_id = req.user.id;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('user_id', sql.Int, user_id)
      .query('SELECT * FROM PlasticItems WHERE user_id = @user_id ORDER BY created_at DESC');

    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching plastic items:', err);
    res.status(500).json({ message: 'Server error while retrieving items.' });
  }
};

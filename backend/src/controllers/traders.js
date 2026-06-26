const { poolPromise, sql } = require('../config/db');

// Get all available traders with optional plastic type filter
exports.getTraders = async (req, res) => {
  const { plastic_type } = req.query;

  try {
    const pool = await poolPromise;
    let query = 'SELECT * FROM Traders WHERE is_available = 1';
    const request = pool.request();

    if (plastic_type) {
      request.input('plastic_type', sql.NVarChar, plastic_type);
      query += " AND accepted_plastic_types LIKE '%' + @plastic_type + '%'";
    }

    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching traders:', err);
    res.status(500).json({ message: 'Server error while fetching traders.' });
  }
};

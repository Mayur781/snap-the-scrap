const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve Static Uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/plastic-items', require('./routes/plasticItems'));
app.use('/api/traders', require('./routes/traders'));
app.use('/api/pickups', require('./routes/pickups'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Snap the Scrap Backend is running.' });
});

// Global Error Handler for file upload / Multer
app.use((err, req, res, next) => {
  if (err instanceof Error) {
    return res.status(400).json({ message: err.message });
  }
  res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

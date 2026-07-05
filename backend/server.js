const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({ 
  origin: process.env.CLIENT_URL || 'http://localhost:5173', 
  credentials: true 
}));
app.use(express.json({ limit: '10mb' }));

// Database Connection (Mocked for now or uses Localhost)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/beatx';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB Connected Successfully'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err.message);
    console.log('Ensure MongoDB is running locally or provide a valid URI in .env');
  });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/generate', require('./routes/generate'));
app.use('/api/songs', require('./routes/songs'));
app.use('/api/user', require('./routes/user'));

// Default Route
app.get('/', (req, res) => {
  res.json({ message: 'BeatX API is running...' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`BeatX Backend Server running on port ${PORT}`);
});

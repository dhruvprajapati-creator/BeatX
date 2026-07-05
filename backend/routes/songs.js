const express = require('express');
const router = express.Router();
const Song = require('../models/Song');
const authMiddleware = require('../middleware/auth');

// Get all songs for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const songs = await Song.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(songs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch songs' });
  }
});

// Get a specific song
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const song = await Song.findOne({ _id: req.params.id, userId: req.user.id });
    if (!song) return res.status(404).json({ message: 'Song not found' });
    res.json(song);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching song' });
  }
});

// Delete a song
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await Song.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!result) return res.status(404).json({ message: 'Song not found or unauthorized' });
    res.json({ message: 'Song deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete song' });
  }
});

module.exports = router;

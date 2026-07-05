const express = require('express');
const router = express.Router();
const axios = require('axios');
const Song = require('../models/Song');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, async (req, res) => {
  const { lyrics, genre, mood, tempo, vocalStyle, language } = req.body;
  const userId = req.user.id;

  if (!lyrics || lyrics.trim().length < 10) {
    return res.status(400).json({ message: 'Lyrics too short (min 10 characters)' });
  }

  try {
    // Forward to AI microservice
    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';
    
    const aiResponse = await axios.post(`${AI_SERVICE_URL}/generate`, {
      lyrics, genre, mood, tempo, vocal_style: vocalStyle, language
    }, { timeout: 600000 });

    const { audioUrl, beatUrl, mixingSuccess, duration } = aiResponse.data;

    const newSong = new Song({
      userId,
      lyrics,
      genre,
      mood,
      tempo,
      vocalStyle,
      language: language || 'english',
      audioUrl,
      beatUrl,
      mixingSuccess,
      duration
    });

    await newSong.save();

    res.status(201).json({
      message: 'Song generated successfully',
      songId: newSong._id,
      audioUrl,
      beatUrl,
      mixingSuccess,
      duration
    });
  } catch (err) {
    if (err.response) {
      console.error('AI Service Error:', err.response.status, err.response.data);
    } else {
      console.error('Generation error:', err.message);
    }
    res.status(500).json({ message: 'Failed to generate song. AI service might be down.' });
  }
});

module.exports = router;

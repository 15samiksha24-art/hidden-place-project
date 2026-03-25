const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Save a trip plan
router.post('/', protect, async (req, res) => {
  try {
    res.status(201).json({ message: 'Trip saved!', trip: req.body });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get saved trips
router.get('/', protect, async (req, res) => {
  try {
    res.json([]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
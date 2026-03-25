const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Place = require('../models/Place');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// DASHBOARD STATS
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalPlaces, pendingApprovals] = await Promise.all([
      User.countDocuments(),
      Place.countDocuments({ approved: true }),
      Place.countDocuments({ approved: false })
    ]);
    res.json({ totalUsers, totalPlaces, pendingApprovals });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ALL USERS
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE USER
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CHANGE USER ROLE
router.patch('/users/:id/role', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, { role: req.body.role }, { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PENDING PLACES
router.get('/pending', async (req, res) => {
  try {
    const places = await Place.find({ approved: false })
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(places);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ALL PLACES (admin view)
router.get('/places', async (req, res) => {
  try {
    const places = await Place.find()
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(places);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
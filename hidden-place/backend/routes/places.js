const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Place = require('../models/Place');
const { protect, adminOnly } = require('../middleware/auth');

// Setup photo upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const isValid = allowed.test(path.extname(file.originalname).toLowerCase())
      && allowed.test(file.mimetype);
    if (isValid) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  }
});

// GET ALL PLACES
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { approved: true };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
        { 'location.state': { $regex: search, $options: 'i' } }
      ];
    }
    const places = await Place.find(query).populate('addedBy', 'name').sort({ createdAt: -1 });
    res.json(places);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SINGLE PLACE
router.get('/:id', async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate('addedBy', 'name')
      .populate('reviews.user', 'name');
    if (!place) return res.status(404).json({ message: 'Place not found' });
    res.json(place);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD PLACE WITH PHOTOS
router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    const {
      name, description, history, city, state, address, lat, lng,
      category, entryFee, bestTime, activities
    } = req.body;

    // Get uploaded image paths
    const images = req.files
      ? req.files.map(f => `/uploads/${f.filename}`)
      : [];

    const place = await Place.create({
      name, description, history,
      location: { city, state, address, lat: lat || null, lng: lng || null },
      category: category || 'hidden',
      entryFee: entryFee || 0,
      bestTime,
      activities: activities ? activities.split(',').map(a => a.trim()).filter(Boolean) : [],
      images,
      addedBy: req.user._id,
      approved: req.user.role === 'admin'
    });

    res.status(201).json(place);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE PLACE (admin)
router.put('/:id', protect, adminOnly, upload.array('images', 5), async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const newImages = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const existingImages = req.body.existingImages
      ? (Array.isArray(req.body.existingImages) ? req.body.existingImages : [req.body.existingImages])
      : [];

    const updates = { ...req.body, images: [...existingImages, ...newImages] };
    delete updates.existingImages;

    const updated = await Place.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// APPROVE PLACE (admin)
router.patch('/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const place = await Place.findByIdAndUpdate(req.params.id, { approved: true }, { new: true });
    res.json(place);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE PLACE (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Place.findByIdAndDelete(req.params.id);
    res.json({ message: 'Place deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD REVIEW
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    place.reviews.push({ user: req.user._id, rating: Number(rating), comment });
    const avg = place.reviews.reduce((sum, r) => sum + r.rating, 0) / place.reviews.length;
    place.rating = Math.round(avg * 10) / 10;
    await place.save();

    const updated = await Place.findById(req.params.id).populate('reviews.user', 'name');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
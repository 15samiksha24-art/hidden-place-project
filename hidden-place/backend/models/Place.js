const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  history: { type: String, default: '' },
  location: {
    address: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    country: { type: String, default: 'India' },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null }
  },
  images: [{ type: String }],
  category: {
    type: String,
    enum: ['hidden', 'famous', 'historical', 'nature', 'religious', 'adventure'],
    default: 'hidden'
  },
  entryFee: { type: Number, default: 0 },
  bestTime: { type: String, default: '' },
  activities: [{ type: String }],
  nearbyHotels: [{
    name: String,
    pricePerNight: Number,
    rating: Number,
    link: String
  }],
  routes: [{
    from: String,
    distance: String,
    duration: String,
    mode: String
  }],
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approved: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: String,
    rating: Number,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Place', placeSchema);
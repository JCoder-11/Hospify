const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  country: {
    type: String,
    default: 'Nigeria'
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  services: {
    type: [String],
    default: [
      'Emergency Care',
      'Outpatient',
      'Inpatient',
      'Surgery',
      'Maternity'
    ]
  },
  beds: {
    type: Number,
    default: 0
  },
  staff: {
    type: Number,
    default: 0
  },
  operatingHours: {
    open: {
      type: String,
      default: '00:00'
    },
    close: {
      type: String,
      default: '23:59'
    },
    is24Hours: {
      type: Boolean,
      default: true
    }
  },
  verified: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  image: {
    type: String,
    default: null
  },
  admins: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for location-based queries
hospitalSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });
hospitalSchema.index({ city: 1, state: 1 });
hospitalSchema.index({ name: 1 });

module.exports = mongoose.model('Hospital', hospitalSchema);

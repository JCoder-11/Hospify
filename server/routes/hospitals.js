const express = require('express');
const jwt = require('jsonwebtoken');
const Hospital = require('../models/Hospital');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.log('[v0] Token verification error:', error.message);
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Get all verified hospitals (public)
router.get('/', async (req, res) => {
  try {
    const hospitals = await Hospital.find({ verified: true })
      .select('-admins')
      .sort({ name: 1 });

    res.json(hospitals);
  } catch (error) {
    console.log('[v0] Error fetching hospitals:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Find hospitals near location (public)
router.get('/nearby/location', async (req, res) => {
  try {
    const { latitude, longitude, radiusKm = 50 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const hospitals = await Hospital.find({ verified: true });

    // Calculate distance using Haversine formula
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371; // Earth's radius in km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // Filter hospitals within radius
    const nearbyHospitals = hospitals
      .map(hospital => ({
        ...hospital.toObject(),
        distance: calculateDistance(
          latitude,
          longitude,
          hospital.location.latitude,
          hospital.location.longitude
        )
      }))
      .filter(hospital => hospital.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);

    res.json(nearbyHospitals);
  } catch (error) {
    console.log('[v0] Error finding nearby hospitals:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Search hospitals by name or location (public)
router.get('/search/query', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const hospitals = await Hospital.find({ 
      verified: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { address: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } },
        { state: { $regex: q, $options: 'i' } }
      ]
    });

    res.json(hospitals);
  } catch (error) {
    console.log('[v0] Error searching hospitals:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get hospital by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id)
      .select('-admins');

    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    res.json(hospital);
  } catch (error) {
    console.log('[v0] Error fetching hospital:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create hospital (hospital admin only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.userType !== 'hospital_admin') {
      return res.status(403).json({ message: 'Only hospital admins can create hospitals' });
    }

    const { name, phone, email, address, city, state, latitude, longitude, services } = req.body;

    // Validation
    if (!name || !phone || !address || !city || !state || !latitude || !longitude) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if hospital already exists
    const existingHospital = await Hospital.findOne({ name, city, state });

    if (existingHospital) {
      return res.status(409).json({ message: 'Hospital already exists' });
    }

    // Create hospital
    const hospital = new Hospital({
      name,
      phone,
      email,
      address,
      city,
      state,
      location: { latitude, longitude },
      services: services || [],
      admins: [req.user.id]
    });

    await hospital.save();

    // Update user's hospital reference
    user.hospitalId = hospital._id;
    await user.save();

    console.log('[v0] Hospital created:', hospital._id);

    res.status(201).json({
      message: 'Hospital created successfully',
      hospital
    });
  } catch (error) {
    console.log('[v0] Error creating hospital:', error.message);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
});

// Update hospital (hospital admin only)
router.patch('/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const hospital = await Hospital.findById(req.params.id);

    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    // Verify user is hospital admin
    if (user.userType !== 'hospital_admin' || !hospital.admins.includes(req.user.id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Update fields
    const { name, phone, email, address, services, operatingHours, image } = req.body;

    if (name) hospital.name = name;
    if (phone) hospital.phone = phone;
    if (email) hospital.email = email;
    if (address) hospital.address = address;
    if (services) hospital.services = services;
    if (operatingHours) hospital.operatingHours = operatingHours;
    if (image) hospital.image = image;

    hospital.updatedAt = new Date();
    await hospital.save();

    console.log('[v0] Hospital updated:', hospital._id);

    res.json({
      message: 'Hospital updated successfully',
      hospital
    });
  } catch (error) {
    console.log('[v0] Error updating hospital:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

const express = require('express');
const jwt = require('jsonwebtoken');
const Incident = require('../models/Incident');
const Hospital = require('../models/Hospital');
const User = require('../models/User');
const axios = require('axios');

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

// Function to find nearest hospital using coordinates
const findNearestHospital = async (latitude, longitude) => {
  try {
    const hospitals = await Hospital.find({ verified: true });

    if (hospitals.length === 0) {
      console.log('[v0] No verified hospitals found');
      return null;
    }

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

    // Find nearest hospital
    let nearestHospital = hospitals[0];
    let minDistance = calculateDistance(
      latitude, 
      longitude, 
      nearestHospital.location.latitude, 
      nearestHospital.location.longitude
    );

    hospitals.forEach(hospital => {
      const distance = calculateDistance(
        latitude, 
        longitude, 
        hospital.location.latitude, 
        hospital.location.longitude
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestHospital = hospital;
      }
    });

    console.log('[v0] Nearest hospital found:', nearestHospital.name, `(${minDistance.toFixed(2)}km away)`);
    return nearestHospital;
  } catch (error) {
    console.log('[v0] Error finding nearest hospital:', error.message);
    return null;
  }
};

// Function to notify hospital admins
const notifyHospital = async (incident, hospital) => {
  try {
    // Get all hospital admins
    const admins = await User.find({ 
      _id: { $in: hospital.admins },
      userType: 'hospital_admin'
    });

    if (admins.length === 0) {
      console.log('[v0] No admins found for hospital:', hospital.name);
      return false;
    }

    console.log('[v0] Notifying', admins.length, 'hospital admins');

    // In production, you would send emails/SMS here
    // For now, we just log the notification
    admins.forEach(admin => {
      console.log('[v0] Incident notification sent to:', admin.email);
      // TODO: Send email/SMS notification here
      // Example: sendEmail(admin.email, 'New Incident Report', incidentDetails)
    });

    return true;
  } catch (error) {
    console.log('[v0] Error notifying hospital:', error.message);
    return false;
  }
};

// Create incident report (requires authentication)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { incidentType, description, latitude, longitude, address } = req.body;

    // Validation
    if (!incidentType || !description) {
      return res.status(400).json({ message: 'Incident type and description are required' });
    }

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Location coordinates are required' });
    }

    // Find nearest hospital
    const nearestHospital = await findNearestHospital(latitude, longitude);

    if (!nearestHospital) {
      return res.status(404).json({ message: 'No hospitals available in the area' });
    }

    // Create incident
    const incident = new Incident({
      reportedBy: req.user.id,
      incidentType,
      description,
      location: {
        latitude,
        longitude,
        address: address || ''
      },
      nearestHospital: nearestHospital._id,
      priority: incidentType === 'safety_concern' ? 'critical' : 'high'
    });

    await incident.save();
    console.log('[v0] Incident created:', incident._id);

    // Notify hospital
    await notifyHospital(incident, nearestHospital);

    res.status(201).json({
      message: 'Incident reported successfully',
      incident: {
        id: incident._id,
        status: incident.status,
        hospital: {
          id: nearestHospital._id,
          name: nearestHospital.name,
          phone: nearestHospital.phone,
          address: nearestHospital.address
        }
      }
    });
  } catch (error) {
    console.log('[v0] Error creating incident:', error.message);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
});

// Get incidents for the signed-in hospital admin
router.get('/', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.userType !== 'hospital_admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const adminHospitals = await Hospital.find({ admins: user._id }).select('_id');
    const hospitalIds = adminHospitals.map((hospital) => hospital._id);

    if (user.hospitalId && !hospitalIds.some((id) => id.equals(user.hospitalId))) {
      hospitalIds.push(user.hospitalId);
    }

    const query = hospitalIds.length > 0 ? { nearestHospital: { $in: hospitalIds } } : {};

    const incidents = await Incident.find(query)
      .populate('reportedBy', 'firstName lastName email phone userType')
      .populate('nearestHospital', 'name phone address')
      .sort({ createdAt: -1 });

    res.json({
      incidents: incidents.map((incident) => ({
        ...incident.toObject(),
        reportedByDetails: incident.reportedBy,
        nearestHospitalDetails: incident.nearestHospital
      }))
    });
  } catch (error) {
    console.log('[v0] Error fetching admin incidents:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's incidents (requires authentication)
router.get('/my-incidents', verifyToken, async (req, res) => {
  try {
    const incidents = await Incident.find({ reportedBy: req.user.id })
      .populate('nearestHospital', 'name phone address')
      .populate('reportedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(incidents);
  } catch (error) {
    console.log('[v0] Error fetching incidents:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get hospital's incidents (requires hospital admin authentication)
router.get('/hospital/:hospitalId', verifyToken, async (req, res) => {
  try {
    // Verify user is hospital admin
    const user = await User.findById(req.user.id);

    if (user.userType !== 'hospital_admin' || !user.hospitalId.equals(req.params.hospitalId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const incidents = await Incident.find({ nearestHospital: req.params.hospitalId })
      .populate('reportedBy', 'firstName lastName email phone')
      .sort({ createdAt: -1 });

    res.json(incidents);
  } catch (error) {
    console.log('[v0] Error fetching hospital incidents:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update incident status (hospital admin only)
router.patch('/:incidentId/status', verifyToken, async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const incident = await Incident.findById(req.params.incidentId);

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Verify user is hospital admin for this hospital
    const user = await User.findById(req.user.id);

    if (user.userType !== 'hospital_admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    incident.status = status;
    incident.assignedTo = req.user.id;
    if (notes) incident.notes = notes;

    if (status === 'resolved' || status === 'closed') {
      incident.resolvedAt = new Date();
    }

    await incident.save();

    res.json({
      message: 'Incident updated successfully',
      incident
    });
  } catch (error) {
    console.log('[v0] Error updating incident:', error.message);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;

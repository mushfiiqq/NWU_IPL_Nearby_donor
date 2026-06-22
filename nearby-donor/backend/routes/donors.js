const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/donors
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;
    
    let query = db.collection('donors');
    
    if (bloodGroup) {
      query = query.where('bloodGroup', '==', bloodGroup);
    }

    const snapshot = await query.get();
    
    let donors = [];
    snapshot.forEach(doc => {
      donors.push({ id: doc.id, ...doc.data() });
    });

    if (location) {
      donors = donors.filter(d => 
        d.location?.toLowerCase().includes(location.toLowerCase())
      );
    }

    res.json({
      success: true,
      count: donors.length,
      donors: donors.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    });
  } catch (error) {
    console.error('Get donors error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// @route   GET /api/donors/:uid
router.get('/:uid', async (req, res) => {
  try {
    const doc = await db.collection('donors').doc(req.params.uid).get();
    
    if (!doc.exists) {
      return res.status(404).json({ 
        success: false,
        message: 'Donor not found' 
      });
    }

    res.json({
      success: true,
      donor: { id: doc.id, ...doc.data() }
    });
  } catch (error) {
    console.error('Get donor error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// @route   POST /api/donors/register
router.post('/register', authMiddleware, async (req, res) => {
  try {
    const { fullName, age, phone, email, bloodGroup, location } = req.body;
    const uid = req.userId;

    const existing = await db.collection('donors').doc(uid).get();
    if (existing.exists) {
      return res.status(400).json({ 
        success: false,
        message: 'Already registered as donor' 
      });
    }

    if (age < 18) {
      return res.status(400).json({ 
        success: false,
        message: 'Must be 18 or older to donate' 
      });
    }

    await db.collection('donors').doc(uid).set({
      uid,
      fullName,
      age: parseInt(age),
      phone,
      email,
      bloodGroup,
      location,
      isAvailable: true,
      createdAt: new Date().toISOString()
    });

    await db.collection('users').doc(uid).update({
      isDonor: true
    });

    res.status(201).json({
      success: true,
      message: 'Donor registration successful'
    });

  } catch (error) {
    console.error('Register donor error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router;
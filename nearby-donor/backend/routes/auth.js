const express = require('express');
const router = express.Router();
const { auth, db } = require('../config/firebase');
const authMiddleware = require('../middleware/auth');

// @route   POST /api/auth/verify
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ 
        success: false,
        message: 'Token is required' 
      });
    }

    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;

    const userDoc = await db.collection('users').doc(uid).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      user: userDoc.data()
    });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// @route   POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, phone, address, isDonor, bloodGroup, age } = req.body;

    const userRecord = await auth.createUser({
      email,
      password,
      displayName: fullName,
    });

    const uid = userRecord.uid;

    await db.collection('users').doc(uid).set({
      uid,
      fullName,
      email,
      phone,
      address,
      isDonor: isDonor || false,
      createdAt: new Date().toISOString()
    });

    if (isDonor && bloodGroup && age) {
      await db.collection('donors').doc(uid).set({
        uid,
        fullName,
        age: parseInt(age),
        phone,
        email,
        bloodGroup,
        location: address,
        isAvailable: true,
        createdAt: new Date().toISOString()
      });
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        uid,
        fullName,
        email,
        phone,
        address,
        isDonor: isDonor || false
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Server error' 
    });
  }
});

// @route   GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      ...userDoc.data()
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router;
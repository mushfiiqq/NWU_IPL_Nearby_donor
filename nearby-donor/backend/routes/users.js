const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const authMiddleware = require('../middleware/auth');

// @route   PUT /api/users/profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { fullName, phone, address } = req.body;
    const uid = req.userId;

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;

    await userRef.update(updateData);

    const donorRef = db.collection('donors').doc(uid);
    const donorDoc = await donorRef.get();
    if (donorDoc.exists) {
      await donorRef.update(updateData);
    }

    const updatedUser = await userRef.get();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser.data()
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// @route   GET /api/users/profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const uid = req.userId;

    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const donorDoc = await db.collection('donors').doc(uid).get();

    res.json({
      success: true,
      user: userDoc.data(),
      donor: donorDoc.exists ? donorDoc.data() : null
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router;
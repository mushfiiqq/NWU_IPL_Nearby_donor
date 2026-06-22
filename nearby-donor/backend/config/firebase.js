const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

// Initialize Firebase Admin SDK using the JSON file
try {
  if (!admin.apps.length) {
    // Load the service account key file
    const serviceAccount = require('../serviceAccountKey.json');
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    console.log('✅ Firebase Admin SDK Initialized');
    console.log(`📊 Project: ${serviceAccount.project_id}`);
    console.log(`👤 Client Email: ${serviceAccount.client_email}`);
  }
} catch (error) {
  console.error('❌ Firebase Admin SDK Error:', error.message);
  console.log('\n🔧 Please fix:');
  console.log('1. Make sure serviceAccountKey.json exists in backend folder');
  console.log('2. The JSON file should be valid');
  console.log('3. Download it from: Firebase Console → Project Settings → Service Accounts');
  console.log('4. Click "Generate New Private Key"\n');
  process.exit(1);
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
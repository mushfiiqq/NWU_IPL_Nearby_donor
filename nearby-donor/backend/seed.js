const { db, auth } = require('./config/firebase');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    console.log('🔄 Seeding Firebase Database...');
    
    // Clear existing Firestore data
    const usersSnapshot = await db.collection('users').get();
    const donorsSnapshot = await db.collection('donors').get();

    const batch = db.batch();
    usersSnapshot.forEach(doc => batch.delete(doc.ref));
    donorsSnapshot.forEach(doc => batch.delete(doc.ref));
    await batch.commit();

    const donorData = [
      {
        uid: 'donor1',
        fullName: 'Dr. Atiq Ahmed',
        email: 'atiq@example.com',
        password: '123456',
        phone: '+8801712345678',
        address: 'Dhaka',
        isDonor: true,
        age: 32,
        bloodGroup: 'A+',
        location: 'Dhaka'
      },
      {
        uid: 'donor2',
        fullName: 'Fatema Begum',
        email: 'fatema@example.com',
        password: '123456',
        phone: '+8801812345678',
        address: 'Chittagong',
        isDonor: true,
        age: 28,
        bloodGroup: 'B+',
        location: 'Chittagong'
      },
      {
        uid: 'donor3',
        fullName: 'Rafiq Uddin',
        email: 'rafiq@example.com',
        password: '123456',
        phone: '+8801912345678',
        address: 'Khulna',
        isDonor: true,
        age: 35,
        bloodGroup: 'O+',
        location: 'Khulna'
      },
      {
        uid: 'donor4',
        fullName: 'Sabina Akter',
        email: 'sabina@example.com',
        password: '123456',
        phone: '+8801612345678',
        address: 'Rajshahi',
        isDonor: true,
        age: 26,
        bloodGroup: 'AB-',
        location: 'Rajshahi'
      }
    ];

    // Create users in Firebase Auth and Firestore
    for (const data of donorData) {
      try {
        // Create user in Firebase Auth
        const userRecord = await auth.createUser({
          uid: data.uid,
          email: data.email,
          password: data.password,
          displayName: data.fullName,
        });
        console.log(`✅ Created user: ${data.email}`);
      } catch (authError) {
        console.log(`⚠️ User ${data.email} already exists or error:`, authError.message);
        // If user exists, skip and continue
        continue;
      }

      // Save to Firestore
      await db.collection('users').doc(data.uid).set({
        uid: data.uid,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        isDonor: data.isDonor,
        createdAt: new Date().toISOString()
      });

      await db.collection('donors').doc(data.uid).set({
        uid: data.uid,
        fullName: data.fullName,
        age: data.age,
        phone: data.phone,
        email: data.email,
        bloodGroup: data.bloodGroup,
        location: data.location,
        isAvailable: true,
        createdAt: new Date().toISOString()
      });
    }

    console.log('✅ Firebase Database seeded successfully!');
    console.log('\n📝 Demo Donor Accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    donorData.forEach(d => {
      console.log(`🔴 ${d.fullName} (${d.bloodGroup})`);
      console.log(`   Email: ${d.email}`);
      console.log(`   Password: ${d.password}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });
    console.log('\n🎉 You can now login with these accounts!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete existing admins
    await User.deleteMany({ role: { $in: ['admin', 'super_admin'] } });

    const superAdmin = new User({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@skybooker.com',
      password: 'admin123',
      phone: '+1234567890',
      role: 'super_admin',
      status: 'active'
    });

    const admin = new User({
      firstName: 'John',
      lastName: 'Manager',
      email: 'manager@skybooker.com',
      password: 'manager123',
      phone: '+1234567891',
      role: 'admin',
      status: 'active'
    });

    await superAdmin.save();
    await admin.save();

    console.log('✅ Admin accounts created!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🛡️  SUPER ADMIN');
    console.log('   Email:    admin@skybooker.com');
    console.log('   Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍💼  ADMIN');
    console.log('   Email:    manager@skybooker.com');
    console.log('   Password: manager123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seedAdmin();
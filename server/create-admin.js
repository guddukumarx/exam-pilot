const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

const admins = [
  {
    name: 'Super Admin',
    email: 'super@exampilot.com',
    password: 'Super@123',
    role: 'admin'
  },
  {
    name: 'Admin User',
    email: 'admin@exampilot.com',
    password: 'Admin@123',
    role: 'admin'
  }
];

const createAdmins = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    for (const adminData of admins) {
      // Check if exists
      const exists = await User.findOne({ email: adminData.email });
      
      if (exists) {
        console.log(`⚠️ ${adminData.email} already exists`);
        continue;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminData.password, salt);

      // Create admin
      const admin = await User.create({
        name: adminData.name,
        email: adminData.email,
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        emailVerified: true,
        username: adminData.email.split('@')[0],
        bio: 'Platform Administrator'
      });

      console.log(`✅ Admin created: ${admin.email} / ${adminData.password}`);
    }

    console.log('\n🎉 All admins created successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

createAdmins();
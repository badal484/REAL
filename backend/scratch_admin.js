const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const findAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');
    
    const admins = await User.find({ role: 'Admin' }).select('email name');
    console.log('Admins found:', admins);
    
    if (admins.length === 0) {
      console.log('No admins found. Creating a default admin...');
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('Admin@123', 12);
      
      const newAdmin = await User.create({
        name: 'Super Admin',
        email: 'admin@urbanspace.com',
        phone: '9999999999',
        password: hashedPassword,
        role: 'Admin',
        isEmailVerified: true
      });
      console.log('Default admin created:', newAdmin.email);
    }
    
    mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
};

findAdmin();

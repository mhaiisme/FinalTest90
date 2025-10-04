require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const TeacherPosition = require('../models/TeacherPosition');

(async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await TeacherPosition.deleteMany({});

    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('admin123', 10);
    const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: hash, role: 'ADMIN' });
    console.log('Admin created', admin.email);

    const positions = [
      { name: 'Giáo viên bộ môn', code: 'GVBM', des: 'Giáo viên bộ môn' },
      { name: 'Hiệu trưởng', code: 'HT', des: 'Hiệu trưởng' },
      { name: 'Phó hiệu trưởng', code: 'HP', des: 'Phó hiệu trưởng' },
      { name: 'Thực tập sinh', code: 'TTS', des: 'Thực tập sinh' }
    ];
    await TeacherPosition.insertMany(positions);
    console.log('Positions seeded');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();

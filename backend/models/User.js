const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phoneNumber: { type: String },
  address: { type: String },
  identity: { type: String }, // CMND/CCCD
  dob: { type: Date },
  avatar: { type: String },
  isDeleted: { type: Boolean, default: false },
  role: {
    type: String,
    enum: ['STUDENT', 'TEACHER', 'ADMIN'],
    default: 'TEACHER'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);

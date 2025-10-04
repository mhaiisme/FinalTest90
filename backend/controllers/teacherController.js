const asyncHandler = require('express-async-handler');
const Teacher = require('../models/Teacher');
const User = require('../models/User');
const TeacherPosition = require('../models/TeacherPosition');
const generate10DigitCode = require('../utils/generateCode');
const mongoose = require('mongoose');

// create teacher (admin)
const createTeacher = asyncHandler(async (req, res) => {
  const { user, teacher } = req.body;
  // user: {name,email,password,phoneNumber,...}
  // teacher: {startDate,endDate,teacherPositions, degrees}
  if (!user || !user.email || !user.name) return res.status(400).json({ message: 'user info required' });

  // if user exists by email -> use existing user
  let existing = await User.findOne({ email: user.email });
  if (existing) {
    // if user exists but deleted -> reactivate
    if (existing.isDeleted) existing.isDeleted = false;
  } else {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(user.password || '123456', salt);
    existing = await User.create({ ...user, password: hashed });
  }

  // generate unique code
  let code = generate10DigitCode();
  while (await Teacher.findOne({ code })) code = generate10DigitCode();

  const teacherDoc = await Teacher.create({
    userId: existing._id,
    code,
    startDate: teacher?.startDate,
    endDate: teacher?.endDate,
    teacherPositions: teacher?.teacherPositions || [],
    degrees: teacher?.degrees || []
  });

  res.status(201).json(await teacherDoc.populate('userId', '-password').populate('teacherPositions'));
});

// get list with search + pagination + filter
const getTeachers = asyncHandler(async (req, res) => {
  let { page = 1, limit = 10, search = '', position, isActive } = req.query;
  page = parseInt(page);
  limit = parseInt(limit);

  const query = { isDeleted: false };
  if (typeof isActive !== 'undefined') query.isActive = isActive === 'true';

  if (position) {
    // position can be id or code
    const pos = await TeacherPosition.findOne({ $or: [{ _id: position }, { code: position }, { name: position }] });
    if (pos) query.teacherPositions = pos._id;
    else query.teacherPositions = { $exists: false }; // no results
  }

  if (search) {
    // search in code, name (user.name), email, phoneNumber, identity
    // we'll join via aggregate to search user fields
    const match = { $and: [query] };
    // Use aggregate pipeline
    const pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $match: {
          $or: [
            { 'code': { $regex: search, $options: 'i' } },
            { 'user.name': { $regex: search, $options: 'i' } },
            { 'user.email': { $regex: search, $options: 'i' } },
            { 'user.phoneNumber': { $regex: search, $options: 'i' } },
            { 'user.identity': { $regex: search, $options: 'i' } }
          ]
        }
      }
    ];

    const totalAgg = await Teacher.aggregate([...pipeline, { $count: 'total' }]);
    const total = totalAgg[0] ? totalAgg[0].total : 0;
    const docs = await Teacher.aggregate([
      ...pipeline,
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: 'teacherpositions',
          localField: 'teacherPositions',
          foreignField: '_id',
          as: 'teacherPositions'
        }
      }
    ]);
    return res.json({ total, page, limit, data: docs });
  }

  // default find + populate
  const total = await Teacher.countDocuments(query);
  const data = await Teacher.find(query)
    .populate('userId', '-password')
    .populate('teacherPositions')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ total, page, limit, data });
});

// get by id
const getTeacherById = asyncHandler(async (req, res) => {
  const t = await Teacher.findById(req.params.id).populate('userId', '-password').populate('teacherPositions');
  if (!t || t.isDeleted) return res.status(404).json({ message: 'Not found' });
  res.json(t);
});

// update teacher (patch)
const updateTeacher = asyncHandler(async (req, res) => {
  const t = await Teacher.findById(req.params.id);
  if (!t || t.isDeleted) return res.status(404).json({ message: 'Not found' });

  // update teacher fields
  const { startDate, endDate, teacherPositions, isActive, degrees } = req.body.teacher || {};
  if (typeof isActive !== 'undefined') t.isActive = isActive;
  if (startDate) t.startDate = startDate;
  if (endDate) t.endDate = endDate;
  if (teacherPositions) t.teacherPositions = teacherPositions;
  if (degrees) t.degrees = degrees;

  // optionally update user
  if (req.body.user) {
    await User.findByIdAndUpdate(t.userId, { $set: req.body.user }, { new: true });
  }
  await t.save();
  res.json(await t.populate('userId', '-password').populate('teacherPositions'));
});

// soft delete teacher
const deleteTeacher = asyncHandler(async (req, res) => {
  const t = await Teacher.findById(req.params.id);
  if (!t) return res.status(404).json({ message: 'Not found' });
  t.isDeleted = true;
  await t.save();
  // optional: mark user deleted
  await User.findByIdAndUpdate(t.userId, { isDeleted: true });
  res.json({ message: 'deleted' });
});

// degrees: add
const addDegree = asyncHandler(async (req, res) => {
  const t = await Teacher.findById(req.params.id);
  if (!t) return res.status(404).json({ message: 'Not found' });
  t.degrees.push(req.body);
  await t.save();
  res.json(t.degrees);
});

// degrees: update by degree index/id (need to pass degreeId)
const updateDegree = asyncHandler(async (req, res) => {
  const { degreeId } = req.params;
  const t = await Teacher.findOne({ 'degrees._id': degreeId });
  if (!t) return res.status(404).json({ message: 'degree not found' });
  const degree = t.degrees.id(degreeId);
  Object.assign(degree, req.body);
  await t.save();
  res.json(degree);
});

// degrees: remove
const removeDegree = asyncHandler(async (req, res) => {
  const { degreeId } = req.params;
  const t = await Teacher.findOne({ 'degrees._id': degreeId });
  if (!t) return res.status(404).json({ message: 'degree not found' });
  t.degrees.id(degreeId).remove();
  await t.save();
  res.json({ message: 'removed' });
});

module.exports = {
  createTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher,
  addDegree, updateDegree, removeDegree
};
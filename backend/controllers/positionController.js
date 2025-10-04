const asyncHandler = require('express-async-handler');
const TeacherPosition = require('../models/TeacherPosition');

// create
const createPosition = asyncHandler(async (req, res) => {
  const { name, code, des, isActive } = req.body;
  if (!name || !code) return res.status(400).json({ message: 'name and code required' });
  const exists = await TeacherPosition.findOne({ code });
  if (exists) return res.status(400).json({ message: 'code exists' });
  const pos = await TeacherPosition.create({ name, code, des, isActive });
  res.status(201).json(pos);
});

// list
const getPositions = asyncHandler(async (req, res) => {
  const list = await TeacherPosition.find({ isDeleted: false }).sort({ createdAt: 1 });
  res.json(list);
});

// update
const updatePosition = asyncHandler(async (req, res) => {
  const pos = await TeacherPosition.findById(req.params.id);
  if (!pos) return res.status(404).json({ message: 'Position not found' });
  Object.assign(pos, req.body);
  await pos.save();
  res.json(pos);
});

// soft delete
const deletePosition = asyncHandler(async (req, res) => {
  const pos = await TeacherPosition.findById(req.params.id);
  if (!pos) return res.status(404).json({ message: 'Position not found' });
  pos.isDeleted = true;
  await pos.save();
  res.json({ message: 'deleted' });
});

module.exports = { createPosition, getPositions, updatePosition, deletePosition };

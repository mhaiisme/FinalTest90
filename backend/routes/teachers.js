const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const teacherCtrl = require('../controllers/teacherController');

// public for authenticated users: list & get
router.get('/', protect, teacherCtrl.getTeachers);
router.get('/:id', protect, teacherCtrl.getTeacherById);

// create/update/delete -> admin only
router.post('/', protect, admin, teacherCtrl.createTeacher);
router.put('/:id', protect, admin, teacherCtrl.updateTeacher);
router.delete('/:id', protect, admin, teacherCtrl.deleteTeacher);

// degrees
router.post('/:id/degrees', protect, admin, teacherCtrl.addDegree);
router.put('/degrees/:degreeId', protect, admin, teacherCtrl.updateDegree);
router.delete('/degrees/:degreeId', protect, admin, teacherCtrl.removeDegree);

module.exports = router;

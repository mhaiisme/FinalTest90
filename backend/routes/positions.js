const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { createPosition, getPositions, updatePosition, deletePosition } = require('../controllers/positionController');

router.get('/', protect, getPositions);
router.post('/', protect, admin, createPosition);
router.put('/:id', protect, admin, updatePosition);
router.delete('/:id', protect, admin, deletePosition);

module.exports = router;

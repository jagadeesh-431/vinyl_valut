const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  getRecordStats,
  searchDiscogs,
} = require('../controllers/recordController');

const router = express.Router();

router.get('/', protect, getRecords);
router.post('/', protect, createRecord);
router.get('/stats', protect, getRecordStats);
router.get('/discogs-search', protect, searchDiscogs);
router.get('/:id', protect, getRecordById);
router.put('/:id', protect, updateRecord);
router.delete('/:id', protect, deleteRecord);

module.exports = router;

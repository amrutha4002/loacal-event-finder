const express = require('express');
const router = express.Router();
const { getVerificationRequests, handleVerification, getAllEvents, deleteEventAdmin } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/requests', protect, admin, getVerificationRequests);
router.put('/requests/:id', protect, admin, handleVerification);
router.get('/events', protect, admin, getAllEvents);
router.delete('/events/:id', protect, admin, deleteEventAdmin);

module.exports = router;

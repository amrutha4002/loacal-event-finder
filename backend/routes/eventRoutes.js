const express = require('express');
const router = express.Router();
const { getEvents, getEventById, createEvent, deleteEvent, rsvpEvent, getOrganizerEvents } = require('../controllers/eventController');
const { protect, organizer } = require('../middleware/authMiddleware');

router.route('/')
    .get(getEvents)
    .post(protect, organizer, createEvent);

router.get('/organizer', protect, organizer, getOrganizerEvents);

router.route('/:id')
    .get(getEventById)
    .delete(protect, deleteEvent);

router.post('/:id/rsvp', protect, rsvpEvent);

module.exports = router;

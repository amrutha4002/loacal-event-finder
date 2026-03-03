const Event = require('../models/Event');
const User = require('../models/User');

const getEvents = async (req, res) => {
    try {
        const { lat, lng, distance = 10 } = req.query; // distance in km
        let query = {};

        if (lat && lng) {
            query.location = {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(lng), parseFloat(lat)]
                    },
                    $maxDistance: distance * 1000 // Convert km to meters
                }
            };
        }

        if (req.query.category) query.category = req.query.category;
        if (req.query.date) query.date = { $gte: new Date(req.query.date) };

        const events = await Event.find(query).populate('organizer', 'name');
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('organizer', 'name');
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json(event);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createEvent = async (req, res) => {
    const { title, description, category, date, location } = req.body;
    try {
        if (!req.user.isVerifiedOrganizer && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only verified organizers can create events' });
        }

        const event = await Event.create({
            title, description, category, date, location, organizer: req.user.id
        });
        res.status(201).json(event);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await event.deleteOne();
        res.json({ message: 'Event removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const rsvpEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        const user = await User.findById(req.user.id);

        if (!event) return res.status(404).json({ message: 'Event not found' });

        const isRsvpd = event.rsvps.includes(req.user.id);

        if (isRsvpd) {
            event.rsvps = event.rsvps.filter(id => id.toString() !== req.user.id);
            event.interestCount -= 1;
            user.rsvps = user.rsvps.filter(id => id.toString() !== event.id);
        } else {
            event.rsvps.push(req.user.id);
            event.interestCount += 1;
            user.rsvps.push(event.id);
        }

        await event.save();
        await user.save();

        res.json({ message: isRsvpd ? 'RSVP removed' : 'RSVP added', interestCount: event.interestCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getOrganizerEvents = async (req, res) => {
    try {
        const events = await Event.find({ organizer: req.user.id });
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getEvents, getEventById, createEvent, deleteEvent, rsvpEvent, getOrganizerEvents };

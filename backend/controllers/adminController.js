const User = require('../models/User');
const VerificationRequest = require('../models/VerificationRequest');
const Event = require('../models/Event');

const getVerificationRequests = async (req, res) => {
    try {
        const requests = await VerificationRequest.find({ status: 'pending' }).populate('user', 'name email');
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const handleVerification = async (req, res) => {
    try {
        const { status } = req.body;
        const request = await VerificationRequest.findById(req.params.id);

        if (!request) return res.status(404).json({ message: 'Request not found' });

        request.status = status;
        await request.save();

        if (status === 'approved') {
            const user = await User.findById(request.user);
            user.isVerifiedOrganizer = true;
            await user.save();
        }

        res.json({ message: `Request ${status}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find().populate('organizer', 'name email');
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteEventAdmin = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        await event.deleteOne();
        res.json({ message: 'Event removed by Admin' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getVerificationRequests, handleVerification, getAllEvents, deleteEventAdmin };

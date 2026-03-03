const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    date: { type: Date, required: true },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    interestCount: { type: Number, default: 0 },
    rsvps: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, {
    timestamps: true
});

eventSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Event', eventSchema);

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Event = require('./models/Event');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/localeventfinder');

const seedData = async () => {
    try {
        await User.deleteMany();
        await Event.deleteMany();

        const hashedPassword = await bcrypt.hash('password123', 10);

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@test.com',
            password: hashedPassword,
            role: 'admin'
        });

        const organizer = await User.create({
            name: 'Local Events Org',
            email: 'organizer@test.com',
            password: hashedPassword,
            role: 'organizer',
            isVerifiedOrganizer: true
        });

        const user = await User.create({
            name: 'Regular User',
            email: 'user@test.com',
            password: hashedPassword,
            role: 'user'
        });

        const events = [
            {
                title: 'Summer Music Fest',
                description: 'Join us for a weekend of live music, food trucks, and fun in the sun.',
                category: 'Music',
                date: new Date(Date.now() + 86400000 * 2), // 2 days from now
                location: {
                    type: 'Point',
                    coordinates: [-0.12, 51.51] // Longitude, Latitude
                },
                organizer: organizer._id,
                interestCount: 42
            },
            {
                title: 'Tech Meetup 2026',
                description: 'Networking event for software developers and tech enthusiasts.',
                category: 'Tech',
                date: new Date(Date.now() + 86400000 * 5),
                location: {
                    type: 'Point',
                    coordinates: [-0.09, 51.505]
                },
                organizer: organizer._id,
                interestCount: 15
            },
            {
                title: 'Community Art Walk',
                description: 'Explore local art galleries and meet the artists.',
                category: 'Arts',
                date: new Date(Date.now() + 86400000 * 7),
                location: {
                    type: 'Point',
                    coordinates: [-0.11, 51.52]
                },
                organizer: organizer._id,
                interestCount: 8
            }
        ];

        await Event.insertMany(events);

        console.log('Database seeded successfully!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();

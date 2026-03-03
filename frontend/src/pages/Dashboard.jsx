import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { PlusCircle, CheckCircle, XCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, Popup } from 'react-leaflet';

const LocationPicker = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });
    return position ? (
        <Marker position={position}>
            <Popup>Selected Location</Popup>
        </Marker>
    ) : null;
};

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('events');

    // Admin states
    const [requests, setRequests] = useState([]);
    const [allEvents, setAllEvents] = useState([]);

    // Organizer states
    const [orgEvents, setOrgEvents] = useState([]);
    const [newEvent, setNewEvent] = useState({ title: '', description: '', category: 'Music', date: '' });
    const [position, setPosition] = useState(null);

    useEffect(() => {
        if (!user) return;
        const fetchAdminData = async () => {
            try {
                const { data: reqData } = await axios.get('http://localhost:5000/api/admin/requests', { headers: { Authorization: `Bearer ${user.token}` } });
                setRequests(reqData);
                const { data: evtData } = await axios.get('http://localhost:5000/api/admin/events', { headers: { Authorization: `Bearer ${user.token}` } });
                setAllEvents(evtData);
            } catch (err) { }
        };

        const fetchOrgData = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/events/organizer', { headers: { Authorization: `Bearer ${user.token}` } });
                setOrgEvents(data);
            } catch (err) { }
        };

        if (user.role === 'admin') fetchAdminData();
        if (user.role === 'organizer') fetchOrgData();
    }, [user]);

    const handleAdminAction = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/admin/requests/${id}`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
            setRequests(requests.filter(r => r._id !== id));
        } catch (err) { }
    };

    const handleAdminDeleteEvent = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/admin/events/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setAllEvents(allEvents.filter(e => e._id !== id));
        } catch (err) { }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        if (!position) return alert('Please select a location on the map');
        try {
            const payload = {
                title: newEvent.title, description: newEvent.description, category: newEvent.category, date: newEvent.date,
                location: { type: 'Point', coordinates: [position[1], position[0]] } // lng, lat
            };
            await axios.post('http://localhost:5000/api/events', payload, { headers: { Authorization: `Bearer ${user.token}` } });
            alert('Event created successfully');
            // refetch
            const { data } = await axios.get('http://localhost:5000/api/events/organizer', { headers: { Authorization: `Bearer ${user.token}` } });
            setOrgEvents(data);
            setNewEvent({ title: '', description: '', category: 'Music', date: '' });
            setActiveTab('events');
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating event');
        }
    };

    if (!user) return <div className="text-center py-20 text-gray-500">Please login to view dashboard</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 min-h-[500px] overflow-hidden">
            <div className="bg-gray-50 p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">Welcome, {user.name}</h2>
                    <p className="text-gray-500 font-medium">{user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard</p>
                </div>
                {user.role === 'organizer' && !user.isVerifiedOrganizer && (
                    <span className="bg-amber-100 text-amber-800 text-sm px-4 py-2 rounded-full font-bold shadow-sm">
                        Pending Verification
                    </span>
                )}
            </div>

            <div className="p-8">
                {user.role === 'admin' && (
                    <div className="space-y-8">
                        <div className="flex space-x-4 border-b pb-4 mb-6">
                            <button className={`font-semibold pb-2 border-b-2 transition ${activeTab === 'requests' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('requests')}>Verification Requests</button>
                            <button className={`font-semibold pb-2 border-b-2 transition ${activeTab === 'events' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('events')}>Manage Events</button>
                        </div>
                        {activeTab === 'requests' && (
                            <ul className="divide-y divide-gray-100 border rounded-xl overflow-hidden shadow-sm">
                                {requests.map(req => (
                                    <li key={req._id} className="p-6 bg-white hover:bg-gray-50 transition flex justify-between items-center">
                                        <div>
                                            <span className="font-bold text-lg">{req.user.name}</span>
                                            <span className="text-gray-500 ml-2">({req.user.email})</span>
                                        </div>
                                        <div className="flex space-x-3 text-white">
                                            <button onClick={() => handleAdminAction(req._id, 'approved')} className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg font-medium transition shadow-sm flex items-center">
                                                <CheckCircle className="w-4 h-4 mr-2" /> Approve
                                            </button>
                                            <button onClick={() => handleAdminAction(req._id, 'rejected')} className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition shadow-sm flex items-center">
                                                <XCircle className="w-4 h-4 mr-2" /> Reject
                                            </button>
                                        </div>
                                    </li>
                                ))}
                                {requests.length === 0 && <li className="p-8 text-center text-gray-500 font-medium">No pending requests!</li>}
                            </ul>
                        )}
                        {activeTab === 'events' && (
                            <ul className="divide-y divide-gray-100 border rounded-xl overflow-hidden shadow-sm">
                                {allEvents.map(evt => (
                                    <li key={evt._id} className="p-6 bg-white hover:bg-gray-50 transition flex justify-between items-center">
                                        <div>
                                            <div className="font-bold text-lg">{evt.title} <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full ml-2">{evt.category}</span></div>
                                            <div className="text-gray-500 font-medium mt-1">Organized by {evt.organizer?.name}</div>
                                        </div>
                                        <button onClick={() => handleAdminDeleteEvent(evt._id)} className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 px-4 py-2 rounded-lg font-bold border border-red-200 transition shadow-sm">
                                            Remove Event
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {user.role === 'organizer' && (
                    <div className="space-y-8">
                        <div className="flex space-x-4 border-b pb-4 mb-6">
                            <button className={`font-semibold pb-2 border-b-2 transition ${activeTab === 'events' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('events')}>My Events</button>
                            <button className={`font-semibold pb-2 border-b-2 transition ${activeTab === 'create' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('create')}>Create New Event</button>
                        </div>

                        {activeTab === 'events' && (
                            <ul className="divide-y divide-gray-100 border rounded-xl overflow-hidden shadow-sm">
                                {orgEvents.map(evt => (
                                    <li key={evt._id} className="p-6 bg-white hover:bg-gray-50 transition flex justify-between items-center">
                                        <div>
                                            <div className="font-bold text-lg">{evt.title}</div>
                                            <div className="text-gray-500 font-medium mt-1">{new Date(evt.date).toLocaleDateString()} &middot; {evt.interestCount} RSVPs</div>
                                        </div>
                                    </li>
                                ))}
                                {orgEvents.length === 0 && <li className="p-8 text-center text-gray-500 font-medium">You haven't created any events yet!</li>}
                            </ul>
                        )}

                        {activeTab === 'create' && (
                            <form onSubmit={handleCreateEvent} className="bg-white p-8 border rounded-xl shadow-sm space-y-6">
                                {!user.isVerifiedOrganizer && (
                                    <div className="bg-amber-50 text-amber-800 p-4 rounded-lg font-medium border border-amber-200 mb-6 flex items-start">
                                        <span className="text-2xl mr-3">⚠️</span> You must be verified by an admin before you can create events. You can fill out the form, but submission will fail.
                                    </div>
                                )}

                                <h3 className="text-xl font-bold text-gray-900 border-b pb-4">Event Details</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-semibold text-gray-700 block mb-2">Title</label>
                                        <input type="text" required value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-gray-700 block mb-2">Category</label>
                                        <select value={newEvent.category} onChange={e => setNewEvent({ ...newEvent, category: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition">
                                            <option>Music</option><option>Tech</option><option>Sports</option><option>Arts</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-sm font-semibold text-gray-700 block mb-2">Description</label>
                                        <textarea required rows="3" value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"></textarea>
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-gray-700 block mb-2">Date and Time</label>
                                        <input type="datetime-local" required value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" />
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <label className="text-sm font-semibold text-gray-700 block mb-2">Location (Click map to drop marker)</label>
                                    <div className="h-80 rounded-xl overflow-hidden shadow-inner border border-gray-200">
                                        <MapContainer center={[51.505, -0.09]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            <LocationPicker position={position} setPosition={setPosition} />
                                        </MapContainer>
                                    </div>
                                </div>

                                <button type="submit" disabled={!user.isVerifiedOrganizer && user.role !== 'admin'} className="mt-8 flex items-center justify-center w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm">
                                    <PlusCircle className="mr-2 h-5 w-5" /> Publish Event
                                </button>
                            </form>
                        )}
                    </div>
                )}

                {user.role === 'user' && (
                    <div className="text-center py-20">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to explore?</h3>
                        <p className="text-gray-500 mb-8 max-w-md mx-auto">Head over to the home page to discover events happening near you and RSVP to secure your spot.</p>
                        <a href="/" className="inline-block bg-blue-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-blue-700 transition shadow-sm">
                            Explore Events
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;

import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Calendar, MapPin, Users, Heart } from 'lucide-react';

const EventDetails = () => {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await axios.get(`http://localhost:5000/api/events/${id}`);
                setEvent(data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    const handleRsvp = async () => {
        if (!user) return alert('Please login to RSVP');
        try {
            const { data } = await axios.post(`http://localhost:5000/api/events/${id}/rsvp`, {}, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setEvent({ ...event, interestCount: data.interestCount, rsvps: event.rsvps }); // simplifying RSVP state update
            // In a real app we would refetch or update the rsvp array properly to toggle the button state accurately
            window.location.reload();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    if (!event) return <div className="text-center py-20 text-gray-500">Event not found.</div>;

    const isRsvpd = user && event.rsvps?.includes(user._id);

    return (
        <div className="max-w-4xl mx-auto py-8 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full mb-4 font-semibold">
                                {event.category}
                            </span>
                            <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{event.title}</h1>
                            <p className="text-gray-500 font-medium font-medium mb-6">Organized by {event.organizer?.name || 'Unknown'}</p>
                        </div>
                        <button
                            onClick={handleRsvp}
                            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold transition shadow-sm ${isRsvpd ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            <Heart className={`w-5 h-5 ${isRsvpd ? 'fill-current' : ''}`} />
                            <span>{isRsvpd ? 'Not Interested' : 'I am Interested'}</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8 pb-8 border-b border-gray-100">
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-gray-900">About the Event</h3>
                            <p className="text-gray-600 leading-relaxed">{event.description}</p>
                        </div>
                        <div className="space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                            <div className="flex items-center text-gray-700">
                                <Calendar className="w-6 h-6 mr-4 text-blue-500" />
                                <div>
                                    <div className="font-semibold">Date & Time</div>
                                    <div className="text-sm text-gray-500">
                                        {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <Users className="w-6 h-6 mr-4 text-blue-500" />
                                <div>
                                    <div className="font-semibold">Interest</div>
                                    <div className="text-sm text-gray-500">{event.interestCount} people interested</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                            <MapPin className="w-6 h-6 mr-2 text-blue-500" /> Event Location
                        </h3>
                        <div className="h-[400px] rounded-xl overflow-hidden shadow-sm border border-gray-100">
                            <MapContainer center={[event.location.coordinates[1], event.location.coordinates[0]]} zoom={15} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                                <TileLayer
                                    attribution='&copy; OpenStreetMap contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <Marker position={[event.location.coordinates[1], event.location.coordinates[0]]}>
                                    <Popup>{event.title}</Popup>
                                </Marker>
                            </MapContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;

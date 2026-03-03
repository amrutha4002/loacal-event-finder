import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { Calendar, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for default Leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

function LocationMarker({ position }) {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.flyTo(position, 13);
        }
    }, [position, map]);

    return position === null ? null : (
        <Marker position={position}>
            <Popup>You are here</Popup>
        </Marker>
    );
}

const Home = () => {
    const [events, setEvents] = useState([]);
    const [position, setPosition] = useState(null);
    const [distance, setDistance] = useState(10);
    const [category, setCategory] = useState('');

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
            (err) => console.error(err)
        );
    }, []);

    useEffect(() => {
        const fetchEvents = async () => {
            let url = `http://localhost:5000/api/events?distance=${distance}`;
            if (position) {
                url += `&lat=${position[0]}&lng=${position[1]}`;
            }
            if (category) url += `&category=${category}`;
            try {
                const { data } = await axios.get(url);
                setEvents(data);
            } catch (err) {
                console.error(err);
            }
        };
        if (position) fetchEvents();
    }, [position, distance, category]);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="text-center py-8">
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Connecting Community, Discovering Local Experiences</h1>
                <p className="text-lg text-gray-500 max-w-2xl mx-auto">Find amazing events happening right around the corner. Join your community and make new memories.</p>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="flex gap-4 w-full sm:w-auto">
                    <select
                        className="p-2 border border-gray-200 rounded-md bg-gray-50 flex-1 hover:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition"
                        value={distance}
                        onChange={(e) => setDistance(e.target.value)}
                    >
                        <option value={1}>1 km</option>
                        <option value={5}>5 km</option>
                        <option value={10}>10 km</option>
                        <option value={50}>50 km</option>
                    </select>
                    <select
                        className="p-2 border border-gray-200 rounded-md bg-gray-50 flex-1 hover:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        <option value="Music">Music</option>
                        <option value="Tech">Tech</option>
                        <option value="Sports">Sports</option>
                        <option value="Arts">Arts</option>
                    </select>
                </div>
                <div className="text-sm font-medium text-gray-500">
                    Showing {events.length} events near you
                </div>
            </div>

            <div className="h-[500px] rounded-xl overflow-hidden shadow-sm border border-gray-100">
                <MapContainer center={[51.505, -0.09]} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <LocationMarker position={position} />
                    {events.map(event => (
                        <Marker key={event._id} position={[event.location.coordinates[1], event.location.coordinates[0]]}>
                            <Popup>
                                <div className="font-semibold text-lg">{event.title}</div>
                                <div className="text-sm text-gray-600 mb-2">{event.category}</div>
                                <Link to={`/events/${event._id}`} className="text-blue-600 hover:text-blue-800 font-medium">View Details</Link>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {events.map((event) => (
                    <div key={event._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                        <span className="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full mb-3 font-medium">
                            {event.category}
                        </span>
                        <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
                        <div className="flex items-center text-sm text-gray-500 mb-2">
                            <Calendar className="w-4 h-4 mr-2" />
                            {new Date(event.date).toLocaleDateString()} @ {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center text-sm text-gray-500 mb-4">
                            <Users className="w-4 h-4 mr-2" />
                            {event.interestCount} interested
                        </div>
                        <Link to={`/events/${event._id}`} className="block w-full text-center bg-gray-50 text-blue-600 font-medium py-2 rounded-lg hover:bg-blue-50 transition border border-gray-100 hover:border-blue-100">
                            View Event
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;

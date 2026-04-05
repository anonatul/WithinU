const BASE = import.meta.env.VITE_API_BASE_URL;

const fetchRooms = (token) =>
    fetch(`${BASE}/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
    });

export default fetchRooms;

const BASE = import.meta.env.VITE_API_BASE_URL;

const fetchToken = (lat, lon) =>
    fetch(`${BASE}/token/geo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lon }),
    });

export default fetchToken;

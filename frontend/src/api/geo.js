const BASE = import.meta.env.VITE_API_BASE_URL;

const fetchToken = (lat, lon, bypass_code) => {
    return fetch(`${BASE}/token/geo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lon, bypass_code }),
    });
}

export default fetchToken;

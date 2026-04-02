const BASE = import.meta.env.VITE_API_BASE_URL;

export const getMessages = (roomId, token, after) => {
    let url = `${BASE}/messages?room_id=${roomId}`;
    if (after) url += `&after=${encodeURIComponent(after)}`;
    return fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

export const postMessage = (roomId, token, text) =>
    fetch(`${BASE}/messages?room_id=${roomId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ room_id: roomId, text }),
    });

export default getMessages;
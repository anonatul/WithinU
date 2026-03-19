const BASE = import.meta.env.VITE_API_BASE_URL;

const getMessages = async (roomID, token, after) => {
    let url = `${BASE}/messages?room_id=${roomID}`;
    if (after) url += `&after=${encodeURIComponent(after)}`;

    const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return response;
};

export const postMessage = async (roomID, token, message) => {
    const response = await fetch(`${BASE}/messages?room_id=${roomID}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ room_id: roomID, text: message }),
    });
    return response;
};

export default getMessages;
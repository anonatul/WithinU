const BASE = import.meta.env.VITE_API_BASE_URL;

export const claimUsername = (token, username) =>
    fetch(`${BASE}/token/username`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username }),
    });

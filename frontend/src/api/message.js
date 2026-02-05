const getMessages = async (roomID, token, after) => {
    try {
        if(!after) {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/messages?room_id=${roomID}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response;
        } else {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/messages?room_id=${roomID}&after=${after}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response;
        }

    } catch (error) {
        throw new Error(error);
    }
}

export default getMessages;
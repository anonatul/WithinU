const ROOMS_URL =  `${import.meta.env.VITE_API_BASE_URL}/rooms`;

const fetchRooms = async (token) => {
    try {
        const response = await fetch(ROOMS_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            },
        });
        
        return response;
    } catch (error) {
        console.error("Error fetching rooms:", error);
        throw new Error("Error fetching rooms:", error);
    }
}

export default fetchRooms;




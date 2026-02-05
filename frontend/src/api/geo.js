const GEO_URL = `${import.meta.env.VITE_API_BASE_URL}/token/geo`;

const fetchToken = async (lat, lon) => {
    try {
        const response = await fetch(GEO_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lat,
          lon
        })
      });

      return response;
    } catch (error) {
        console.error(error);
    }
};

export default fetchToken;

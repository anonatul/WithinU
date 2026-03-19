import { useState, useRef } from "react";
import fetchToken from "../api/geo.js";
import { claimUsername } from "../api/username.js";

export const GEO_STATES = Object.freeze({
    IDLE: "idle",
    VERIFYING: "verifying",
    CHOOSING_USERNAME: "choosingUsername",
    VERIFIED: "verified",
    DENIED: "denied",
    RATE_LIMITED: "rateLimited",
    LOCATION_ERROR: "locationError"
});

const COOLDOWN_MS = 10_000;

function fetchLocation() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                resolve({ lat: latitude, lon: longitude });
            },
            (error) => {
                reject(error);
            }
        );
    });
}


function useGeoGate(token, setToken) {
    const [geoState, setGeoState] = useState(GEO_STATES.IDLE);

    const cooldownRef = useRef(null);
    
    async function verifyGeo() {
        if (geoState === GEO_STATES.VERIFYING || geoState === GEO_STATES.RATE_LIMITED) return;
        setGeoState(GEO_STATES.VERIFYING);

        let lat, lon;
        try {
            const location = await fetchLocation();
            lat = location.lat;
            lon = location.lon;
        } catch (locationError) {
            setGeoState(GEO_STATES.LOCATION_ERROR);
            console.error(locationError);
            return;
        }
        
        
        try {
            const response = await fetchToken(lat, lon);
            switch (response.status) {
                case 201: {
                    const data = await response.json();
                    const anon_token = data.anon_token;
                    setToken(anon_token);
                    setGeoState(GEO_STATES.CHOOSING_USERNAME);
                    break;
                }

                case 401: {
                    setToken(null);
                    setGeoState(GEO_STATES.IDLE)
                    break;
                }

                case 403: {
                    setGeoState(GEO_STATES.DENIED);
                    break;
                }

                case 429: {
                    setGeoState(GEO_STATES.RATE_LIMITED);
                    if (cooldownRef.current) {
                        clearTimeout(cooldownRef.current);
                    }

                    cooldownRef.current = setTimeout(() => {
                        cooldownRef.current = null;
                        setGeoState(GEO_STATES.IDLE);
                    }, COOLDOWN_MS);

                    break;
                }

                default:
                    setGeoState(GEO_STATES.IDLE);
            }
        } catch (error) {
            console.error("Error verifying geolocation:", error);
            setGeoState(GEO_STATES.IDLE);
        }
    }

    async function submitUsername(token, username) {
        try {
            const res = await claimUsername(token, username);
            const data = await res.json();

            if (res.status === 201) {
                setToken(data.token);
                setGeoState(GEO_STATES.VERIFIED);
                return { ok: true, username: data.username };
            }

            // 409 = taken, 400 = validation error
            return { ok: false, error: data.error || "something went wrong" };
        } catch {
            return { ok: false, error: "network error" };
        }
    }

    return { geoState, setGeoState, verifyGeo, submitUsername };
}

export default useGeoGate;
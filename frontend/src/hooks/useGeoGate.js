import { useState, useRef, useEffect } from "react";
import fetchToken from "../api/geo.js";
import { claimUsername } from "../api/username.js";
import { decodeTokenPayload, isTokenExpired } from "../utils/token.js";

export const GEO_STATES = Object.freeze({
    IDLE: "idle",
    VERIFYING: "verifying",
    REVALIDATING: "revalidating",      // auto-checking location for returning users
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

/**
 * Determine the correct initial geoState from a stored token.
 *
 * - No token / expired / un-decodable  →  IDLE  (first-time user, manual verify)
 * - Valid token WITH username           →  REVALIDATING  (returning user, auto-check location)
 * - Valid token WITHOUT username        →  CHOOSING_USERNAME  (geo-verified but needs username)
 */
function rehydrateState(token, setToken) {
    if (!token) return GEO_STATES.IDLE;

    if (isTokenExpired(token)) {
        setToken(null);
        return GEO_STATES.IDLE;
    }

    const payload = decodeTokenPayload(token);
    if (!payload || !payload.geo_verified) {
        setToken(null);
        return GEO_STATES.IDLE;
    }

    // Returning user with username → auto re-verify their location
    if (payload.username) return GEO_STATES.REVALIDATING;

    // Geo-verified but no username yet
    return GEO_STATES.CHOOSING_USERNAME;
}

function useGeoGate(token, setToken) {
    const [geoState, setGeoState] = useState(() => rehydrateState(token, setToken));

    const cooldownRef = useRef(null);

    useEffect(() => {
        if (geoState !== GEO_STATES.REVALIDATING) return;

        let cancelled = false;

        (async () => {
            try {
                const { lat, lon } = await fetchLocation();
                const response = await fetchToken(lat, lon);

                if (cancelled) return;

                if (response.status === 201) {
                    // On campus — discard the new token, keep the old one with username
                    setGeoState(GEO_STATES.VERIFIED);
                } else if (response.status === 403) {
                    // Left campus — keep token so they don't lose username
                    setGeoState(GEO_STATES.DENIED);
                } else if (response.status === 429) {
                    // Rate limited — let them in with existing token
                    setGeoState(GEO_STATES.VERIFIED);
                } else {
                    // Unknown error — let them in with existing token
                    setGeoState(GEO_STATES.VERIFIED);
                }
            } catch {
                if (cancelled) return;
                // Location permission denied or network error
                // Gracefully let them in with existing valid token
                setGeoState(GEO_STATES.VERIFIED);
            }
        })();

        return () => { cancelled = true; };
    }, [geoState, setToken]);

    // ── Manual verify ────────────────────────────────────────────
    async function verifyGeo() {
        if (geoState === GEO_STATES.VERIFYING || geoState === GEO_STATES.RATE_LIMITED) return;

        // Returning user clicking "try again" → re-validate silently
        // instead of creating a brand-new anon_id
        if (token) {
            setGeoState(GEO_STATES.REVALIDATING);
            return;
        }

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
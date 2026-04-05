import { useState, useRef, useEffect } from "react";
import fetchToken from "../api/geo.js";
import { claimUsername } from "../api/username.js";
import { decodeTokenPayload, isTokenExpired } from "../utils/token.js";

export const GEO_STATES = Object.freeze({
    IDLE: "idle",
    VERIFYING: "verifying",
    REVALIDATING: "revalidating",
    CHOOSING_USERNAME: "choosingUsername",
    VERIFIED: "verified",
    DENIED: "denied",
    RATE_LIMITED: "rateLimited",
    LOCATION_ERROR: "locationError",
});

const COOLDOWN_MS = 10_000;

// ── Helpers ──────────────────────────────────────────────

function getLocation() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
            reject,
        );
    });
}

function getBypassCodeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("bypass_code") || null;
}

/**
 * Figure out the right starting state from whatever's in localStorage.
 *
 *   no token / expired  →  IDLE           (fresh start)
 *   valid + username     →  REVALIDATING   (auto-check if still on campus)
 *   valid + no username  →  CHOOSING_USERNAME
 */
function rehydrate(token, setToken) {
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

    return payload.username
        ? GEO_STATES.REVALIDATING
        : GEO_STATES.CHOOSING_USERNAME;
}

// ── Hook ─────────────────────────────────────────────────

export default function useGeoGate(token, setToken) {
    const [geoState, setGeoState] = useState(() => rehydrate(token, setToken));
    const cooldownTimer = useRef(null);

    // — Auto re-validate returning users ——————————————————
    // Silently checks GPS + backend. Keeps the existing token
    // (with username) — the new geo token is discarded.
    useEffect(() => {
        if (geoState !== GEO_STATES.REVALIDATING) return;
        let cancelled = false;

        (async () => {
            try {
                const { lat, lon } = await getLocation();
                const bypass_code = getBypassCodeFromUrl();
                const res = await fetchToken(lat, lon, bypass_code);
                if (cancelled) return;

                if (res.status === 403) {
                    // Not on campus — keep token, just block access
                    setGeoState(GEO_STATES.DENIED);
                } else {
                    // 201 (on campus), 429 (rate-limited), or anything else
                    // → let them in with existing valid token
                    setGeoState(GEO_STATES.VERIFIED);
                }
            } catch {
                // GPS denied or network error → let them in
                if (!cancelled) setGeoState(GEO_STATES.VERIFIED);
            }
        })();

        return () => { cancelled = true; };
    }, [geoState]);

    // — Manual verify (first-time users) ———————————————————
    async function verifyGeo() {
        if (geoState === GEO_STATES.VERIFYING || geoState === GEO_STATES.RATE_LIMITED) return;

        // Returning user with a token → just re-validate, don't create new identity
        if (token) {
            setGeoState(GEO_STATES.REVALIDATING);
            return;
        }

        setGeoState(GEO_STATES.VERIFYING);

        const bypass_code = getBypassCodeFromUrl();

        let lat, lon;
        try {
            ({ lat, lon } = await getLocation());
        } catch {
            // If location is unavailable, still allow trusted testers via bypass code.
            if (bypass_code) {
                try {
                    const res = await fetchToken(null, null, bypass_code);
                    if (res.status === 201) {
                        const { anon_token } = await res.json();
                        setToken(anon_token);
                        setGeoState(GEO_STATES.CHOOSING_USERNAME);
                        return;
                    }
                } catch {
                    // Fall through to location error state.
                }
            }
            setGeoState(GEO_STATES.LOCATION_ERROR);
            return;
        }

        try {
            const res = await fetchToken(lat, lon, bypass_code);

            switch (res.status) {
                case 201: {
                    const { anon_token } = await res.json();
                    setToken(anon_token);
                    setGeoState(GEO_STATES.CHOOSING_USERNAME);
                    break;
                }
                case 403:
                    setGeoState(GEO_STATES.DENIED);
                    break;
                case 429:
                    setGeoState(GEO_STATES.RATE_LIMITED);
                    clearTimeout(cooldownTimer.current);
                    cooldownTimer.current = setTimeout(
                        () => setGeoState(GEO_STATES.IDLE),
                        COOLDOWN_MS,
                    );
                    break;
                default:
                    setGeoState(GEO_STATES.IDLE);
            }
        } catch {
            setGeoState(GEO_STATES.IDLE);
        }
    }

    // — Claim username ————————————————————————————————————
    async function submitUsername(currentToken, username) {
        try {
            const res = await claimUsername(currentToken, username);
            const data = await res.json();

            if (res.status === 201) {
                setToken(data.token);
                setGeoState(GEO_STATES.VERIFIED);
                return { ok: true, username: data.username };
            }

            return { ok: false, error: data.error || "something went wrong" };
        } catch {
            return { ok: false, error: "network error" };
        }
    }

    return { geoState, setGeoState, verifyGeo, submitUsername };
}
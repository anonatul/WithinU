/**
 * Decode a JWT payload without verifying the signature.
 * (Verification happens server-side — this is only for reading claims.)
 *
 * Returns the payload object, or null if the token is malformed.
 */
export function decodeTokenPayload(token) {
    try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

/**
 * Check whether a JWT is expired by reading its `exp` claim.
 * Returns true if expired or un-decodable.
 */
export function isTokenExpired(token) {
    const payload = decodeTokenPayload(token);
    if (!payload || !payload.exp) return true;
    return payload.exp < Date.now() / 1000;
}

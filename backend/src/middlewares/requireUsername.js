/**
 * Requires the JWT to contain a username claim.
 * Must be used AFTER authenticateToken middleware.
 *
 * Routes that need this: /rooms, /messages
 * Routes that don't:     /token/username (that's where they SET the username)
 */
export function requireUsername(req, res, next) {
    if (!req.username) {
        return res.status(403).json({ error: "username required" });
    }
    next();
}

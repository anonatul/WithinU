export function requireGeo(req, res, next) {
    const payload = req.tokenPayload;
    const nowSec = Date.now()/1000;
    const maxAgeSec = 43200;

    if (!payload) return res.status(401).json({ error: "unauthorized" });
    if(payload.geo_verified !== true) return res.status(401).json({ error: "unauthorized" });
    if((nowSec - payload.iat) > maxAgeSec) return res.status(401).json({ error: "unauthorized" });

    next();
}
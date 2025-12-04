import { verifyToken } from "../utils/jwt.js";

export async function authenticateToken(req, res, next) {
    const JWT_SECRET = process.env.JWT_SECRET;
    
    const authHeader = req.headers.authorization;
    if(!authHeader) return res.status(401).json({ error: "unauthorized" });
    
    const token = authHeader.split(' ')[1];
    if(!token) return res.status(401).json({ error: "unauthorized" });

    try {
        const decoded = verifyToken(token);
        const anon_id = decoded.anon_id;
        if(!anon_id) return res.status(401).json({ error: "unauthorized" });
        if(!decoded.geo_verified) return res.status(403).json({ error: "forbidden" });
        req.anon_id = anon_id;
        next();
    } catch (error) {
        res.status(401).json({ error: "unauthorized" });
    }

};

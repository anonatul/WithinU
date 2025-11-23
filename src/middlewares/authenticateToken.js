import jwt from "jsonwebtoken";

export async function authenticateToken(req, res, next) {
    const JWT_SECRET = process.env.JWT_SECRET;
    const authHeader = req.headers.authorization;
    if(!authHeader) res.status(401).json({ error: "unauthorized" })
    const token = authHeader.split(' ')[1];
    
    if(token === null) return res.status(401).json({ error: "unauthorized" });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const anon_id = decoded.anon_id;
        req.anon_id = anon_id;
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid or expired token" });
    }

};

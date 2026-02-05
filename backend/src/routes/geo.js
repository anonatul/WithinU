import express from "express";
import { query } from "../config/db.js";
import { signGeoToken } from "../utils/jwt.js";
import crypto from "crypto";
import { rateLimitGeo } from "../middlewares/rateLimitGeoRedis.js";

const router = express.Router();

router.post("/geo", rateLimitGeo, async (req, res) => {
    const { lat, lon } = req.body;
    if (typeof lat !== "number" || typeof lon !== "number") {
        return res.status(400).json({ error: "bad request", detail: "lat and lon required as numbers" });
    }

    try {
        const sql = `
        SELECT EXISTS (
        SELECT 1 FROM campus_boundary
        WHERE ST_Contains(boundary, ST_SetSRID(ST_Point($1, $2), 4326))
      ) as inside
        `;

        const { rows } = await query(sql, [lon, lat]);
        const inside = rows[0]?.inside;

        if (!inside) return res.status(403).json({ error: "forbidden" });

        const anon_id = crypto.randomUUID();
        const token = signGeoToken(anon_id);
        
        return res.status(201).json({ anon_token: token });
    } catch (error) {
        console.error("POST /v1/token/geo error:", error);
        return res.status(500).json({ error: "internal server error" });
    }
});

export default router;
import express from "express";
import { query } from "../config/db.js";
import { signGeoToken, signUsernameToken } from "../utils/jwt.js";
import crypto from "crypto";
import { rateLimitGeo } from "../middlewares/rateLimitGeo.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const router = express.Router();

router.post("/geo", rateLimitGeo, async (req, res) => {
    const { lat, lon, bypass_code } = req.body;
    const bypassCode = typeof bypass_code === "string" ? bypass_code.trim() : "";
    const bypassSecret = process.env.BYPASS_SECRET || "";

    try {
        // Trusted testers can bypass geo-fence with a secret code.
        if (bypassSecret && bypassCode && bypassCode === bypassSecret) {
            const anon_id = crypto.randomUUID();
            const token = signGeoToken(anon_id);

            return res.status(201).json({ anon_token: token });
        }

        if (typeof lat !== "number" || typeof lon !== "number") {
            return res.status(400).json({ error: "bad request", detail: "lat and lon required as numbers" });
        }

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

// ── Claim a unique username (requires geo-verified token) ──
router.post("/username", authenticateToken, async (req, res) => {
    const { username } = req.body;
    if (!username || typeof username !== "string")
        return res.status(400).json({ error: "username required" });

    const clean = username.trim().toLowerCase();

    if (clean.length < 3 || clean.length > 20)
        return res.status(400).json({ error: "must be 3-20 characters" });

    if (!/^[a-z0-9_]+$/.test(clean))
        return res.status(400).json({ error: "only letters, numbers, and underscores" });

    try {
        // Free up usernames from expired sessions (>12 h old)
        await query("DELETE FROM usernames WHERE created_at < NOW() - INTERVAL '12 hours'");

        // Try to insert — the UNIQUE constraint enforces uniqueness
        await query(
            "INSERT INTO usernames (anon_id, username) VALUES ($1, $2)",
            [req.anon_id, clean]
        );

        const token = signUsernameToken(req.anon_id, clean);
        return res.status(201).json({ token, username: clean });
    } catch (err) {
        // 23505 = unique_violation (username already taken)
        if (err.code === "23505")
            return res.status(409).json({ error: "username taken" });

        console.error("POST /v1/token/username error:", err);
        return res.status(500).json({ error: "internal server error" });
    }
});

export default router;
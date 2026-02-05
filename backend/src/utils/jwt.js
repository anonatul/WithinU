import jwt from "jsonwebtoken";

const secretKey = `${process.env.JWT_SECRET}`;
export function signGeoToken(anon_id) {
    const payload = { anon_id, geo_verified: true };
    return jwt.sign(payload, secretKey, { expiresIn: "12h" });
}

export function verifyToken(token) {
    return jwt.verify(token, secretKey);
}
import jwt from "jsonwebtoken";

// WHY: if you forget to set JWT_SECRET in .env, the server will start
//      but every token it signs will be insecure (signed with "undefined").
//      Crashing early forces you to fix the config before anything runs.
const secretKey = process.env.JWT_SECRET;
if (!secretKey) {
    throw new Error(
        '❌ JWT_SECRET is not set! Add it to your .env file.\n'
        + '   Generate one: node -e "console.log(require(\"crypto\").randomBytes(64).toString(\"hex\"))"'
    );
}
export function signGeoToken(anon_id) {
    const payload = { anon_id, geo_verified: true };
    return jwt.sign(payload, secretKey, { expiresIn: "12h" });
}

export function signUsernameToken(anon_id, username) {
    const payload = { anon_id, geo_verified: true, username };
    return jwt.sign(payload, secretKey, { expiresIn: "12h" });
}

export function verifyToken(token) {
    return jwt.verify(token, secretKey);
}
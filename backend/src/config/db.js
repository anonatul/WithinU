import { Pool } from "pg";

const pool = new Pool({
    host: process.env.PG_HOST,
    user: process.env.PG_USER,
    port: process.env.PG_PORT,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE
});

pool.on("error", (err) => {
    console.error("Unexpected Postgres client error", err);
});

export default pool;

export const query = (text, params) => pool.query(text, params);
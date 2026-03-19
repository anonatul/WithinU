import "dotenv/config";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { signGeoToken, signUsernameToken } from "../src/utils/jwt.js";
import { query } from "../src/config/db.js";
import crypto from "crypto";

// Each test group gets its own anon_id to avoid shared rate limits
function freshToken() {
  return signGeoToken(crypto.randomUUID());
}

function freshTokenWithUsername(username) {
  return signUsernameToken(crypto.randomUUID(), username || `test_${Date.now()}`);
}

// Clean up test-created rooms and usernames after all tests finish
afterAll(async () => {
  await query("DELETE FROM messages WHERE room_id IN (SELECT id FROM rooms WHERE name LIKE 'MsgTest-%')");
  await query("DELETE FROM rooms WHERE name LIKE 'MsgTest-%'");
  await query("DELETE FROM usernames WHERE username LIKE 'test_%'");
});

describe("Health check", () => {
  it("GET /health returns 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("ok", true);
  });
});

describe("GET /v1/rooms", () => {
  const token = freshToken();

  it("returns 401 without auth", async () => {
    const res = await request(app).get("/v1/rooms");
    expect(res.status).toBe(401);
  });

  it("returns 200 or 204 with valid token", async () => {
    const res = await request(app)
      .get("/v1/rooms")
      .set("Authorization", `Bearer ${token}`);
    expect([200, 204]).toContain(res.status);
  });
});

describe("POST /v1/token/geo", () => {
  it("returns 400 for missing coords", async () => {
    const res = await request(app)
      .post("/v1/token/geo")
      .send({});
    expect(res.status).toBe(400);
  });

  it("returns 400 for non-number coords", async () => {
    const res = await request(app)
      .post("/v1/token/geo")
      .send({ lat: "abc", lon: "xyz" });
    expect(res.status).toBe(400);
  });

  it("returns 403 for coords outside any campus", async () => {
    const res = await request(app)
      .post("/v1/token/geo")
      .send({ lat: 0, lon: 0 });
    expect(res.status).toBe(403);
  });
});

describe("GET /v1/messages", () => {
  const token = freshToken();

  it("returns 401 without auth", async () => {
    const res = await request(app).get("/v1/messages?room_id=fake");
    expect(res.status).toBe(401);
  });

  it("returns 400 without room_id", async () => {
    const res = await request(app)
      .get("/v1/messages")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it("returns 404 for nonexistent room", async () => {
    const res = await request(app)
      .get("/v1/messages?room_id=00000000-0000-0000-0000-000000000000")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});

describe("POST /v1/messages", () => {
  const token = freshTokenWithUsername();
  let roomId;

  beforeAll(async () => {
    const name = `MsgTest-${Date.now()}`;
    const { rows } = await query(
      "INSERT INTO rooms (name) VALUES ($1) RETURNING id",
      [name]
    );
    roomId = rows[0].id;
  });

  it("returns 401 without auth", async () => {
    const res = await request(app)
      .post("/v1/messages?room_id=" + roomId)
      .send({ room_id: roomId, text: "hello" });
    expect(res.status).toBe(401);
  });

  it("returns 403 without username in token", async () => {
    const geoOnly = freshToken();
    const res = await request(app)
      .post("/v1/messages?room_id=" + roomId)
      .set("Authorization", `Bearer ${geoOnly}`)
      .send({ room_id: roomId, text: "hello" });
    expect(res.status).toBe(403);
  });

  it("creates a message", async () => {
    const res = await request(app)
      .post("/v1/messages?room_id=" + roomId)
      .set("Authorization", `Bearer ${token}`)
      .send({ room_id: roomId, text: "integration test message" });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("username");
    expect(res.body).toHaveProperty("created_at");
  });

  it("returns the message via GET", async () => {
    const res = await request(app)
      .get(`/v1/messages?room_id=${roomId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty("text", "integration test message");
    expect(res.body[0]).toHaveProperty("username");
  });
});

import { describe, it, expect, vi, afterEach } from "vitest";
import { relativeTime, anonName, anonInitial, avatarGradient } from "./messageHelpers";

describe("relativeTime", () => {
  afterEach(() => vi.restoreAllMocks());

  it('returns "just now" for timestamps < 60s ago', () => {
    const now = new Date();
    expect(relativeTime(now.toISOString())).toBe("just now");
  });

  it('returns minutes for timestamps < 60 min ago', () => {
    vi.spyOn(Date, "now").mockReturnValue(new Date("2026-03-01T12:05:00Z").getTime());
    expect(relativeTime("2026-03-01T12:00:00Z")).toBe("5m ago");
  });

  it('returns hours for timestamps < 24h ago', () => {
    vi.spyOn(Date, "now").mockReturnValue(new Date("2026-03-01T15:00:00Z").getTime());
    expect(relativeTime("2026-03-01T12:00:00Z")).toBe("3h ago");
  });

  it("returns a date string for timestamps > 24h ago", () => {
    vi.spyOn(Date, "now").mockReturnValue(new Date("2026-03-05T12:00:00Z").getTime());
    const result = relativeTime("2026-03-01T12:00:00Z");
    // Should contain "Mar" and "1"
    expect(result).toMatch(/Mar/);
    expect(result).toMatch(/1/);
  });

  it('returns empty string for null/undefined input', () => {
    expect(relativeTime(null)).toBe("");
    expect(relativeTime(undefined)).toBe("");
  });

  it('returns empty string for invalid date', () => {
    expect(relativeTime("not-a-date")).toBe("");
  });

  it("treats future dates as just now (diff clamped to 0)", () => {
    vi.spyOn(Date, "now").mockReturnValue(new Date("2026-03-01T12:00:00Z").getTime());
    expect(relativeTime("2026-03-01T13:00:00Z")).toBe("just now");
  });
});

describe("anonName", () => {
  it("returns a string combining adjective and noun", () => {
    const name = anonName(0);
    expect(typeof name).toBe("string");
    expect(name.length).toBeGreaterThan(0);
  });

  it("is deterministic — same id always gives same name", () => {
    expect(anonName(42)).toBe(anonName(42));
    expect(anonName(100)).toBe(anonName(100));
  });

  it("works with UUID strings", () => {
    const uuid = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
    expect(anonName(uuid)).toBe(anonName(uuid));
    expect(typeof anonName(uuid)).toBe("string");
  });

  it("same anon_id always gets the same name", () => {
    const uuid = "fea2fc3b-5e06-4102-acb3-d54c3e3a0cca";
    expect(anonName(uuid)).toBe(anonName(uuid));
  });

  it("different UUIDs give different names (usually)", () => {
    const names = new Set([
      anonName("aaaa-1111"),
      anonName("bbbb-2222"),
      anonName("cccc-3333"),
      anonName("dddd-4444"),
    ]);
    expect(names.size).toBeGreaterThan(1);
  });
});

describe("anonInitial", () => {
  it("returns a single uppercase character", () => {
    const initial = anonInitial(5);
    expect(initial).toHaveLength(1);
    expect(initial).toMatch(/[A-Z]/);
  });

  it("is deterministic", () => {
    expect(anonInitial(10)).toBe(anonInitial(10));
  });

  it("works with UUID strings", () => {
    const uuid = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
    expect(anonInitial(uuid)).toHaveLength(1);
    expect(anonInitial(uuid)).toBe(anonInitial(uuid));
  });
});

describe("avatarGradient", () => {
  it("returns a Tailwind gradient class string", () => {
    const gradient = avatarGradient(0);
    expect(gradient).toMatch(/^from-.+ to-.+$/);
  });

  it("is deterministic", () => {
    expect(avatarGradient(3)).toBe(avatarGradient(3));
  });

  it("works with UUID strings", () => {
    const uuid = "fea2fc3b-5e06-4102-acb3-d54c3e3a0cca";
    expect(avatarGradient(uuid)).toBe(avatarGradient(uuid));
    expect(avatarGradient(uuid)).toMatch(/^from-.+ to-.+$/);
  });
});

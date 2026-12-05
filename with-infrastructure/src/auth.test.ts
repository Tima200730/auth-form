import { beforeEach, describe, expect, it } from "vitest";
import {
  validate,
  matchesCredentials,
  readSession,
  saveSession,
  clearSession,
  SESSION_KEY,
} from "./auth";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("validation", () => {
  it("rejects empty or malformed fields", () => {
    expect(validate("wrong", "123").email).not.toBe("");
    expect(validate("", "").password).not.toBe("");
  });
  it("accepts a valid email and an eight-character password", () => {
    expect(validate("demo@example.com", "Demo1234")).toEqual({ email: "", password: "" });
  });
  it("checks the demo credentials", () => {
    expect(matchesCredentials(" DEMO@example.com ", "Demo1234")).toBe(true);
    expect(matchesCredentials("demo@example.com", "Wrong123")).toBe(false);
    expect(matchesCredentials("other@example.com", "Demo1234")).toBe(false);
  });
});

describe("session", () => {
  it("remembers only email and mode in localStorage", () => {
    expect(saveSession("demo@example.com", true).stored).toBe(true);
    expect(readSession()).toEqual({ email: "demo@example.com", remember: true });
    expect(JSON.parse(localStorage.getItem(SESSION_KEY) ?? "{}")).toEqual({
      email: "demo@example.com",
      remember: true,
    });
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
  it("uses sessionStorage when the checkbox is off", () => {
    saveSession("demo@example.com", true);
    saveSession("demo@example.com", false);
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(readSession()?.remember).toBe(false);
    expect(sessionStorage.getItem(SESSION_KEY)).not.toBeNull();
  });
  it("clears the session and tolerates corrupted data", () => {
    localStorage.setItem(SESSION_KEY, "invalid JSON");
    expect(readSession()).toBeNull();
    saveSession("demo@example.com", false);
    clearSession();
    expect(readSession()).toBeNull();
  });
});

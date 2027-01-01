import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  DEFAULT_DAILY_REQUEST_CAP,
  DEFAULT_DAILY_TOKEN_CAP,
  DEFAULT_MAX_INPUT_LENGTH,
  canUseModel,
  clipInput,
  getDailyRequestCap,
  getDailyTokenCap,
  getDailyUsage,
  getMaxInputLength,
  isOverMaxInput,
  recordModelTokens,
  reserveModelRequest,
  resetDailyUsageForTests,
} from "../src/lib/agent-limits.ts";

const envKeys = ["AGENT_MAX_INPUT_LENGTH", "AGENT_DAILY_REQUEST_CAP", "AGENT_DAILY_TOKEN_CAP"] as const;
const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));

function restoreEnv() {
  for (const key of envKeys) {
    const value = originalEnv[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

describe("agent limits", () => {
  beforeEach(() => {
    restoreEnv();
    resetDailyUsageForTests();
  });

  afterEach(() => {
    restoreEnv();
    resetDailyUsageForTests();
  });

  it("uses conservative defaults", () => {
    assert.equal(getMaxInputLength(), DEFAULT_MAX_INPUT_LENGTH);
    assert.equal(getDailyRequestCap(), DEFAULT_DAILY_REQUEST_CAP);
    assert.equal(getDailyTokenCap(), DEFAULT_DAILY_TOKEN_CAP);
    assert.equal(DEFAULT_MAX_INPUT_LENGTH, 500);
    assert.ok(DEFAULT_DAILY_REQUEST_CAP <= 100);
    assert.ok(DEFAULT_DAILY_TOKEN_CAP <= 100_000);
  });

  it("reads positive integer overrides from the environment", () => {
    process.env.AGENT_MAX_INPUT_LENGTH = "120";
    process.env.AGENT_DAILY_REQUEST_CAP = "12";
    process.env.AGENT_DAILY_TOKEN_CAP = "9000";
    assert.equal(getMaxInputLength(), 120);
    assert.equal(getDailyRequestCap(), 12);
    assert.equal(getDailyTokenCap(), 9000);
  });

  it("falls back to defaults when env values are invalid", () => {
    process.env.AGENT_MAX_INPUT_LENGTH = "nope";
    process.env.AGENT_DAILY_REQUEST_CAP = "0";
    process.env.AGENT_DAILY_TOKEN_CAP = "-4";
    assert.equal(getMaxInputLength(), DEFAULT_MAX_INPUT_LENGTH);
    assert.equal(getDailyRequestCap(), DEFAULT_DAILY_REQUEST_CAP);
    assert.equal(getDailyTokenCap(), DEFAULT_DAILY_TOKEN_CAP);
  });

  it("enforces the max input length", () => {
    process.env.AGENT_MAX_INPUT_LENGTH = "8";
    assert.equal(isOverMaxInput("12345678"), false);
    assert.equal(isOverMaxInput("123456789"), true);
    assert.equal(clipInput("  123456789  "), "12345678");
  });

  it("stops model use when the daily request cap is reached", () => {
    process.env.AGENT_DAILY_REQUEST_CAP = "2";
    assert.equal(reserveModelRequest(), true);
    assert.equal(reserveModelRequest(), true);
    assert.equal(canUseModel(), false);
    assert.equal(reserveModelRequest(), false);
    assert.equal(getDailyUsage().requests, 2);
  });

  it("stops model use when the daily token cap is reached", () => {
    process.env.AGENT_DAILY_TOKEN_CAP = "1000";
    assert.equal(reserveModelRequest(), true);
    recordModelTokens(1000);
    assert.equal(canUseModel(), false);
    assert.equal(reserveModelRequest(), false);
  });

  it("resets the global counters on the next UTC day", () => {
    process.env.AGENT_DAILY_REQUEST_CAP = "1";
    const today = new Date("2027-01-01T23:00:00.000Z");
    const tomorrow = new Date("2027-01-02T00:00:00.000Z");
    resetDailyUsageForTests(today);
    assert.equal(reserveModelRequest(today), true);
    assert.equal(canUseModel(today), false);
    assert.equal(canUseModel(tomorrow), true);
    assert.equal(getDailyUsage(tomorrow).requests, 0);
  });
});

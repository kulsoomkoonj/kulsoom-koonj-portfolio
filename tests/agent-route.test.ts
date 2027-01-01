import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { POST } from "../src/app/api/agent/route.ts";
import { recordModelTokens, reserveModelRequest, resetDailyUsageForTests } from "../src/lib/agent-limits.ts";

const originalFetch = globalThis.fetch;
const originalKey = process.env.OPENAI_API_KEY;
const originalRequestCap = process.env.AGENT_DAILY_REQUEST_CAP;
const originalTokenCap = process.env.AGENT_DAILY_TOKEN_CAP;
const originalMax = process.env.AGENT_MAX_INPUT_LENGTH;

function restoreEnv() {
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
  if (originalRequestCap === undefined) delete process.env.AGENT_DAILY_REQUEST_CAP;
  else process.env.AGENT_DAILY_REQUEST_CAP = originalRequestCap;
  if (originalTokenCap === undefined) delete process.env.AGENT_DAILY_TOKEN_CAP;
  else process.env.AGENT_DAILY_TOKEN_CAP = originalTokenCap;
  if (originalMax === undefined) delete process.env.AGENT_MAX_INPUT_LENGTH;
  else process.env.AGENT_MAX_INPUT_LENGTH = originalMax;
}

async function post(body: unknown, ip = "203.0.113.10") {
  return POST(
    new Request("http://localhost/api/agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify(body),
    }),
  );
}

describe("agent route", () => {
  beforeEach(() => {
    restoreEnv();
    resetDailyUsageForTests();
    delete process.env.OPENAI_API_KEY;
    globalThis.fetch = originalFetch;
  });

  afterEach(() => {
    restoreEnv();
    resetDailyUsageForTests();
    globalThis.fetch = originalFetch;
  });

  it("rejects input longer than the configured max", async () => {
    process.env.AGENT_MAX_INPUT_LENGTH = "12";
    const response = await post({ message: "this question is too long" });
    assert.equal(response.status, 400);
    const payload = (await response.json()) as { error?: string };
    assert.equal(payload.error, "Please ask a shorter question.");
  });

  it("falls back to deterministic answers when the daily request cap is reached", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.AGENT_DAILY_REQUEST_CAP = "1";
    reserveModelRequest();

    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response("{}", { status: 500 });
    }) as typeof fetch;

    const response = await post({ message: "See projects" }, "203.0.113.11");
    assert.equal(response.status, 200);
    const payload = (await response.json()) as { text?: string; topic?: string };
    assert.equal(called, false);
    assert.match(payload.text ?? "", /projects/i);
    assert.equal(payload.topic, "projects");
  });

  it("falls back to deterministic answers when the daily token cap is reached", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    process.env.AGENT_DAILY_TOKEN_CAP = "100";
    recordModelTokens(100);

    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response("{}", { status: 500 });
    }) as typeof fetch;

    const response = await post({ message: "Her skills" }, "203.0.113.12");
    assert.equal(response.status, 200);
    const payload = (await response.json()) as { text?: string; topic?: string };
    assert.equal(called, false);
    assert.match(payload.text ?? "", /skill/i);
    assert.equal(payload.topic, "skills");
  });

  it("still answers from the deterministic helper when no model key is set", async () => {
    const response = await post({ message: "Contact her" }, "203.0.113.13");
    assert.equal(response.status, 200);
    const payload = (await response.json()) as { text?: string; topic?: string };
    assert.equal(payload.topic, "contact");
    assert.match(payload.text ?? "", /contact/i);
  });

  it("still calls the model when a key is set and the daily cap has room", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return Response.json({
        choices: [{ message: { content: '{"text":"Model reply about projects.","links":[],"suggestions":[],"topic":"projects"}' } }],
        usage: { total_tokens: 42 },
      });
    }) as typeof fetch;

    const response = await post({ message: "See projects" }, "203.0.113.14");
    assert.equal(response.status, 200);
    const payload = (await response.json()) as { text?: string };
    assert.equal(called, true);
    assert.equal(payload.text, "Model reply about projects.");
  });
});

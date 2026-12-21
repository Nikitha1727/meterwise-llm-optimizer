import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "../app/api/intake/route";
import { example } from "../lib/schema";
import { HttpError, rateLimit, reserveIntake } from "../lib/server";

// These tests use fake provider responses and never contact a paid API or database.
vi.mock("../lib/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/server")>()),
  rateLimit: vi.fn(),
  reserveIntake: vi.fn(),
}));

const providerFetch = vi.fn();
const extracted = { lines: [{ workload: example, inferred: ["inputTokens"] }] };
const request = () =>
  new Request("http://localhost/api/intake", {
    method: "POST",
    body: JSON.stringify({ description: "We run 40000 support chats monthly." }),
  });
function reply(content: string, finishReason = "stop") {
  return Response.json({
    choices: [{ finish_reason: finishReason, message: { content } }],
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("GROQ_API_KEY", "test-key-not-a-real-credential");
  vi.stubGlobal("fetch", providerFetch);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("returns validated extracted fields for review using the fixed free-plan model", async () => {
  providerFetch.mockResolvedValue(reply(JSON.stringify(extracted)));
  const response = await POST(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(extracted);
  expect(rateLimit).toHaveBeenCalled();
  expect(reserveIntake).toHaveBeenCalledOnce();
  const [url, options] = providerFetch.mock.calls[0];
  expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
  expect(JSON.parse(options.body)).toMatchObject({
    model: "openai/gpt-oss-20b",
    max_completion_tokens: 3000,
    response_format: { type: "json_object" },
  });
});
it("keeps the manual form available when the free key is missing", async () => {
  vi.stubEnv("GROQ_API_KEY", "");
  const response = await POST(request());
  expect(response.status).toBe(503);
  expect((await response.json()).error).toMatch(/manual form/);
  expect(providerFetch).not.toHaveBeenCalled();
});
it("explains exhausted free quota without retrying the provider", async () => {
  providerFetch.mockResolvedValue(new Response("", { status: 429 }));
  const response = await POST(request());
  expect(response.status).toBe(429);
  expect((await response.json()).error).toMatch(/free AI quota/);
  expect(providerFetch).toHaveBeenCalledOnce();
});
it("rejects malformed provider JSON and leaves manual intake available", async () => {
  providerFetch.mockResolvedValue(reply("{broken"));
  const response = await POST(request());
  expect(response.status).toBe(503);
  expect((await response.json()).error).toMatch(/manual form/);
});
it("rejects truncated JSON even if the returned portion looks valid", async () => {
  providerFetch.mockResolvedValue(reply(JSON.stringify(extracted), "length"));
  const response = await POST(request());
  expect(response.status).toBe(503);
  expect((await response.json()).error).toMatch(/incomplete/);
});
it("makes no provider call after the persistent daily cap rejects a request", async () => {
  vi.mocked(reserveIntake).mockRejectedValueOnce(new HttpError("Daily cap", 429));
  const response = await POST(request());
  expect(response.status).toBe(429);
  expect(providerFetch).not.toHaveBeenCalled();
});

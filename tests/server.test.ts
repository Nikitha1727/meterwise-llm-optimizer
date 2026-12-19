import { it, expect } from "vitest";
import { readBody } from "../lib/server";
it("rejects oversized request bodies before JSON parsing", async () => {
  await expect(
    readBody(
      new Request("http://localhost", {
        method: "POST",
        body: "x".repeat(100),
      }),
      50,
    ),
  ).rejects.toThrow("Input is too long.");
});
it("rejects malformed JSON", async () => {
  await expect(
    readBody(
      new Request("http://localhost", { method: "POST", body: "{broken" }),
    ),
  ).rejects.toThrow("Invalid JSON.");
});

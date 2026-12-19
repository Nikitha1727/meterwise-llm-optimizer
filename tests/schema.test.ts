import { it, expect } from "vitest";
import {
  example,
  intakeSchema,
  leadSchema,
  workloadsSchema,
} from "../lib/schema";
it("accepts valid LLM JSON and preserves inferred fields", () => {
  const result = intakeSchema.parse({
    lines: [{ workload: example, inferred: ["inputTokens", "quality"] }],
  });
  expect(result.lines[0].inferred).toEqual(["inputTokens", "quality"]);
});
it("rejects unknown models, extra fields and missing inferred annotations", () => {
  for (const value of [
    { lines: [{ workload: { ...example, modelId: "fake" }, inferred: [] }] },
    {
      lines: [
        {
          workload: { ...example, email: "private@example.com" },
          inferred: [],
        },
      ],
    },
    { lines: [{ workload: example }] },
  ]) {
    expect(intakeSchema.safeParse(value).success).toBe(false);
  }
});
it("rejects invalid percentages and over-limit LLM workloads", () => {
  expect(
    intakeSchema.safeParse({
      lines: [{ workload: { ...example, batchShare: 101 }, inferred: [] }],
    }).success,
  ).toBe(false);
  expect(workloadsSchema.safeParse(Array(11).fill(example)).success).toBe(
    false,
  );
});
it("rejects invalid email, missing consent and honeypot submissions", () => {
  const base = {
    reportId: "ccbf05b8-30ea-4efc-a3f2-b875cc27d530",
    email: "a@example.com",
    intent: "report",
    consent: true,
  };
  expect(leadSchema.safeParse(base).success).toBe(true);
  for (const extra of [
    { email: "bad" },
    { consent: false },
    { website: "spam" },
  ])
    expect(leadSchema.safeParse({ ...base, ...extra }).success).toBe(false);
});

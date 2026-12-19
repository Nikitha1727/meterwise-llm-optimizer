import { describe, it, expect } from "vitest";
import {
  calculate,
  calculateLine,
  listCost,
  adjustedCost,
} from "../lib/engine";
import { getModel, models } from "../lib/models";
import { example } from "../lib/schema";
describe("cost engine", () => {
  it("calculates published per-million input and output prices", () => {
    expect(
      listCost(
        { ...example, requests: 1000, inputTokens: 1000, outputTokens: 1000 },
        getModel("claude-opus-5-5"),
      ),
    ).toBe(24);
  });
  it("uses paid writes as well as 90% cache hits", () => {
    const m = getModel("claude-haiku-5-5");
    const w = {
      ...example,
      requests: 1000,
      inputTokens: 1000,
      outputTokens: 0,
      repeatedPrefix: 100,
      batchShare: 0,
    };
    expect(adjustedCost(w, m, true, false)).toBeCloseTo(0.0215);
  });
  it("does not cache prefixes below the provider minimum", () => {
    const w = { ...example, inputTokens: 100, repeatedPrefix: 100 };
    const m = getModel("claude-haiku-5-5");
    expect(adjustedCost(w, m, true, false)).toBe(listCost(w, m));
  });
  it("batches only eligible requests and discounts input and output", () => {
    const m = getModel("claude-opus-5-5");
    const w = { ...example, repeatedPrefix: 0, batchShare: 40 };
    expect(adjustedCost(w, m, false, true)).toBeCloseTo(listCost(w, m) * 0.8);
  });
  it("does not double-count savings from interacting levers", () => {
    for (const m of models) {
      const report = calculate([{ ...example, modelId: m.id }]);
      const l = report.lines[0];
      const savings = Object.values(l.levers).reduce((s, n) => s + n, 0);
      expect(savings).toBeCloseTo(report.current - report.optimized);
      expect(l.committedCost).toBeCloseTo(l.optimizedCost * 0.8);
      expect(Object.values(l.levers).every((n) => n >= -1e-10)).toBe(true);
    }
  });
  it("never routes frontier workloads to a small model", () => {
    const l = calculateLine({ ...example, quality: "must stay frontier" });
    expect(l.levers.routing).toBe(0);
    expect(l.options.every((m) => m.tier === 3)).toBe(true);
  });
  it("does not invent savings on an efficient tiny workload", () => {
    const r = calculate([
      {
        ...example,
        modelId: "ministral-3b",
        requests: 1,
        repeatedPrefix: 0,
        batchShare: 0,
        quality: "cheapest that works",
      },
    ]);
    expect(r.monthlySavings).toBe(0);
  });
  it("keeps cached synchronous requests when batch would be more expensive", () => {
    const w = {
      ...example,
      requests: 1000,
      inputTokens: 3000,
      outputTokens: 0,
      repeatedPrefix: 100,
      batchShare: 100,
    };
    const m = getModel("claude-haiku-5-5");
    expect(adjustedCost(w, m, true, true)).toBeCloseTo(
      adjustedCost(w, m, true, false),
    );
  });
  it("adds multiple workloads and annualizes monthly savings", () => {
    const one = calculate([example]);
    const two = calculate([example, example]);
    expect(two.current).toBeCloseTo(2 * one.current);
    expect(two.annualSavings).toBeCloseTo(two.monthlySavings * 12);
  });
  it("rejects unsupported models and non-finite or negative inputs", () => {
    expect(() => calculate([{ ...example, modelId: "made-up" }])).toThrow();
    expect(() => calculate([{ ...example, requests: -1 }])).toThrow();
    expect(() => calculate([{ ...example, inputTokens: Infinity }])).toThrow();
  });
  it("uses no batch discount when none is verified", () => {
    const m = getModel("deepseek-flash");
    expect(
      adjustedCost(
        { ...example, repeatedPrefix: 0, batchShare: 100 },
        m,
        false,
        true,
      ),
    ).toBe(listCost(example, m));
  });
});

it("charges a cold write for a single request instead of inventing cache hits", () => {
  const w = { ...example, requests: 1, repeatedPrefix: 100, batchShare: 0 };
  const m = getModel("claude-haiku-5-5");
  expect(adjustedCost(w, m, true, false)).toBe(listCost(w, m));
});

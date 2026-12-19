import { getModel, models, tasks, type Model } from "./models";
import { workloadsSchema, type Workload } from "./schema";
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
export function listCost(w: Workload, m: Model) {
  return (
    (w.requests * (w.inputTokens * m.input + w.outputTokens * m.output)) / 1e6
  );
}
export function adjustedCost(
  w: Workload,
  m: Model,
  caching: boolean,
  batching: boolean,
) {
  const base = listCost(w, m);
  const batch = batching ? w.batchShare / 100 : 0;
  const prefix = (w.inputTokens * w.repeatedPrefix) / 100;
  // At most 90% hits; always charge at least one cold write.
  const hitShare = Math.min(0.9, (w.requests - 1) / w.requests);
  const cachedInput =
    m.cache !== null && prefix >= m.minCache
      ? hitShare * m.cache + (1 - hitShare) * m.write
      : m.input;
  const reduction = caching
    ? (w.requests * prefix * Math.max(0, m.input - cachedInput)) / 1e6
    : 0;
  const synchronous = base - reduction;
  return (
    synchronous * (1 - batch) + batch * Math.min(synchronous, base * m.batch)
  );
}
export function calculateLine(w: Workload) {
  const current = getModel(w.modelId),
    taskIndex = tasks.indexOf(w.task);
  const required =
    w.quality === "must stay frontier"
      ? 3
      : w.quality === "good enough is fine"
        ? 2
        : 1;
  const floor =
    w.task === "code generation" || w.task === "agentic/multi-step"
      ? Math.max(2, required)
      : required;
  const eligible = models
    .filter((m) => m.tiers[taskIndex] >= floor)
    .sort((a, b) => listCost(w, a) - listCost(w, b));
  const best = eligible[0];
  // Keeping a user's current model is always an option, even below our quality floor.
  const target =
    best && listCost(w, best) < listCost(w, current) ? best : current;
  const start = listCost(w, current);
  const afterDowngrade = listCost(w, target);
  const afterCache = adjustedCost({ ...w, batchShare: 0 }, target, true, false);
  const afterBatch = adjustedCost(w, target, true, true);
  // Routing is an alternative to replacing every request, not another discount on it.
  const small = models
    .filter((m) => m.tiers[taskIndex] >= 1)
    .sort((a, b) => listCost(w, a) - listCost(w, b))[0];
  const routed =
    w.quality !== "must stay frontier" &&
    w.task !== "agentic/multi-step" &&
    w.task !== "code generation";
  const routeCost =
    0.7 * adjustedCost(w, current, true, true) +
    0.3 * adjustedCost(w, small, true, true);
  const useRoute = routed && routeCost < afterBatch;
  const preCommit = useRoute ? routeCost : afterBatch;
  const levers = useRoute
    ? {
        downgrade: 0,
        caching:
          start - adjustedCost({ ...w, batchShare: 0 }, current, true, false),
        batch:
          adjustedCost({ ...w, batchShare: 0 }, current, true, false) -
          adjustedCost(w, current, true, true),
        routing: adjustedCost(w, current, true, true) - routeCost,
      }
    : {
        downgrade: start - afterDowngrade,
        caching: afterDowngrade - afterCache,
        batch: afterCache - afterBatch,
        routing: 0,
      };
  return {
    workload: w,
    current: current.name,
    recommended: useRoute
      ? `70% ${current.name} / 30% ${small.name}`
      : target.name,
    currentCost: start,
    optimizedCost: preCommit,
    committedCost: preCommit * 0.8,
    levers,
    reason: useRoute
      ? "A 30% easy-request split may save more than a full switch; validate that split on real examples."
      : target.id === current.id
        ? "Keep your current model; no eligible replacement has a lower token bill."
        : `The lowest list-cost option meeting tier ${floor} for ${w.task}; validate quality before switching.`,
    options: eligible.slice(0, 3).map((m) => ({
      name: m.name,
      cost: listCost(w, m),
      tier: m.tiers[taskIndex],
      source: m.source,
      tradeoff:
        m.tiers[taskIndex] === 3
          ? "Strongest quality tier; higher token price."
          : m.tiers[taskIndex] === 2
            ? "Balanced tier; test difficult edge cases."
            : "Basic tasks; limited reasoning headroom.",
    })),
  };
}
export function calculate(input: unknown) {
  const workloads = workloadsSchema.parse(input);
  const lines = workloads.map(calculateLine);
  const current = lines.reduce((s, l) => s + l.currentCost, 0);
  const optimized = lines.reduce((s, l) => s + l.optimizedCost, 0);
  return {
    version: 1,
    lines,
    current,
    optimized,
    monthlySavings: current - optimized,
    annualSavings: (current - optimized) * 12,
    committed: optimized * 0.8,
    commitSavings: optimized * 0.2,
  };
}
export type Report = ReturnType<typeof calculate>;

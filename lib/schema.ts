import { z } from "zod";
import { models, tasks, qualities } from "./models";
export const workloadSchema = z
  .object({
    modelId: z.enum(models.map((m) => m.id) as [string, ...string[]]),
    requests: z.number().int().min(1).max(100_000_000),
    inputTokens: z.number().int().min(1).max(32_000),
    outputTokens: z.number().int().min(0).max(16_000),
    task: z.enum(tasks),
    quality: z.enum(qualities),
    repeatedPrefix: z.number().min(0).max(100),
    batchShare: z.number().min(0).max(100),
  })
  .strict();
export type Workload = z.infer<typeof workloadSchema>;
export const workloadsSchema = z.array(workloadSchema).min(1).max(10);
export const fieldNames = Object.keys(
  workloadSchema.shape,
) as (keyof Workload)[];
export const intakeSchema = z
  .object({
    lines: z
      .array(
        z
          .object({
            workload: workloadSchema,
            inferred: z
              .array(
                z.enum(fieldNames as [keyof Workload, ...(keyof Workload)[]]),
              )
              .max(9),
          })
          .strict(),
      )
      .min(1)
      .max(10),
  })
  .strict();
export const leadSchema = z
  .object({
    reportId: z.uuid(),
    email: z.email().max(254),
    company: z.string().max(120).default(""),
    role: z.string().max(100).default(""),
    spendBand: z
      .enum(["", "under-1000", "1000-10000", "over-10000"])
      .default(""),
    intent: z.enum(["report", "call", "price-drop"]),
    consent: z.literal(true),
    website: z.string().max(0).default(""),
  })
  .strict();
export const example: Workload = {
  modelId: "claude-opus-5-5",
  requests: 40000,
  inputTokens: 3000,
  outputTokens: 500,
  task: "chat",
  quality: "good enough is fine",
  repeatedPrefix: 60,
  batchShare: 20,
};

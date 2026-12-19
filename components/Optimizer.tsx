"use client";
import { useEffect, useState } from "react";
import { models, providers, tasks, qualities } from "@/lib/models";
import {
  example,
  workloadsSchema,
  intakeSchema,
  type Workload,
} from "@/lib/schema";
import { calculate, type Report } from "@/lib/engine";
import Results from "./Results";
export default function Optimizer() {
  const [lines, setLines] = useState<Workload[]>([example]);
  const [inferred, setInferred] = useState<string[][]>([]);
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  // Read browser storage after hydration; the server cannot access localStorage.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = localStorage.getItem("meterwise-workloads");
      if (saved) {
        const parsed = workloadsSchema.safeParse(JSON.parse(saved));
        if (parsed.success) setLines(parsed.data);
      }
    } catch {
      setMessage("Browser storage is unavailable. Your form still works.");
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem("meterwise-workloads", JSON.stringify(lines));
      } catch {
        /* Form remains usable with storage disabled. */
      }
    }
  }, [lines, ready]);
  function change(index: number, key: keyof Workload, value: string | number) {
    setLines(
      lines.map((line, i) => (i === index ? { ...line, [key]: value } : line)),
    );
    setReport(null);
    setInferred(
      inferred.map((fields, i) =>
        i === index ? fields.filter((f) => f !== key) : fields,
      ),
    );
  }
  async function intake() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const parsed = intakeSchema.parse(data);
      setLines(parsed.lines.map((l) => l.workload));
      setInferred(parsed.lines.map((l) => l.inferred));
      setReport(null);
      setMessage(
        "Extracted. Review every field below, especially the inferred values, then calculate.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "AI intake failed. Please use the manual form.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="workspace" aria-label="Cost optimizer">
      <div className="stepbar">
        <span className="step active">
          <b>1</b> Describe your workload
        </span>
        <span className={`step ${report ? "active" : ""}`}>
          <b>2</b> Find your savings
        </span>
        <span className="step">
          <b>3</b> Save & share
        </span>
      </div>
      <div className="intake">
        <div className="section-heading">
          <div>
            <span className="eyebrow">START HERE</span>
            <h2>What are you building?</h2>
          </div>
          <span className="tag">AI-assisted intake</span>
        </div>
        <label htmlFor="description">
          Describe your workload, or skip to the manual form below.
        </label>
        <textarea
          id="description"
          maxLength={3000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="We run a support bot on Claude Opus, about 40k chats a month, a long system prompt, and a nightly job that tags 200k tickets…"
        />
        <div className="intake-bottom">
          <span>
            Estimates are marked for your review. Don’t include sensitive data.
          </span>
          <button
            type="button"
            className="secondary"
            disabled={busy || description.trim().length < 10}
            onClick={intake}
          >
            {busy ? "Reading workload…" : "Fill form with AI ↗"}
          </button>
        </div>
      </div>
      <div className="manual">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR WORKLOADS</span>
            <h2>A few numbers. A clearer picture.</h2>
          </div>
          <span className="muted">{lines.length} / 10 workloads</span>
        </div>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              setReport(calculate(lines));
              setMessage("");
              setTimeout(
                () =>
                  document
                    .getElementById("results")
                    ?.scrollIntoView({ behavior: "smooth" }),
                50,
              );
            } catch {
              setMessage(
                "Check every field. Input tokens: 1–32,000; output tokens: 0–16,000.",
              );
            }
          }}
        >
          {lines.map((line, index) => {
            const provider = models.find(
              (m) => m.id === line.modelId,
            )!.provider;
            const mark = (key: string) =>
              inferred[index]?.includes(key) ? (
                <small className="inferred">inferred</small>
              ) : null;
            return (
              <fieldset className="workload" key={index}>
                <legend>
                  <span className="line-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>{" "}
                  Workload {index + 1}
                </legend>
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="remove"
                    aria-label={`Remove workload ${index + 1}`}
                    onClick={() => {
                      setLines(lines.filter((_, i) => i !== index));
                      setInferred(inferred.filter((_, i) => i !== index));
                      setReport(null);
                    }}
                  >
                    Remove
                  </button>
                )}
                <div className="form-grid">
                  <label>
                    Provider
                    <select
                      value={provider}
                      onChange={(e) =>
                        change(
                          index,
                          "modelId",
                          models.find((m) => m.provider === e.target.value)!.id,
                        )
                      }
                    >
                      {providers.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Current model {mark("modelId")}
                    <select
                      value={line.modelId}
                      onChange={(e) => change(index, "modelId", e.target.value)}
                    >
                      {models
                        .filter((m) => m.provider === provider)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Requests / month {mark("requests")}
                    <input
                      type="number"
                      min={1}
                      max={100000000}
                      required
                      value={
                        Number.isFinite(line.requests) ? line.requests : ""
                      }
                      onChange={(e) =>
                        change(index, "requests", e.target.valueAsNumber)
                      }
                    />
                  </label>
                  <label>
                    Input tokens / request {mark("inputTokens")}
                    <input
                      type="number"
                      min={1}
                      max={32000}
                      required
                      value={
                        Number.isFinite(line.inputTokens)
                          ? line.inputTokens
                          : ""
                      }
                      onChange={(e) =>
                        change(index, "inputTokens", e.target.valueAsNumber)
                      }
                    />
                    <small>Includes the system prompt and shared context</small>
                  </label>
                  <label>
                    Output tokens / request {mark("outputTokens")}
                    <input
                      type="number"
                      min={0}
                      max={16000}
                      required
                      value={
                        Number.isFinite(line.outputTokens)
                          ? line.outputTokens
                          : ""
                      }
                      onChange={(e) =>
                        change(index, "outputTokens", e.target.valueAsNumber)
                      }
                    />
                    <small>Use billed output, including thinking tokens</small>
                  </label>
                  <label>
                    Task type {mark("task")}
                    <select
                      value={line.task}
                      onChange={(e) => change(index, "task", e.target.value)}
                    >
                      {tasks.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="wide">
                    Quality requirement {mark("quality")}
                    <select
                      value={line.quality}
                      onChange={(e) => change(index, "quality", e.target.value)}
                    >
                      {qualities.map((q) => (
                        <option key={q}>{q}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Repeated input prefix (%) {mark("repeatedPrefix")}
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={
                        Number.isFinite(line.repeatedPrefix)
                          ? line.repeatedPrefix
                          : ""
                      }
                      onChange={(e) =>
                        change(index, "repeatedPrefix", e.target.valueAsNumber)
                      }
                    />
                    <small>Identical input reused across requests</small>
                  </label>
                  <label>
                    Can wait up to 24 hours (%) {mark("batchShare")}
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={
                        Number.isFinite(line.batchShare) ? line.batchShare : ""
                      }
                      onChange={(e) =>
                        change(index, "batchShare", e.target.valueAsNumber)
                      }
                    />
                    <small>Traffic eligible for batch processing</small>
                  </label>
                </div>
              </fieldset>
            );
          })}
          <button
            className="add"
            type="button"
            disabled={lines.length >= 10}
            onClick={() => {
              setLines([...lines, { ...example }]);
              setReport(null);
            }}
          >
            + Add another workload
          </button>
          <div className="calculate-row">
            <div>
              <strong>Your results are free.</strong>
              <span>No email required. No API calls for the math.</span>
            </div>
            <button className="primary" type="submit">
              Calculate my savings <span aria-hidden="true">→</span>
            </button>
          </div>
          <button
            className="text-button"
            type="button"
            onClick={() => {
              setLines([{ ...example }]);
              setInferred([]);
              setReport(null);
              setDescription("");
              try {
                localStorage.removeItem("meterwise-workloads");
              } catch {}
              setMessage("Saved form cleared and example restored.");
            }}
          >
            Clear saved form
          </button>
        </form>
      </div>
      {report && (
        <Results
          key={JSON.stringify(report.lines.map((l) => l.workload))}
          report={report}
        />
      )}
    </section>
  );
}

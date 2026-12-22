"use client";
import { useState } from "react";
import { money, type Report } from "@/lib/engine";
export default function Results({
  report,
  reportId,
}: {
  report: Report;
  reportId?: string;
}) {
  const [id, setId] = useState(reportId || "");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const low = report.monthlySavings < 50,
    high = report.monthlySavings > 1000;
  const totals = report.lines.reduce(
    (sum, line) => ({
      downgrade: sum.downgrade + line.levers.downgrade,
      caching: sum.caching + line.levers.caching,
      batch: sum.batch + line.levers.batch,
      routing: sum.routing + line.levers.routing,
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0 },
  );
  async function save() {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(report.lines.map((l) => l.workload)),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setId(data.id);
    return data.id as string;
  }
  return (
    <section className="results" id="results" aria-label="Your cost report">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR COST CHECKUP</span>
          <h2>
            {low
              ? "Your stack is already looking lean."
              : "Less spend. Same ambition."}
          </h2>
        </div>
        <span className="tag">Deterministic estimates</span>
      </div>
      <div className="stats">
        <div>
          <span>Current monthly spend</span>
          <strong>{money(report.current)}</strong>
          <small>At standard list prices</small>
        </div>
        <div>
          <span>Optimized monthly spend</span>
          <strong>{money(report.optimized)}</strong>
          <small>Before committed capacity</small>
        </div>
        <div className="saving-stat">
          <span>Potential annual savings</span>
          <strong>{money(report.annualSavings)}</strong>
          <small>{money(report.monthlySavings)} back each month</small>
        </div>
      </div>
      <p className="estimate-note">
        A shortlist to validate, not a quality guarantee. Token counts stay
        constant across models. Caching assumes 90% hits, paid writes, and an
        eligible prefix. Batch uses the cheaper of cached synchronous or
        uncached batch traffic.
      </p>
      <div className="lever-card">
        <h3>Where the savings come from</h3>
        <p>
          Applied in order: model change → caching → eligible batch → routing,
          only if a routing plan wins.
        </p>
        {Object.entries(totals).map(([key, value]) => (
          <div className="bar-row" key={key}>
            <span>
              {key === "downgrade"
                ? "Model change"
                : key[0].toUpperCase() + key.slice(1)}
            </span>
            <div className="bar-track">
              <div
                style={{
                  width: `${report.monthlySavings ? (Math.max(0, value) / report.monthlySavings) * 100 : 0}%`,
                }}
              />
            </div>
            <strong>{money(value)}</strong>
          </div>
        ))}
      </div>
      <h3 className="breakdown-title">A closer look at each workload</h3>
      {report.lines.map((line, i) => (
        <article className="line-result" key={i}>
          <div className="result-top">
            <span className="eyebrow">
              WORKLOAD {i + 1} · {line.workload.task}
            </span>
            <strong className="green">
              Save {money(line.currentCost - line.optimizedCost)} / month
            </strong>
          </div>
          <h3>
            {line.current} <span aria-hidden="true">→</span> {line.recommended}
          </h3>
          <p>{line.reason}</p>
          <p className="muted">
            {line.workload.requests.toLocaleString()} requests/month ·{" "}
            {line.workload.inputTokens.toLocaleString()} input /{" "}
            {line.workload.outputTokens.toLocaleString()} output tokens ·{" "}
            {money(line.currentCost)} → {money(line.optimizedCost)}
          </p>
          <div className="table-scroll">
            <table>
              <caption>
                Top three eligible options · list cost before caching and batch
              </caption>
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Monthly cost</th>
                  <th scope="col">Task tier</th>
                  <th scope="col">Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {line.options.map((o) => (
                  <tr key={o.name}>
                    <td>
                      <a href={o.source} target="_blank" rel="noreferrer">
                        {o.name} ↗
                      </a>
                    </td>
                    <td>{money(o.cost)}</td>
                    <td>
                      {o.tier === 3
                        ? "Frontier"
                        : o.tier === 2
                          ? "Balanced"
                          : "Basic"}
                    </td>
                    <td>{o.tradeoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      ))}
      <aside className={`meterline ${high ? "prominent" : ""}`}>
        <div>
          <span className="eyebrow">THE METERLINE SCENARIO</span>
          <h3>
            {high
              ? "There’s a bigger conversation worth having."
              : low
                ? "Small savings are still an honest answer."
                : "One more lever: committed capacity."}
          </h3>
          <p>
            {low
              ? "Your estimated savings are under $50/month. A migration may not repay your engineering time. Register interest in price-drop notifications below."
              : `An assumed flat 20% commitment discount adds ${money(report.commitSavings)}/month in savings, bringing the remaining bill to ${money(report.committed)}. Shown separately to avoid double-counting.`}
          </p>
          {high && process.env.NEXT_PUBLIC_BOOKING_URL && (
            <a
              className="primary"
              href={process.env.NEXT_PUBLIC_BOOKING_URL}
              target="_blank"
              rel="noreferrer"
            >
              Book a Meterline call ↗
            </a>
          )}
        </div>
      </aside>
      <div className="save-area">
        <div>
          <span className="eyebrow">KEEP THE CHECKUP</span>
          <h2>
            {low
              ? "Hear when your stack gets cheaper."
              : "Good numbers deserve to be shared."}
          </h2>
          <p>
            Public reports show models, volumes, and savings. Your email and
            company stay private.
          </p>
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setStatus("");
              try {
                const reportKey = id || (await save());
                setStatus(`Public report ready: /report/${reportKey}`);
              } catch (e) {
                setStatus(
                  e instanceof Error ? e.message : "Could not save report.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Create public report link ↗
          </button>
          {id && (
            <p>
              <a href={`/report/${id}`}>Open public report ↗</a>
            </p>
          )}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            setBusy(true);
            setStatus("");
            try {
              const reportKey = id || (await save());
              const response = await fetch("/api/leads", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  reportId: reportKey,
                  email: form.get("email"),
                  company: form.get("company"),
                  role: form.get("role"),
                  spendBand: form.get("spendBand"),
                  intent: form.get("intent"),
                  website: form.get("website"),
                  consent: form.get("consent") === "on",
                }),
              });
              const data = await response.json();
              if (!response.ok) throw new Error(data.error);
              setStatus(data.message);
            } catch (e) {
              setStatus(
                e instanceof Error ? e.message : "Could not email report.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <small>
            Free demo: email delivery is limited to the project owner. Everyone
            can create a public report link.
          </small>
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              placeholder="you@company.com"
            />
          </label>
          <div className="two-col">
            <label>
              Company (optional)
              <input name="company" maxLength={120} />
            </label>
            <label>
              Role (optional)
              <input name="role" maxLength={100} />
            </label>
          </div>
          <label>
            Monthly LLM spend (optional)
            <select name="spendBand">
              <option value="">Prefer not to say</option>
              <option value="under-1000">Under $1,000</option>
              <option value="1000-10000">$1,000–$10,000</option>
              <option value="over-10000">Over $10,000</option>
            </select>
          </label>
          <label>
            I’d like to
            <select
              name="intent"
              defaultValue={low ? "price-drop" : high ? "call" : "report"}
            >
              <option value="report">Save my report by email</option>
              <option value="call">Discuss savings with Meterline</option>
              <option value="price-drop">
                Register interest in price-drop notifications
              </option>
            </select>
          </label>
          <label className="honeypot" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="checkbox">
            <input name="consent" type="checkbox" required />I agree to store
            these details and receive my report and the follow-up I selected.
          </label>
          <button className="primary" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Email my report →"}
          </button>
          <small>
            Price alerts are interest registration only; automated alerts are
            not enabled.
          </small>
        </form>
      </div>
      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
    </section>
  );
}

import Optimizer from "@/components/Optimizer";
export default function Home() {
  return (
    <main id="main">
      <section className="hero">
        <div className="eyebrow">
          <span /> THE LLM COST CHECKUP
        </div>
        <h1>
          Your LLM bill could
          <br />
          use a <em>second opinion.</em>
        </h1>
        <p>
          See where your API budget goes, which models fit your work,
          <br className="desktop" /> and what a smarter setup could save. In
          minutes, for free.
        </p>
        <div className="hero-trust">
          <span>✓ Six providers</span>
          <span>✓ Published prices</span>
          <span>✓ No email to see results</span>
        </div>
      </section>
      <Optimizer />
      <section className="faq">
        <div>
          <p className="eyebrow">A LITTLE MORE CONTEXT</p>
          <h2>
            Know what’s behind
            <br />
            the numbers.
          </h2>
        </div>
        <div>
          {[
            [
              "How accurate is this?",
              "Token costs use published prices. Quality tiers and a 90% cache-hit assumption are estimates. Test recommendations against real examples before switching. Taxes, tools, storage and reasoning-token changes are excluded.",
            ],
            [
              "Is my data stored?",
              "Form inputs stay in this browser until you clear them. Only when you create a public link do we store models, volumes and savings. Email details are stored separately after consent. Do not paste customer data or secrets into AI intake.",
            ],
            [
              "Will a cheaper model do the same job?",
              "Not always. Quality tiers narrow the shortlist; they are not a guarantee. Compare outputs and measure your own acceptance rate first.",
            ],
            [
              "Do I need API keys?",
              "No keys are needed to use the calculator. The app owner configures the optional AI intake, report storage and email services on the server.",
            ],
            [
              "What is Meterline’s discount?",
              "The brief assumes 20% off the remaining optimized bill through committed capacity. We show this separately; it is an illustrative scenario, not a real offer.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

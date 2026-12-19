import Link from "next/link";
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Meterwise — Find the waste in your LLM bill",
  description:
    "A free LLM cost optimizer by Meterline. Compare models, caching, batch pricing and routing without a login.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="nav">
          <Link href="/" className="brand">
            <span className="brand-icon" aria-hidden="true">
              ↘
            </span>
            meterwise<span className="by">by Meterline</span>
          </Link>
          <span className="nav-note">
            <i /> Free tool · No login needed
          </span>
        </header>
        {children}
        <footer>
          <Link className="brand" href="/">
            meterwise<span className="by">by Meterline</span>
          </Link>
          <span>Clearer costs. Smarter choices.</span>
          <span>USD estimates · Prices checked 19 Dec 2026</span>
        </footer>
      </body>
    </html>
  );
}

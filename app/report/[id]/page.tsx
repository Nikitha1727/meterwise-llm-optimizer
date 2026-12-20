import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadReport } from "@/lib/db";
import { money, type Report } from "@/lib/engine";
import Results from "@/components/Results";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = (await loadReport(id)) as Report | null;
  if (!report) return { title: "Report not found" };
  const title = `Save ${money(report.annualSavings)} a year on LLMs | Meterwise`;
  const origin = process.env.APP_URL || "http://localhost:3000";
  const image = `${origin}/report/${id}/opengraph-image`;
  return {
    metadataBase: new URL(origin),
    title,
    description:
      "Explore this public LLM cost checkup. Compare models, caching, batch pricing and routing.",
    openGraph: {
      title,
      url: `${origin}/report/${id}`,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}
export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = (await loadReport(id)) as Report | null;
  if (!report) notFound();
  return (
    <main id="main" className="report-page">
      <p className="eyebrow">A PUBLIC METERWISE REPORT</p>
      <Results report={report} reportId={id} />
      <Link className="primary" href="/">
        Check your own workload →
      </Link>
    </main>
  );
}

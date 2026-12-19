import { ImageResponse } from "next/og";
import { loadReport } from "@/lib/db";
import { money, type Report } from "@/lib/engine";
export const runtime = "nodejs";
export const alt = "Potential annual LLM savings calculated by Meterwise";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = (await loadReport(id)) as Report | null;
  return new ImageResponse(
    <div
      style={{
        background: "#f7f7ef",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 80,
        color: "#193c30",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 34 }}>
        ↘ meterwise · by Meterline
      </div>
      <div style={{ display: "flex", fontSize: 34, marginTop: 80 }}>
        Potential annual LLM savings
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 112,
          fontWeight: 700,
          marginTop: 16,
        }}
      >
        {report ? money(report.annualSavings) : "Report unavailable"}
      </div>
      <div style={{ display: "flex", fontSize: 26, marginTop: 30 }}>
        Published prices. Clear assumptions. Your next cost checkup.
      </div>
    </div>,
    size,
  );
}

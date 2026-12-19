import { randomUUID } from "node:crypto";
import { db, loadReport } from "@/lib/db";
import { leadSchema } from "@/lib/schema";
import { appUrl, failure, HttpError, rateLimit, readBody } from "@/lib/server";
export async function POST(request: Request) {
  try {
    const lead = leadSchema.parse(await readBody(request));
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
      throw new HttpError(
        "Email delivery is not configured yet. Keep the public report link instead.",
        503,
      );
    const url = appUrl();
    await rateLimit(request, "lead", 5);
    if (!(await loadReport(lead.reportId)))
      throw new HttpError("Report not found.", 404);
    const rows =
      await db()`insert into leads (id,report_id,email,company,role,spend_band,intent) values (${randomUUID()},${lead.reportId},${lead.email},${lead.company},${lead.role},${lead.spendBand},${lead.intent}) on conflict (report_id,email) do update set intent=excluded.intent returning id,email_status`;
    const row = rows[0];
    if (row.email_status === "sent")
      return Response.json({
        message: "Your report has already been emailed. Check your inbox.",
      });
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `report-${row.id}`,
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: lead.email,
        subject: "Your Meterwise cost report",
        text: `Your report is ready: ${url}/report/${lead.reportId}\n\nThis public link shows workload volumes, models and savings. Your email and company name are private. Estimates require quality testing before migration.\n\n${lead.intent === "price-drop" ? "Your interest in price-drop notifications is recorded; automated alerts are not active." : ""}${lead.intent === "call" ? "Your interest in a Meterline call is recorded." : ""}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      await db()`update leads set email_status='failed' where id=${row.id}`;
      throw new HttpError(
        "Your details were saved, but email delivery failed. Please retry.",
        502,
      );
    }
    await db()`update leads set email_status='sent' where id=${row.id}`;
    return Response.json({
      message: "Saved. Your report link is on its way to your inbox.",
    });
  } catch (error) {
    return failure(error);
  }
}

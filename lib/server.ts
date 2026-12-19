import { createHmac } from "node:crypto";
import { db } from "./db";
export class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export async function readBody(request: Request, max = 20_000) {
  if (!request.body) throw new HttpError("Missing request body.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new HttpError("Input is too long.", 413);
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    throw new HttpError("Invalid JSON.");
  }
}
export async function rateLimit(
  request: Request,
  scope: string,
  limit: number,
) {
  // Only trust Vercel's overwritten header in production. Unknown hosts share one bucket.
  const ip =
    process.env.VERCEL === "1"
      ? (request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
        "unknown")
      : "local";
  const secret = process.env.RATE_LIMIT_SECRET;
  if (process.env.NODE_ENV === "production" && !secret)
    throw new HttpError("Server protection is not configured.", 503);
  const key = createHmac("sha256", secret || "local-development-only")
    .update(`${scope}:${ip}`)
    .digest("hex");
  const rows =
    await db()`insert into rate_limits (key,count,expires_at) values (${key},1,now()+interval '1 hour') on conflict (key) do update set count=case when rate_limits.expires_at<now() then 1 else rate_limits.count+1 end, expires_at=case when rate_limits.expires_at<now() then now()+interval '1 hour' else rate_limits.expires_at end returning count`;
  if (rows[0].count > limit)
    throw new HttpError("Too many requests. Please try again in an hour.", 429);
}
export async function reserveIntake() {
  // A rolling 24-hour cap survives restarts and concurrent serverless instances.
  await db().begin(async (sql) => {
    await sql.unsafe("select pg_advisory_xact_lock(731902)");
    const [row] = await sql.unsafe(
      "select count(*)::int as count from llm_reservations where created_at>now()-interval '24 hours'",
    );
    if (row.count >= 200)
      throw new HttpError(
        "The daily AI budget is used up. Please use the manual form.",
        429,
      );
    await sql.unsafe("insert into llm_reservations default values");
  });
}
export function failure(error: unknown) {
  if (error instanceof HttpError)
    return Response.json({ error: error.message }, { status: error.status });
  return Response.json(
    {
      error:
        "This service is temporarily unavailable. Please try again or use the manual form.",
    },
    { status: 503 },
  );
}
export function appUrl() {
  const raw = process.env.APP_URL;
  if (!raw) throw new HttpError("APP_URL is not configured.", 503);
  return new URL(raw).origin;
}

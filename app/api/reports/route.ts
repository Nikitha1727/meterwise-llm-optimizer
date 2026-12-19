import { randomUUID } from "node:crypto";
import { calculate } from "@/lib/engine";
import { db } from "@/lib/db";
import { failure, rateLimit, readBody } from "@/lib/server";
export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    const report = calculate(body);
    await rateLimit(request, "report", 20);
    const id = randomUUID();
    await db()`insert into reports (id,report) values (${id},${db().json(report)})`;
    return Response.json({ id });
  } catch (error) {
    return failure(error);
  }
}

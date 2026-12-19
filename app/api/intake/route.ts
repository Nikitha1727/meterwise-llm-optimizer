import { z } from "zod";
import { intakeSchema } from "@/lib/schema";
import { fullPrompt } from "@/lib/prompt";
import {
  failure,
  HttpError,
  rateLimit,
  readBody,
  reserveIntake,
} from "@/lib/server";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const { description } = z
      .object({ description: z.string().trim().min(10).max(3000) })
      .strict()
      .parse(await readBody(request));
    if (!process.env.ANTHROPIC_API_KEY)
      throw new HttpError(
        "AI intake is turned off. Please fill in the manual form below.",
        503,
      );
    await rateLimit(request, "intake", 10);
    await reserveIntake();
    const prompt = fullPrompt();
    if (Buffer.byteLength(prompt + description, "utf8") > 30000)
      throw new HttpError(
        "Intake prompt exceeds the safety limit. Use the manual form.",
        413,
      );
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 3000,
        system: prompt,
        messages: [{ role: "user", content: description }],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok)
      throw new HttpError(
        "AI intake could not complete. Please use the manual form.",
        503,
      );
    const result = await response.json();
    if (result.stop_reason !== "end_turn")
      throw new HttpError(
        "AI output was incomplete. Please use the manual form.",
        503,
      );
    const text = result.content
      ?.filter((b: { type: string }) => b.type === "text")
      .map((b: { text: string }) => b.text)
      .join("");
    const parsed = intakeSchema.parse(JSON.parse(text));
    return Response.json(parsed);
  } catch (error) {
    if (error instanceof z.ZodError)
      return Response.json(
        {
          error:
            "The intake data was invalid. Review or fill in the manual form.",
        },
        { status: 400 },
      );
    return failure(error);
  }
}

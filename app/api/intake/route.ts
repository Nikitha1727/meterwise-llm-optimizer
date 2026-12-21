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
    if (!process.env.GROQ_API_KEY)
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
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        max_completion_tokens: 3000,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: description },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 429)
      throw new HttpError(
        "The free AI quota is busy or used up. Please use the manual form.",
        429,
      );
    if (!response.ok)
      throw new HttpError(
        "AI intake could not complete. Please use the manual form.",
        503,
      );
    const result = await response.json();
    const choice = result.choices?.[0];
    if (choice?.finish_reason !== "stop")
      throw new HttpError(
        "AI output was incomplete. Please use the manual form.",
        503,
      );
    const text = choice.message?.content;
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

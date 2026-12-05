import {parseQuickTask} from "@/lib/ai-workflows";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return Response.json({error: "invalid-input"}, {status: 415});
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.text !== "string") return Response.json({error: "invalid-input"}, {status: 400});

  const result = await parseQuickTask(body.text);
  const statuses = {"unauthenticated": 401, "invalid-input": 400, "daily-limit": 429,
    rate_limited: 429, timeout: 504, unavailable: 503};
  return Response.json(result, {status: result.error ? statuses[result.error] : 200});
}

import { getDb } from "@/db/client";
import { currentSession, unauthorized } from "@/lib/auth/session";
import { saveVerbResults, VerbResultsRequest } from "@/lib/learn/verb-progress";

/**
 * Saves verb practice answers from the browser's queue, up to 50 at a time. A fixed address
 * rather than a Server Action, so a tab left open across a deploy keeps saving. Practice counts
 * only; the review schedule is never touched.
 */
export async function POST(request: Request) {
  if (!(await currentSession())) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const parsed = VerbResultsRequest.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Send between 1 and 50 results." }, { status: 400 });
  const saved = await saveVerbResults(getDb(), parsed.data.results);
  return Response.json({ saved });
}

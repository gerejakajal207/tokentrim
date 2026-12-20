/**
 * Health check: GET /api/health -> { "status": "ok" }
 * Lets Vercel, uptime monitors and us confirm the app is up without loading a page.
 */
export function GET(): Response {
  return Response.json({ status: "ok" });
}

export function GET() {
  return Response.json(
    { requestId: crypto.randomUUID() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

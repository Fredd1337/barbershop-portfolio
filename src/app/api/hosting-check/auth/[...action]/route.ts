import {
  hostingAuthPath,
  withHostingAuth,
} from "../../../../../lib/hosting-auth";

const allowedPaths = new Set([
  `${hostingAuthPath}/sign-in/email`,
  `${hostingAuthPath}/sign-out`,
]);

export async function POST(request: Request) {
  if (allowedPaths.has(new URL(request.url).pathname)) {
    const response = await withHostingAuth((auth) => auth.handler(request));
    if (response) return response;
  }
  return Response.json(
    { error: "Not found" },
    { status: 404, headers: { "Cache-Control": "no-store" } },
  );
}

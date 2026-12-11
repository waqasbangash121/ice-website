import { sameOrigin } from "@/lib/admin/json-request";

export function POST(request: Request) {
  const permitted = sameOrigin(request);
  return Response.json({
    error: permitted ? "Online report delivery is disabled. No report or photos have been received." : "Use this form from our website.",
    deliveryEnabled: false,
  }, {
    status: permitted ? 503 : 403,
    headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}

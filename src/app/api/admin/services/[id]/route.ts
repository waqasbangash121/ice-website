import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getStaff } from "@/lib/admin/auth";
import { ContentInputError, mutateService, findService } from "@/lib/admin/content-store";
import { readAdminForm } from "@/lib/admin/request";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const url = new URL(request.url);
  if (request.headers.get("origin") !== url.origin) return new Response("Forbidden", { status: 403 });
  const staff = await getStaff();
  if (!staff) return new Response("Unauthorized", { status: 401 });
  if (Number(request.headers.get("content-length")) > 12000) return new Response("Request too large", { status: 413 });
  const { id } = await context.params;
  if (id !== "new" && !await findService(id)) return new Response("Not found", { status: 404 });
  const destination = new URL(`/admin/services/${id}`, url);
  const jsonResponse = request.headers.get("accept") === "application/json";
  try {
    const record = await mutateService(id, await readAdminForm(request), staff.username);
    destination.pathname = `/admin/services/${record.draft.id}`;
    if (record.status === "published") {
      revalidateTag("service-content", { expire: 0 });
      for (const path of ["/", "/services", `/services/${record.draft.slug}`, "/get-a-free-quote", "/locations/nsw/suburbs/sydney"]) revalidatePath(path);
    }
    destination.searchParams.set("saved", "1");
  } catch (error) {
    const message = error instanceof ContentInputError ? error.message : "Unable to save. Check the form and try again; contact the operator if it persists.";
    if (jsonResponse) return NextResponse.json({ error: message }, { status: 400 });
    destination.searchParams.set("error", message);
  }
  if (jsonResponse) return NextResponse.json({ destination: destination.pathname + destination.search }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.redirect(destination, 303);
}

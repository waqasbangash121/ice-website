import { readCompositions } from "@/lib/blocks/store";
import { publishedLocalities } from "@/lib/geography/repository";
import { findLocalities } from "@/lib/geography/model";
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") || "";
  const headers = {"Cache-Control":"no-store"};
  if (!query.trim() || query.length > 120) return Response.json({error:"Enter a suburb or postcode."},{status:400,headers});
  try { return Response.json({matches:findLocalities(await publishedLocalities(await readCompositions()),query)},{headers}); }
  catch { return Response.json({error:"Location search unavailable."},{status:503,headers}); }
}

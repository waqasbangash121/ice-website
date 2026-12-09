import {coverageMatches} from "@/lib/geography/national-coverage";
export async function GET(request:Request){const q=new URL(request.url).searchParams.get("q")||"";return Response.json({matches:coverageMatches(q)},{headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});}

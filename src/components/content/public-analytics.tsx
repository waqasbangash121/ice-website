import { cookies } from "next/headers";
import { analyticsEnvironment } from "@/lib/content-analytics/server";
import { AnalyticsConsent } from "./analytics-consent";
export async function PublicAnalytics() { if (!analyticsEnvironment() || (await cookies()).has("ice_staff")) return null; return <AnalyticsConsent/>; }

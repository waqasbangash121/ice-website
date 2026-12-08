import {connection} from 'next/server';
import {analyticsEnvironment} from '@/lib/content-analytics/server';
import {recoveryAnalyticsScript} from '@/lib/content-analytics/recovery-client';
export async function GET(){
  await connection();
  return new Response(analyticsEnvironment()?recoveryAnalyticsScript:'',{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}

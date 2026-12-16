import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://idzesrzrpddwmhmaenjq.supabase.co";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Every payment route needs these three secrets, set in Vercel. */
export function paymentsConfigured() {
  return !!(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET && process.env.SUPABASE_SECRET_KEY);
}

let stripeClient: Stripe | null = null;
export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(503, "Payments aren't switched on yet.");
  stripeClient ??= new Stripe(key);
  return stripeClient;
}

/** Server-only database client that bypasses row-level security. Never send it to the browser. */
let serviceClient: SupabaseClient | null = null;
export function serviceDb() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new HttpError(503, "Payments aren't switched on yet.");
  serviceClient ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return serviceClient;
}

/** The signed-in user, from the "Authorization: Bearer <access token>" header the site sends. */
export async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new HttpError(401, "Sign in first.");
  const { data, error } = await serviceDb().auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Your session has expired. Sign in again.");
  return data.user;
}

export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  const { data } = await serviceDb().from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role !== "admin") throw new HttpError(403, "Admins only.");
  return user;
}

export function siteUrl(req: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
}

export function fail(e: unknown) {
  if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
  console.error(e);
  const message = e instanceof Stripe.errors.StripeError ? `Stripe: ${e.message}` : "Something went wrong. Try again.";
  return Response.json({ error: message }, { status: 500 });
}

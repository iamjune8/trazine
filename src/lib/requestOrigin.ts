import { headers } from "next/headers";
import { site } from "@/data/site";

/**
 * The origin the current request came in on (e.g. https://travzine.in or
 * http://localhost:3000), so links in emails point back to the same site.
 * Behind Hostinger's proxy the forwarded headers carry the public host.
 */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return site.url;

  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || (local ? "http" : "https");
  return `${proto}://${host}`;
}

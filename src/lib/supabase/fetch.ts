import dns from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";

/**
 * Some networks (mobile hotspots, campus Wi-Fi) drop traffic to the two
 * Cloudflare IPv4 addresses that *.supabase.co resolves to, which surfaces as
 * "TypeError: fetch failed". Supabase sits behind Cloudflare's anycast edge, so
 * any Cloudflare edge IP serves the project as long as the TLS SNI / Host header
 * is right. We try known-good edge IPs first and keep the normal DNS answers as
 * a backup; Node's happy-eyeballs (autoSelectFamily) tries each address in turn.
 *
 * Override with SUPABASE_FALLBACK_IPS="1.2.3.4,5.6.7.8" (empty string disables).
 */
const FALLBACK_IPS = (process.env.SUPABASE_FALLBACK_IPS ?? "104.18.39.10,172.64.148.246")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

type LookupAddress = { address: string; family: number };

function lookup(
  hostname: string,
  options: dns.LookupOptions,
  callback: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void,
) {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    let list: LookupAddress[] = err ? [] : [...addresses];
    if (hostname.endsWith(".supabase.co") && FALLBACK_IPS.length) {
      // Fallback edge IPs go first (they work on networks that block the default ones);
      // the normal DNS answers stay as a backup.
      const extra = FALLBACK_IPS.map((ip) => ({ address: ip, family: ip.includes(":") ? 6 : 4 }));
      list = [...extra, ...list.filter((a) => !FALLBACK_IPS.includes(a.address))];
    }
    if (!list.length) return callback(err ?? new Error(`DNS lookup failed for ${hostname}`), "");
    if (options.all) return callback(null, list);
    return callback(null, list[0].address, list[0].family);
  });
}

const agent = new Agent({
  connect: {
    lookup: lookup as never,
    autoSelectFamily: true,
    autoSelectFamilyAttemptTimeout: 700,
    timeout: 15_000,
  },
});

export const supabaseFetch = ((input: Parameters<typeof undiciFetch>[0], init?: Parameters<typeof undiciFetch>[1]) =>
  undiciFetch(input, { ...init, dispatcher: agent })) as unknown as typeof fetch;

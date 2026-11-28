/** Billing type for a managed AI runtime selection.
 *
 * A subscription connection is included in a flat plan. A connection routed
 * to a loopback model server (`routing.kind === "local"`, validated to a
 * loopback base URL by `aiProviderRoutingSchema`) has no per-token price
 * either: reporting it as `metered_api` leaves every run permanently
 * "unpriced", which a hard dollar budget with unpriced usage blocked treats as
 * unknown spend. Both are reported as zero-cost `subscription_included`.
 * Every other API-key route stays `metered_api`. */
export type ManagedAiBillingType = "subscription_included" | "metered_api";

export function resolveManagedAiBillingType(runtime: {
  attribution: { method: string };
  config: { managedAiRouting?: unknown };
}): ManagedAiBillingType {
  if (runtime.attribution.method === "subscription") return "subscription_included";
  const routing = runtime.config.managedAiRouting;
  if (routing && typeof routing === "object" && (routing as { kind?: unknown }).kind === "local") {
    return "subscription_included";
  }
  return "metered_api";
}

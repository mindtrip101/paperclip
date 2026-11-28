import { describe, expect, it } from "vitest";
import { resolveManagedAiBillingType } from "./managed-ai-billing.js";

const runtime = (method: string, managedAiRouting?: unknown) => ({
  attribution: { method },
  config: managedAiRouting === undefined ? {} : { managedAiRouting },
});

describe("resolveManagedAiBillingType", () => {
  it("treats a local routing connection as zero-cost included usage, even with an api_key method", () => {
    expect(resolveManagedAiBillingType(runtime("api_key", { kind: "local", baseUrl: "http://127.0.0.1:4000/v1", auth: "none" })))
      .toBe("subscription_included");
    expect(resolveManagedAiBillingType(runtime("api_key", { kind: "local", baseUrl: "http://localhost:4000/v1" })))
      .toBe("subscription_included");
  });

  it("keeps subscription connections as included usage", () => {
    expect(resolveManagedAiBillingType(runtime("subscription"))).toBe("subscription_included");
  });

  it("keeps every non-local API route metered", () => {
    expect(resolveManagedAiBillingType(runtime("api_key"))).toBe("metered_api");
    for (const kind of ["openrouter", "bedrock", "gateway"]) {
      expect(resolveManagedAiBillingType(runtime("api_key", { kind }))).toBe("metered_api");
    }
    expect(resolveManagedAiBillingType(runtime("api_key", null))).toBe("metered_api");
    expect(resolveManagedAiBillingType(runtime("api_key", "local"))).toBe("metered_api");
  });
});

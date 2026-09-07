import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

describe("purge-accounts cron route", () => {
  it("rejects unauthorized request with 401", async () => {
    const request = new Request("http://localhost/api/cron/purge-accounts", {
      method: "GET",
    });
    const response = await GET(request);
    expect(response.status).toBe(401);
  });

  it("authorizes with valid maintenance key header", async () => {
    const request = new Request("http://localhost/api/cron/purge-accounts", {
      method: "POST",
      headers: {
        "x-maintenance-key": "rmc-maintenance-2026",
      },
    });
    const response = await POST(request);
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(typeof body.purgedCount).toBe("number");
  });
});

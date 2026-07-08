import { describe, expect, it } from "vitest";
import { fallbackExtract } from "./fallbackService.js";

describe("fallbackExtract", () => {
  it("splits Indian phone numbers correctly", () => {
    const [record] = fallbackExtract([
      {
        Name: "Asha",
        Phone: "+91 9876543210",
        Status: "Interested"
      }
    ]);

    expect(record.country_code).toBe("+91");
    expect(record.mobile_without_country_code).toBe("9876543210");
  });

  it("infers allowed CRM statuses from messy text", () => {
    expect(fallbackExtract([{ Note: "Call after 5 PM" }])[0].crm_status).toBe("GOOD_LEAD_FOLLOW_UP");
    expect(fallbackExtract([{ Note: "Not Interested" }])[0].crm_status).toBe("BAD_LEAD");
    expect(fallbackExtract([{ Note: "Busy" }])[0].crm_status).toBe("DID_NOT_CONNECT");
    expect(fallbackExtract([{ Note: "Deal Closed" }])[0].crm_status).toBe("SALE_DONE");
  });

  it("infers allowed data sources from messy text", () => {
    expect(fallbackExtract([{ Campaign: "Meridian Tower launch" }])[0].data_source).toBe("meridian_tower");
    expect(fallbackExtract([{ Campaign: "Unknown campaign" }])[0].data_source).toBe("");
  });
});

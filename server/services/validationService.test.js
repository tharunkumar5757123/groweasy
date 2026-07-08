import { describe, expect, it } from "vitest";
import { splitValidAndSkipped } from "./validationService.js";

describe("splitValidAndSkipped", () => {
  it("skips rows without email or mobile", () => {
    const result = splitValidAndSkipped([
      {
        rowNumber: 2,
        original: { Name: "No Contact" },
        extracted: { name: "No Contact" }
      }
    ]);

    expect(result.imported).toHaveLength(0);
    expect(result.skipped).toHaveLength(1);
  });

  it("normalizes email, country code, and phone", () => {
    const result = splitValidAndSkipped([
      {
        rowNumber: 2,
        original: { Email: "TEST@EXAMPLE.COM" },
        extracted: {
          email: "TEST@EXAMPLE.COM",
          country_code: "91",
          mobile_without_country_code: "987-654-3210"
        }
      }
    ]);

    expect(result.imported[0].email).toBe("test@example.com");
    expect(result.imported[0].country_code).toBe("+91");
    expect(result.imported[0].mobile_without_country_code).toBe("9876543210");
  });

  it("repairs Indian numbers split as +919 and 9 remaining digits", () => {
    const result = splitValidAndSkipped([
      {
        rowNumber: 2,
        original: { Phone: "+91 9876543210" },
        extracted: {
          country_code: "+919",
          mobile_without_country_code: "876543210"
        }
      }
    ]);

    expect(result.imported[0].country_code).toBe("+91");
    expect(result.imported[0].mobile_without_country_code).toBe("9876543210");
  });

  it("infers status from original CSV remarks when AI leaves it blank", () => {
    const result = splitValidAndSkipped([
      {
        rowNumber: 2,
        original: {
          Remarks: "Interested in premium plan",
          Phone: "+91 9876543210"
        },
        extracted: {
          country_code: "+919",
          mobile_without_country_code: "876543210",
          crm_status: "",
          crm_note: "Interested in premium plan"
        }
      },
      {
        rowNumber: 3,
        original: {
          Remarks: "Requested a demo",
          Phone: "+91 9876543211"
        },
        extracted: {
          country_code: "+919",
          mobile_without_country_code: "876543211",
          crm_status: "",
          crm_note: "Requested a demo"
        }
      },
      {
        rowNumber: 4,
        original: {
          Remarks: "Call after 5 PM",
          City: "Hyderabad",
          Phone: "+91 9876543212"
        },
        extracted: {
          country_code: "+919",
          mobile_without_country_code: "876543212",
          crm_status: "",
          crm_note: "Call after 5 PM"
        }
      }
    ]);

    expect(result.imported.map((record) => record.country_code)).toEqual(["+91", "+91", "+91"]);
    expect(result.imported.map((record) => record.mobile_without_country_code)).toEqual([
      "9876543210",
      "9876543211",
      "9876543212"
    ]);
    expect(result.imported.map((record) => record.crm_status)).toEqual([
      "GOOD_LEAD_FOLLOW_UP",
      "GOOD_LEAD_FOLLOW_UP",
      "GOOD_LEAD_FOLLOW_UP"
    ]);
  });

  it("repairs CRM export aliases and international phone splits", () => {
    const result = splitValidAndSkipped([
      {
        rowNumber: 2,
        original: {
          "Lead Date": "2026-06-22 14:15:00",
          Client: "David Smith",
          "Primary Email": "david.smith@example.com",
          "Contact Number": "+1 4155550123",
          Business: "Smith LLC",
          Area: "San Francisco",
          Region: "California",
          Nation: "USA",
          Owner: "Sarah",
          "Lead Status": "Closed",
          Notes: "Deal signed",
          Source: "Referral"
        },
        extracted: {
          created_at: "2026-06-22 14:15:00",
          name: "2026-06-22 14:15:00",
          email: "david.smith@example.com",
          country_code: "+141",
          mobile_without_country_code: "55550123",
          company: "Smith LLC",
          city: "",
          state: "California",
          country: "",
          lead_owner: "Sarah",
          crm_status: "SALE_DONE",
          crm_note: "Deal signed",
          data_source: ""
        }
      }
    ]);

    expect(result.imported[0]).toMatchObject({
      name: "David Smith",
      country_code: "+1",
      mobile_without_country_code: "4155550123",
      city: "San Francisco",
      state: "California",
      country: "USA",
      lead_owner: "Sarah",
      crm_status: "SALE_DONE",
      data_source: ""
    });
  });
});

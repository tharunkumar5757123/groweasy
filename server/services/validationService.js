import { z } from "zod";
import { crmStatuses, dataSources, emptyCrmRecord } from "./constants.js";

const crmRecordSchema = z.object({
  created_at: z.string().default(""),
  name: z.string().default(""),
  email: z.string().default(""),
  country_code: z.string().default(""),
  mobile_without_country_code: z.string().default(""),
  company: z.string().default(""),
  city: z.string().default(""),
  state: z.string().default(""),
  country: z.string().default(""),
  lead_owner: z.string().default(""),
  crm_status: z.union([z.enum(crmStatuses), z.literal("")]).default(""),
  crm_note: z.string().default(""),
  data_source: z.union([z.enum(dataSources), z.literal("")]).default(""),
  possession_time: z.string().default(""),
  description: z.string().default("")
});

export function normalizeRecord(input) {
  const parsed = crmRecordSchema.parse({ ...emptyCrmRecord, ...(input || {}) });
  const parsedDate = parsed.created_at ? new Date(parsed.created_at) : null;
  const phone = normalizePhone(parsed.country_code, parsed.mobile_without_country_code);

  return {
    ...parsed,
    created_at: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : "",
    email: parsed.email.toLowerCase(),
    country_code: phone.countryCode,
    mobile_without_country_code: phone.mobile,
    crm_note: parsed.crm_note.replace(/\r?\n/g, "\\n"),
    description: parsed.description.replace(/\r?\n/g, "\\n")
  };
}

export function splitValidAndSkipped(records) {
  const imported = [];
  const skipped = [];

  for (const item of records) {
    try {
      const normalized = enrichFromOriginal(normalizeRecord(item.extracted), item.original);
      if (!normalized.email && !normalized.mobile_without_country_code) {
        skipped.push({ rowNumber: item.rowNumber, reason: "No email and mobile", original: item.original });
        continue;
      }
      imported.push(normalized);
    } catch {
      skipped.push({ rowNumber: item.rowNumber, reason: "Invalid AI response shape", original: item.original });
    }
  }

  return { imported, skipped };
}

function enrichFromOriginal(record, original) {
  const context = `${Object.values(record).join(" ")} ${Object.values(original || {}).join(" ")}`;
  const originalName = pickOriginal(original, ["client", "full name", "name", "lead name", "customer"]);
  const originalCity = pickOriginal(original, ["area", "city", "location"]);
  const originalState = pickOriginal(original, ["region", "state", "province"]);
  const originalCountry = pickOriginal(original, ["nation", "country"]);
  const originalOwner = pickOriginal(original, ["owner", "lead owner", "assigned to", "salesperson"]);
  const originalSource = pickOriginal(original, ["source", "data source", "campaign", "channel"]);
  const originalPhone = pickOriginal(original, ["contact number", "phone", "mobile", "contact", "whatsapp"]);
  const phone = originalPhone ? parsePhoneFromOriginal(originalPhone) : null;

  return {
    ...record,
    name: shouldReplaceName(record.name) && originalName ? originalName : record.name,
    city: record.city || originalCity,
    state: record.state || originalState,
    country: record.country || originalCountry,
    lead_owner: record.lead_owner || originalOwner,
    country_code: phone?.countryCode || record.country_code,
    mobile_without_country_code: phone?.mobile || record.mobile_without_country_code,
    crm_status: record.crm_status || inferStatus(context),
    data_source: record.data_source || inferDataSource(originalSource || context)
  };
}

function pickOriginal(original, aliases) {
  const entries = Object.entries(original || {});
  const match = entries.find(([key]) => aliases.includes(key.trim().toLowerCase()));
  return match ? String(match[1] || "").trim() : "";
}

function shouldReplaceName(name) {
  if (!name) return true;
  return !Number.isNaN(new Date(name).getTime());
}

function normalizeCountryCode(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const digits = trimmed.replace(/\D/g, "");
  return digits ? `+${digits}` : "";
}

function normalizePhone(countryCode, mobile) {
  const normalizedCountryCode = normalizeCountryCode(countryCode);
  const mobileDigits = String(mobile || "").replace(/\D/g, "");

  if (normalizedCountryCode === "+919" && mobileDigits.length === 9) {
    return {
      countryCode: "+91",
      mobile: `9${mobileDigits}`
    };
  }

  if (!normalizedCountryCode && mobileDigits.length === 12 && mobileDigits.startsWith("91")) {
    return {
      countryCode: "+91",
      mobile: mobileDigits.slice(2)
    };
  }

  if (normalizedCountryCode === "+91" && mobileDigits.length === 12 && mobileDigits.startsWith("91")) {
    return {
      countryCode: "+91",
      mobile: mobileDigits.slice(2)
    };
  }

  return {
    countryCode: normalizedCountryCode,
    mobile: mobileDigits
  };
}

function parsePhoneFromOriginal(value) {
  const text = String(value || "").trim();
  const separated = text.match(/^\+(\d{1,3})[\s-]+(.+)$/);
  if (separated) {
    return {
      countryCode: `+${separated[1]}`,
      mobile: separated[2].replace(/\D/g, "")
    };
  }

  return normalizePhone("", text);
}

function inferStatus(value) {
  const text = String(value || "").toLowerCase();
  if (/\b(deal closed|closed won|sale done|sale|won)\b/.test(text)) return "SALE_DONE";
  if (/\b(not interested|bad lead|invalid|junk)\b/.test(text)) return "BAD_LEAD";
  if (/\b(did not connect|busy|not reachable|no answer|missed)\b/.test(text)) return "DID_NOT_CONNECT";
  if (
    /\b(interested|requested a demo|demo|call after|follow up|pricing|premium plan|callback|enquiry|inquiry)\b/.test(text)
  ) return "GOOD_LEAD_FOLLOW_UP";
  return "";
}

function inferDataSource(value) {
  const normalized = String(value || "").toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized.includes("leads_on_demand")) return "leads_on_demand";
  if (normalized.includes("meridian")) return "meridian_tower";
  if (normalized.includes("eden")) return "eden_park";
  if (normalized.includes("varah")) return "varah_swamy";
  if (normalized.includes("sarjapur")) return "sarjapur_plots";
  return "";
}

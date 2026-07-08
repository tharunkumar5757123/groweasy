import { emptyCrmRecord } from "./constants.js";

const fieldHints = {
  created_at: ["created", "date", "timestamp", "time", "submitted"],
  name: ["name", "full name", "customer", "client", "lead"],
  email: ["email", "e-mail", "mail"],
  country_code: ["country code", "dial", "isd"],
  mobile_without_country_code: ["mobile", "phone", "contact", "whatsapp", "number"],
  company: ["company", "organization", "organisation", "business"],
  city: ["city", "location"],
  state: ["state", "province", "region"],
  country: ["country"],
  lead_owner: ["owner", "agent", "assigned", "salesperson"],
  crm_status: ["status", "stage", "disposition"],
  crm_note: ["note", "remark", "comment", "message", "feedback"],
  data_source: ["source", "campaign", "project"],
  possession_time: ["possession", "move in", "handover"],
  description: ["description", "requirement", "summary"]
};

export function fallbackExtract(records) {
  return records.map((record) => {
    const extracted = { ...emptyCrmRecord };
    const entries = Object.entries(record);

    for (const [field, hints] of Object.entries(fieldHints)) {
      const match = entries.find(([key]) => hints.some((hint) => key.toLowerCase().includes(hint)));
      if (match) extracted[field] = match[1] || "";
    }

    const joined = Object.values(record).join(" ");
    const emails = joined.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
    const phones = extractPhones(joined);

    if (!extracted.email && emails[0]) extracted.email = emails[0];
    if (emails.length > 1) extracted.crm_note = appendNote(extracted.crm_note, `Extra emails: ${emails.slice(1).join(", ")}`);

    if (phones[0]) {
      const parsedPhone = parsePhone(phones[0]);
      extracted.country_code = extracted.country_code || parsedPhone.countryCode;
      extracted.mobile_without_country_code = parsedPhone.mobile;
    }
    if (phones.length > 1) extracted.crm_note = appendNote(extracted.crm_note, `Extra phones: ${phones.slice(1).join(", ")}`);

    extracted.crm_status = normalizeStatus(`${extracted.crm_status} ${joined}`);
    extracted.data_source = normalizeDataSource(`${extracted.data_source} ${joined}`);
    splitLocation(extracted);
    return extracted;
  });
}

function appendNote(existing, addition) {
  return existing ? `${existing}; ${addition}` : addition;
}

function extractPhones(value) {
  const matches = String(value || "").match(/(?:\+\d{1,3}[\s-]?)?(?:\d[\s-]?){8,14}\d/g) || [];
  const unique = new Set();

  for (const match of matches) {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) continue;
    if (digits.startsWith("202")) continue;
    unique.add(match.trim());
  }

  return Array.from(unique);
}

function parsePhone(value) {
  const phone = String(value || "").replace(/[^\d+]/g, "");
  const indianPhoneMatch = phone.match(/^\+?91(\d{10})$/);
  if (indianPhoneMatch) {
    return { countryCode: "+91", mobile: indianPhoneMatch[1] };
  }

  const countryCodeMatch = phone.match(/^\+(\d{1,3})(\d{8,12})$/);
  if (countryCodeMatch) {
    return { countryCode: `+${countryCodeMatch[1]}`, mobile: countryCodeMatch[2] };
  }
  return { countryCode: "", mobile: phone.replace(/\D/g, "") };
}

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (/\b(deal closed|closed won|sale done|sale|won|closed)\b/.test(value)) return "SALE_DONE";
  if (/\b(not interested|bad lead|invalid|junk)\b/.test(value)) return "BAD_LEAD";
  if (/\b(did not connect|busy|missed|not reachable|no answer)\b/.test(value)) return "DID_NOT_CONNECT";
  if (/\b(interested|follow|good lead|hot lead|call after|callback|demo|enquiry|inquiry|pricing|premium plan)\b/.test(value)) return "GOOD_LEAD_FOLLOW_UP";
  return "";
}

function normalizeDataSource(source) {
  const normalized = String(source || "").toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized.includes("leads_on_demand")) return "leads_on_demand";
  if (normalized.includes("meridian")) return "meridian_tower";
  if (normalized.includes("eden")) return "eden_park";
  if (normalized.includes("varah")) return "varah_swamy";
  if (normalized.includes("sarjapur")) return "sarjapur_plots";
  return "";
}

function splitLocation(record) {
  if (!record.city || (record.state && record.country)) return;
  const parts = record.city.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 3) {
    record.city = parts[0];
    record.state = parts[1];
    record.country = parts.slice(2).join(", ");
  }
}

import Groq from "groq-sdk";
import { fallbackExtract } from "./fallbackService.js";

const crmPrompt = `You convert messy CSV lead rows into GrowEasy CRM JSON.

Return only valid JSON with this exact shape:
{"records":[{...}]}

Each output record must contain these string fields:
created_at,name,email,country_code,mobile_without_country_code,company,city,state,country,lead_owner,crm_status,crm_note,data_source,possession_time,description

Rules:
- Map common CSV headers explicitly:
  Lead Date, Created On, Created Time, Date -> created_at
  Client, Customer, Lead Name, Full Name, Name -> name
  Primary Email, Email, E-mail -> email
  Contact Number, Phone, Mobile, WhatsApp -> country_code and mobile_without_country_code
  Business, Company, Organization, Organisation -> company
  Area, City, Location -> city
  Region, State, Province -> state
  Nation, Country -> country
  Owner, Lead Owner, Assigned To, Salesperson -> lead_owner
  Lead Status, Status, Stage, Disposition -> crm_status
  Notes, Remarks, Comments, Message -> crm_note
  Source, Campaign, Channel -> data_source only if it matches an allowed data source below
- crm_status must be one of GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE, or blank.
- data_source must be one of leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots, or blank.
- created_at must be parseable by JavaScript new Date(created_at), otherwise blank.
- If multiple emails exist, use the first email and put remaining emails in crm_note.
- If multiple mobile numbers exist, use the first mobile and put remaining numbers in crm_note.
- Put useful unmatched remarks, comments, requirements, extra contacts, and campaign context in crm_note.
- Keep fields single-line. Escape unavoidable line breaks as \\n.
- Preserve record order and return one output record per input record.`;

export async function extractWithGroq(records) {
  if (!process.env.GROQ_API_KEY) {
    return { records: fallbackExtract(records), usedFallback: true };
  }

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: crmPrompt },
        { role: "user", content: JSON.stringify({ records }) }
      ]
    });

    const content = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.records)) throw new Error("Groq response did not contain records array");
    return { records: parsed.records, usedFallback: false };
  } catch (error) {
    console.error("Groq extraction failed, using fallback extractor", error);
    return { records: fallbackExtract(records), usedFallback: true };
  }
}

export async function extractInBatches(records) {
  const batchSize = Math.max(1, Number(process.env.BATCH_SIZE || 25));
  const extracted = [];
  let usedFallback = false;

  for (let index = 0; index < records.length; index += batchSize) {
    const batch = records.slice(index, index + batchSize);
    const result = await extractWithGroq(batch);
    usedFallback = usedFallback || result.usedFallback;
    extracted.push(...result.records);
  }

  return { records: extracted, usedFallback };
}

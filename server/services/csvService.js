import csvParser from "csv-parser";
import { Readable } from "node:stream";

export function parseCsvBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const records = [];
    Readable.from(buffer.toString("utf8").replace(/^\uFEFF/, ""))
      .pipe(csvParser({ skipLines: 0 }))
      .on("data", (row) => {
        const cleaned = {};
        for (const [key, value] of Object.entries(row)) {
          const normalizedKey = String(key || "").trim();
          if (normalizedKey) cleaned[normalizedKey] = String(value || "").trim();
        }
        records.push(cleaned);
      })
      .on("end", () => resolve(records))
      .on("error", reject);
  });
}

import { parseCsvBuffer } from "../services/csvService.js";
import { extractInBatches } from "../services/groqService.js";
import { saveImportHistory } from "../services/importHistoryService.js";
import { splitValidAndSkipped } from "../services/validationService.js";

export async function uploadCsv(req, res, next) {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: "CSV file is required" });
      return;
    }

    const rawRecords = await parseCsvBuffer(req.file.buffer);
    if (rawRecords.length === 0) {
      res.status(400).json({ success: false, message: "CSV did not contain any data rows" });
      return;
    }

    const aiResult = await extractInBatches(rawRecords);
    const rows = rawRecords.map((original, index) => ({
      rowNumber: index + 2,
      original,
      extracted: aiResult.records[index] || {}
    }));

    const { imported, skipped } = splitValidAndSkipped(rows);
    const response = {
      success: true,
      totalImported: imported.length,
      totalSkipped: skipped.length,
      totalRows: rawRecords.length,
      records: imported,
      skipped,
      usedFallback: aiResult.usedFallback
    };

    response.jobId = await saveImportHistory(req.file.originalname, response);
    res.json(response);
  } catch (error) {
    next(error);
  }
}

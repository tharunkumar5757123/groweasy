import mongoose, { Schema } from "mongoose";

const importHistorySchema = new Schema(
  {
    fileName: String,
    totalRows: Number,
    totalImported: Number,
    totalSkipped: Number,
    usedFallback: Boolean,
    records: [Schema.Types.Mixed],
    skipped: [Schema.Types.Mixed]
  },
  { timestamps: true }
);

const ImportHistory = mongoose.models.ImportHistory || mongoose.model("ImportHistory", importHistorySchema);

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) return;
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}

export async function saveImportHistory(fileName, result) {
  if (!process.env.MONGODB_URI || mongoose.connection.readyState !== 1) return undefined;
  const history = await ImportHistory.create({ fileName, ...result });
  return String(history._id);
}

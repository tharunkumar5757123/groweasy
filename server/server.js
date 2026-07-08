import cors from "cors";
import "dotenv/config";
import express from "express";
import { connectDatabase } from "./services/importHistoryService.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "https://groweasy-mu.vercel.app" }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

app.use("/api/upload", uploadRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    success: false,
    message: error instanceof Error ? error.message : "Unexpected server error"
  });
});

await connectDatabase();

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

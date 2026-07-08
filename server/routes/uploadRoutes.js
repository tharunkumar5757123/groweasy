import { Router } from "express";
import { uploadCsv } from "../controllers/uploadController.js";
import upload from "../middleware/upload.js";

const router = Router();

router.post("/", upload.single("file"), uploadCsv);

export default router;

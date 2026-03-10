import express from "express";
import { getAllParties } from "../controllers/partyController.js";

const router = express.Router();

router.get("/parties", getAllParties);

export default router;
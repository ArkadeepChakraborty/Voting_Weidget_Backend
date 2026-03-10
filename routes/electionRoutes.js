import express from "express";

import {
  getAllConstituencies,
  getCandidates,
  getDistrictWinners,
  getElectionData,
  getPartyVotes,
  getVotePercentage,
  searchConstituency,
  updateElectionJson,
  uploadCandidateImage,
} from "../controllers/electionController.js";

import { upload } from "../middleware/upload.js";

const router = express.Router();

// FULL DATA
router.get("/election-data", getElectionData);

// ALL CONSTITUENCIES
router.get("/constituencies", getAllConstituencies);

// UPDATE FULL JSON
router.post("/update-json", updateElectionJson);

// UPLOAD IMAGE
router.post(
  "/uploadimage",
  upload.single("image"),
  uploadCandidateImage
);

// SEARCH CONSTITUENCY
router.post("/constituency/search", searchConstituency);

// VOTE %
router.post("/constituency/vote-percentage", getVotePercentage);

// CANDIDATES
router.post("/constituency/candidates", getCandidates);

// PARTY VOTES
router.post("/constituency/votes", getPartyVotes);

// District Results
router.get("/district-winners", getDistrictWinners);

export default router;
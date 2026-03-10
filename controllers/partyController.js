// src/controllers/partyController.js
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "config", "electionData.json");

export const getAllParties = (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    res.json(data.Total_Seats_Divide);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// export const getPartyDistricts = (req, res) => {
//   const { partyName } = req.params;

//   const data = districtData[partyName];

//   if (!data) {
//     return res.status(404).json({ message: "Party not found" });
//   }

//   res.json(data);
// };
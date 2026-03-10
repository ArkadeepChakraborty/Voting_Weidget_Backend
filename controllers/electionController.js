import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to JSON file
const filePath = path.join(__dirname, "../config/electionData.json");

// ================= NORMALIZE =================

const normalize = (text) => {
  return text
    ?.toLowerCase()
    .replace(/[_\s]/g, "")
    .trim();
};

// ================= FIND CONSTITUENCY =================

const findConstituency = (data, constituencyName) => {

  const search = normalize(constituencyName);

  for (const districtKey in data.Districts) {

    const constituencies = data.Districts[districtKey].constituencys;

    for (const key in constituencies) {

      const constituency = constituencies[key];

      const keyName = normalize(key);

      const displayName = normalize(
        constituency["Constituency Name_eg"]
      );

      if (search === keyName || search === displayName) {
        return constituency;
      }

    }
  }

  return null;
};

// ================= GET FULL DATA =================

export const getElectionData = async (req, res) => {

  try {

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    res.json(data);

  } catch (error) {

    console.error(error);
    res.status(500).json({ message: "Failed to read election data" });

  }

};

// ================= UPDATE DATA / IMAGE =================

export const updateElectionJson = async (req, res) => {

  try {

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "No JSON received" });
    }

    await fs.promises.writeFile(
      filePath,
      JSON.stringify(req.body, null, 2)
    );

    res.json({
      message: "Election JSON updated"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Update failed"
    });

  }

};


export const uploadCandidateImage = async (req, res) => {

  try {

    if (!req.file) {
      return res.status(400).json({
        message: "No image uploaded"
      });
    }

    const { constituency, party } = req.body;

    const raw = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(raw);

    // find constituency using your helper
    const constituencyObj = findConstituency(data, constituency);

    if (!constituencyObj) {
      return res.status(404).json({
        message: "Constituency not found"
      });
    }

    const candidate = constituencyObj.Parties?.[party];

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found"
      });
    }

    candidate.Image = req.file.filename;

    await fs.promises.writeFile(
      filePath,
      JSON.stringify(data, null, 2)
    );

    res.json({
      message: "Image uploaded",
      image: req.file.filename
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Upload failed"
    });

  }

};

// ================= GET ALL CONSTITUENCIES =================

export const getAllConstituencies = async (req, res) => {

  try {

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const names = [];

    for (const districtKey in data.Districts) {

      const constituencies = data.Districts[districtKey].constituencys;

      for (const constituencyKey in constituencies) {

        const constituency = constituencies[constituencyKey];

        names.push(constituency["Constituency Name_eg"]);

      }
    }

    res.json(names);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error fetching constituencies"
    });

  }

};

// ================= SEARCH CONSTITUENCY =================

export const searchConstituency = async (req, res) => {

  try {

    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Constituency name required"
      });
    }

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const constituency = findConstituency(data, name);

    if (!constituency) {
      return res.status(404).json({
        message: "Constituency not found"
      });
    }

    res.json(constituency);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error searching constituency"
    });

  }

};

// ================= VOTE PERCENTAGE =================

export const getVotePercentage = async (req, res) => {

  try {

    const { name } = req.body;

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const constituency = findConstituency(data, name);

    if (!constituency) {
      return res.status(404).json({
        message: "Constituency not found"
      });
    }

    const totalVoters = Number(constituency.Total_NO_of_Voters);
    const parties = constituency.Parties;

    const result = [];

    for (const party in parties) {

      const votes = Number(parties[party].Votes || 0);

      const percentage = totalVoters
        ? ((votes / totalVoters) * 100).toFixed(2)
        : 0;

      result.push({
        party,
        votes,
        percentage
      });

    }

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error calculating vote percentage"
    });

  }

};

// ================= GET CANDIDATES =================

export const getCandidates = async (req, res) => {

  try {

    const { name } = req.body;

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const constituency = findConstituency(data, name);

    if (!constituency) {
      return res.status(404).json({
        message: "Constituency not found"
      });
    }

    const parties = constituency.Parties;

    const result = [];

    for (const party in parties) {

      result.push({
        party,
        name: parties[party]["Candidate name_eg"],
        image: parties[party].Image
      });

    }

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error getting candidates"
    });

  }

};

// ================= PARTY VOTES =================

export const getPartyVotes = async (req, res) => {

  try {

    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Constituency name required"
      });
    }

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const constituency = findConstituency(data, name);

    if (!constituency) {
      return res.status(404).json({
        message: "Constituency not found"
      });
    }

    const parties = constituency.Parties;

    const result = [];

    for (const party in parties) {

      result.push({
        party,
        votes: Number(parties[party].Votes || 0)
      });

    }

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to get party votes"
    });

  }

};

// ================= DISTRICT WINNERS =================
export const getDistrictWinners = async (req, res) => {

  try {

    const rawData = await fs.promises.readFile(filePath, "utf-8");
    const data = JSON.parse(rawData);

    const districts = data.Districts;

    const result = [];

    for (const districtKey in districts) {

      const district = districts[districtKey];
      const constituencies = district.constituencys;

      const partyVotes = {};

      // Sum votes for each party
      for (const constituencyKey in constituencies) {

        const parties = constituencies[constituencyKey].Parties;

        for (const party in parties) {

          const votes = Number(parties[party].Votes || 0);

          if (partyVotes[party]) {
            partyVotes[party] += votes;
          } else {
            partyVotes[party] = votes;
          }

        }
      }

      // Find winning party
      let winningParty = null;
      let maxVotes = 0;

      for (const party in partyVotes) {

        if (partyVotes[party] > maxVotes) {
          maxVotes = partyVotes[party];
          winningParty = party;
        }

      }

      result.push({
        District: district["District Name_eg"],
        winning_party: winningParty,
        total_votes: maxVotes
      });

    }

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to calculate district winners"
    });

  }

};
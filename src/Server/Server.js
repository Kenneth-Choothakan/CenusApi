import express from "express";
import fetch from "node-fetch";
import { createObjectCsvWriter } from "csv-writer";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT = 3001;

const CENSUS_KEY = c0599d0d99ca436845df725737a285d69d869f8b

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

const STATES = [
  "01","02","04","05","06","08","09","10","11","12","13",
  "15","16","17","18","19","20","21","22","23","24","25",
  "26","27","28","29","30","31","32","33","34","35","36",
  "37","38","39","40","41","42","44","45","46","47","48",
  "49","50","51","53","54","55","56"
];

const STATE_NAMES = {
  "01": "Alabama",
  "02": "Alaska",
  "04": "Arizona",
  "05": "Arkansas",
  "06": "California",
  "08": "Colorado",
  "09": "Connecticut",
  "10": "Delaware",
  "11": "District of Columbia",
  "12": "Florida",
  "13": "Georgia",
  "15": "Hawaii",
  "16": "Idaho",
  "17": "Illinois",
  "18": "Indiana",
  "19": "Iowa",
  "20": "Kansas",
  "21": "Kentucky",
  "22": "Louisiana",
  "23": "Maine",
  "24": "Maryland",
  "25": "Massachusetts",
  "26": "Michigan",
  "27": "Minnesota",
  "28": "Mississippi",
  "29": "Missouri",
  "30": "Montana",
  "31": "Nebraska",
  "32": "Nevada",
  "33": "New Hampshire",
  "34": "New Jersey",
  "35": "New Mexico",
  "36": "New York",
  "37": "North Carolina",
  "38": "North Dakota",
  "39": "Ohio",
  "40": "Oklahoma",
  "41": "Oregon",
  "42": "Pennsylvania",
  "44": "Rhode Island",
  "45": "South Carolina",
  "46": "South Dakota",
  "47": "Tennessee",
  "48": "Texas",
  "49": "Utah",
  "50": "Vermont",
  "51": "Virginia",
  "53": "Washington",
  "54": "West Virginia",
  "55": "Wisconsin",
  "56": "Wyoming"
};

// Build Census API URL for a state, including county
function censusUrl(state) {
  return (
    "https://api.census.gov/data/2024/acs/acs5" +
    "?get=NAME,B19013_001E,B25064_001E,B25077_001E,B15003_022E,B15003_023E,B11005_002E,B11005_001E" +
    "&for=tract:*" +
    `&in=state:${state}+county:*` +  // <-- include all counties
    `&key=${CENSUS_KEY}`
  );
}

// Fetch all tracts for a state
async function fetchState(state) {
  const res = await fetch(censusUrl(state));
  const data = await res.json();

  if (data[0][0] === "error") return [];

  const headers = data[0];

  return data.slice(1).map(row => ({
    state: row[headers.indexOf("state")],        // state FIPS
    county: row[headers.indexOf("county")],      // county FIPS
    tract: row[headers.indexOf("tract")],        // tract code
    GEOID: row[headers.indexOf("state")] + row[headers.indexOf("county")] + row[headers.indexOf("tract")], // full 11-digit GEOID
    name: row[headers.indexOf("NAME")],
    income: Number(row[headers.indexOf("B19013_001E")]),
    rent: Number(row[headers.indexOf("B25064_001E")]),
    home_value: Number(row[headers.indexOf("B25077_001E")]),
    bachelors: Number(row[headers.indexOf("B15003_022E")]),
    masters_plus: Number(row[headers.indexOf("B15003_023E")]),
    percent_household_with_children: Number(row[headers.indexOf("B11005_002E")]) / Number(row[headers.indexOf("B11005_001E")]) * 100
  }))
  .filter(r => r.income > 0 && r.rent > 0 && r.home_value > 0);
}

app.get("/api/locations", async (req, res) => {
  try {
    let results = [];

    for (const state of STATES) {
      console.log(`Fetching state ${STATE_NAMES[state]}...`);
      const rows = await fetchState(state);
      if (rows.length === 0) continue;
      results.push(...rows);
    }

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
import Papa from "papaparse";
import { collection, writeBatch, doc } from "firebase/firestore";
import { db } from "../firebaseconfig";

const DAILY_LIMIT = 20000;
const BATCH_SIZE = 500;
const STORAGE_KEY = "lastUploadedIndex";

const parseStudents = (value) =>
  Number(String(value).replace(/,/g, ""));

const isValidRow = (row) => {
  const students = parseStudents(row[6]);
  return Number.isFinite(students) && students > 0;
};

export async function uploadCSV(file) {
  Papa.parse(file, {
    skipEmptyLines: true,
    complete: async (results) => {
      const rows = results.data;

      // Filter invalid rows
      const cleanRows = rows.filter(isValidRow);
      results.data.shift();
      // Resume support
      const startIndex = Number(localStorage.getItem(STORAGE_KEY)) || 0;

      // Enforce hard daily limit
      const rowsToUpload = cleanRows.slice(
        startIndex,
        startIndex + DAILY_LIMIT
      );

      if (rowsToUpload.length === 0) {
        console.log("Nothing to upload");
        return;
      }

      if (rowsToUpload.length > DAILY_LIMIT) {
        throw new Error("Daily upload limit exceeded — aborting");
      }

      const ref = collection(db, "schools");

      // Batch upload
      for (let i = 0; i < rowsToUpload.length; i += BATCH_SIZE) {
        const batch = writeBatch(db);

        rowsToUpload.slice(i, i + BATCH_SIZE).forEach((row) => {
          batch.set(doc(ref), {
            name: row[0],
            stateName: row[1],
            address: row[2],
            city: row[3],
            stateCode: row[4],
            zip: row[5],
            totalStudents: parseStudents(row[6]),
            createdAt: new Date()
          });
        });

        await batch.commit();
        console.log(`Uploaded ${i + BATCH_SIZE} records`);
      }

      // Save progress
      localStorage.setItem(
        STORAGE_KEY,
        startIndex + rowsToUpload.length
      );

      console.log("Upload complete for today");
    }
  });
}

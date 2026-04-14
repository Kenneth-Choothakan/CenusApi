import React from "react";
import { uploadCSV } from "./UploadFunctions";
export default function CSVUploader() {
  return (
    <div style={{ padding: 20 }}>
      <h2>Upload School CSV</h2>

      <input
        type="file"
        accept=".csv"
        onChange={(e) => {
          const file = e.target.files[0];
          if (!file) return;
          uploadCSV(file);
        }}
      />
    </div>
  );
}

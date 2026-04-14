import { useState } from 'react'
import './App.css'
import Papa from "papaparse";
import CSVUploader from './CSVUploader';
function App() {
  const [count, setCount] = useState(0)
  const download = async () => {
    const res = await fetch("http://localhost:3001/api/locations");
    const data = await res.json();

    const csv = Papa.unparse(data);

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "location_metrics.csv";
    link.click();
  };
  return (
      <div>
        <button onClick={download}>LETS GET IT</button>
      </div>
  )
}

export default App

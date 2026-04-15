import { useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";

function App() {
    const [requests, setRequests] = useState("");
    const [head, setHead] = useState("");
    const [result, setResult] = useState(null);
    const [algorithm, setAlgorithm] = useState("FCFS");
    const [animatedSequence, setAnimatedSequence] = useState([]);
    const [dark, setDark] = useState(false);

    const animate = (sequence) => {
        let i = 0;
        let temp = [];

        const interval = setInterval(() => {
            temp.push(sequence[i]);
            setAnimatedSequence([...temp]);
            i++;

            if (i === sequence.length) clearInterval(interval);
        }, 500);
    };

    const handleSubmit = async () => {
        const res = await axios.post("http://localhost:5000/schedule", {
            algorithm,
            requests: requests.split(",").map(Number),
            head: Number(head),
        });

        setResult(res.data);
        animate(res.data.sequence);
    };
    const compareAll = async () => {
        const algorithms = ["FCFS", "SSTF", "SCAN", "C-SCAN", "LOOK", "C-LOOK"];

        let results = {};

        for (let algo of algorithms) {
            const res = await axios.post("http://localhost:5000/schedule", {
                algorithm: algo,
                requests: requests.split(",").map(Number),
                head: Number(head),
            });

            results[algo] = res.data.seek;
        }

        console.log(results);
    };

    const data = {
        labels: result?.sequence.map((_, i) => i),
        datasets: [
            {
                label: "Head Movement",
                data: animatedSequence,
            },
        ],
    };
    const generateRandom = () => {
        let arr = Array.from({ length: 8 }, () =>
            Math.floor(Math.random() * 200)
        );

        setRequests(arr.join(","));
        setHead(Math.floor(Math.random() * 200));
    };

    return (
        <div style={{
            background: dark ? "#121212" : "#fff",
            color: dark ? "#fff" : "#000",
            minHeight: "100vh",
            padding: "30px"
        }}>
            <h1>🚀 DiskSched Pro</h1>

            <input
                placeholder="Requests (e.g. 98,183,37)"
                onChange={(e) => setRequests(e.target.value)}
                style={{ margin: "10px", padding: "10px" }}
            />

            <input
                placeholder="Head Position"
                onChange={(e) => setHead(e.target.value)}
                style={{ margin: "10px", padding: "10px" }}
            />

            <select
                onChange={(e) => setAlgorithm(e.target.value)}
                style={{ margin: "10px", padding: "10px" }}
            >
                <option>FCFS</option>
                <option>SSTF</option>
                <option>SCAN</option>
            </select>

            <button onClick={handleSubmit} style={{ padding: "10px 20px" }}>
                Run Algorithm
            </button>
            <button onClick={compareAll} style={{ padding: "10px 20px", marginLeft: "10px" }}>
                Compare All
            </button>
            <button onClick={generateRandom}>Random Input</button>
            <button onClick={() => setDark(!dark)}>Toggle Theme</button>


            {result && (
                <>
                    <h2>📊 Total Seek Time: {result.seek}</h2>
                    <Line data={data} />
                </>
            )}
        </div>
    );
}

export default App;

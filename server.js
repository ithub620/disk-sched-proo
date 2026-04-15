const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* =============================
   DISK SCHEDULING ALGORITHMS
============================= */

// FCFS
function fcfs(requests, head) {
    let seek = 0;
    let sequence = [];

    requests.forEach(req => {
        seek += Math.abs(head - req);
        head = req;
        sequence.push(req);
    });

    return { sequence, seek };
}
// SSTF
function sstf(requests, head) {
    let req = [...requests];
    let seek = 0;
    let sequence = [];

    while (req.length) {
        let closest = req.reduce((prev, curr) =>
            Math.abs(curr - head) < Math.abs(prev - head) ? curr : prev
        );

        seek += Math.abs(head - closest);
        head = closest;
        sequence.push(closest);

        req.splice(req.indexOf(closest), 1);
    }

    return { sequence, seek };
}
// SCAN
function scan(requests, head, diskSize = 200, direction = "right") {
    let left = requests.filter(r => r < head).sort((a, b) => b - a);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    let seek = 0;
    let sequence = [];

    if (direction === "right") {
        for (let r of right) {
            seek += Math.abs(head - r);
            head = r;
            sequence.push(r);
        }

        // go to end
        seek += Math.abs(head - (diskSize - 1));
        head = diskSize - 1;

        for (let l of left) {
            seek += Math.abs(head - l);
            head = l;
            sequence.push(l);
        }
    } else {
        for (let l of left) {
            seek += Math.abs(head - l);
            head = l;
            sequence.push(l);
        }

        seek += Math.abs(head - 0);
        head = 0;

        for (let r of right) {
            seek += Math.abs(head - r);
            head = r;
            sequence.push(r);
        }
    }

    return { sequence, seek };
}
// C-SCAN
function cscan(requests, head, diskSize = 200) {
    let left = requests.filter(r => r < head).sort((a, b) => a - b);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    let seek = 0;
    let sequence = [];

    for (let r of right) {
        seek += Math.abs(head - r);
        head = r;
        sequence.push(r);
    }

    // jump to start
    seek += Math.abs(head - (diskSize - 1));
    head = 0;
    seek += diskSize - 1;

    for (let l of left) {
        seek += Math.abs(head - l);
        head = l;
        sequence.push(l);
    }

    return { sequence, seek };
}
// LOOK
function look(requests, head) {
    let left = requests.filter(r => r < head).sort((a, b) => b - a);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    let seek = 0;
    let sequence = [];

    for (let r of right) {
        seek += Math.abs(head - r);
        head = r;
        sequence.push(r);
    }

    for (let l of left) {
        seek += Math.abs(head - l);
        head = l;
        sequence.push(l);
    }

    return { sequence, seek };
}
// C-LOOK
function clook(requests, head) {
    let left = requests.filter(r => r < head).sort((a, b) => a - b);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    let seek = 0;
    let sequence = [];

    for (let r of right) {
        seek += Math.abs(head - r);
        head = r;
        sequence.push(r);
    }

    if (left.length) {
        seek += Math.abs(head - left[0]);
        head = left[0];
    }

    for (let l of left) {
        seek += Math.abs(head - l);
        head = l;
        sequence.push(l);
    }

    return { sequence, seek };
}
/* =============================
   API ROUTE
============================= */

app.post("/schedule", (req, res) => {
    const { algorithm, requests, head } = req.body;

    let result;

    if (algorithm === "FCFS") result = fcfs(requests, head);
    else if (algorithm === "SSTF") result = sstf(requests, head);
    else if (algorithm === "SCAN") result = scan(requests, head);

    else if (algorithm === "C-SCAN") result = cscan(requests, head);
    else if (algorithm === "LOOK") result = look(requests, head);
    else if (algorithm === "C-LOOK") result = clook(requests, head);

    else return res.status(400).send("Algorithm not implemented");

    res.json(result);
});
app.listen(5000, () => console.log("Server running on port 5000"));


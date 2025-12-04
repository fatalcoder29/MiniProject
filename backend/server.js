const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Database connection
const db = new sqlite3.Database("./database.db", (err) => {
    if (err) console.error(err);
    console.log("Connected to SQLite database");
});

// Create table if not exists
db.run(`
    CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company TEXT,
        role TEXT,
        applied_date TEXT,
        status TEXT,
        notes TEXT
    )
`);

// GET all jobs
app.get("/api/jobs", (req, res) => {
    db.all("SELECT * FROM jobs", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST add job
app.post("/api/jobs", (req, res) => {
    const { company, role, applied_date, status, notes } = req.body;

    db.run(
        `INSERT INTO jobs (company, role, applied_date, status, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [company, role, applied_date, status, notes],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, company, role, applied_date, status, notes });
        }
    );
});

// PUT update job
app.put("/api/jobs/:id", (req, res) => {
    const id = req.params.id;
    const { company, role, applied_date, status, notes } = req.body;

    db.run(
        `UPDATE jobs
         SET company = ?, role = ?, applied_date = ?, status = ?, notes = ?
         WHERE id = ?`,
        [company, role, applied_date, status, notes, id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Updated" });
        }
    );
});

// DELETE job
app.delete("/api/jobs/:id", (req, res) => {
    const id = req.params.id;

    db.run("DELETE FROM jobs WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

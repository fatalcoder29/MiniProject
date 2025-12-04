const API_URL = "http://localhost:3000/api/jobs";

let allJobs = [];
let editJobId = null;

// Load jobs
async function loadJobs() {
    const res = await fetch(API_URL);
    allJobs = await res.json();
    updateDashboard();
    displayJobs(allJobs);
}

// Dashboard summary
function updateDashboard() {
    document.getElementById("totalCard").innerText = "Total: " + allJobs.length;

    document.querySelector(".applied").innerText = 
        "Applied: " + allJobs.filter(j => j.status === "Applied").length;

    document.querySelector(".interview").innerText = 
        "Interview: " + allJobs.filter(j => j.status === "Interview").length;

    document.querySelector(".offer").innerText = 
        "Offer: " + allJobs.filter(j => j.status === "Offer").length;

    document.querySelector(".rejected").innerText = 
        "Rejected: " + allJobs.filter(j => j.status === "Rejected").length;
}

// Show jobs
function displayJobs(jobs) {
    const search = document.getElementById("search").value.toLowerCase();
    const filter = document.getElementById("filterStatus").value;

    const tbody = document.querySelector("#jobsTable tbody");
    tbody.innerHTML = "";

    jobs
    .filter(j => 
        (j.company.toLowerCase().includes(search) || 
        j.role.toLowerCase().includes(search)) &&
        (filter === "" || j.status === filter)
    )
    .forEach(job => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${job.company}</td>
            <td>${job.role}</td>
            <td>${job.applied_date}</td>
            <td>${job.status}</td>
            <td>${job.notes}</td>
            <td><button class="edit-btn" onclick="openEdit(${job.id})">Edit</button></td>
            <td><button class="delete-btn" onclick="deleteJob(${job.id})">Delete</button></td>
        `;

        tbody.appendChild(tr);
    });
}

// Add job
document.getElementById("jobForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const job = {
        company: company.value,
        role: role.value,
        applied_date: applied_date.value,
        status: status.value,
        notes: notes.value
    };

    await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job)
    });

    e.target.reset();
    loadJobs();
});

// Open edit popup
function openEdit(id) {
    const job = allJobs.find(j => j.id === id);
    editJobId = id;

    document.getElementById("editStatus").value = job.status;
    document.getElementById("editNotes").value = job.notes;

    document.getElementById("editModal").style.display = "block";
}

function closeModal() {
    document.getElementById("editModal").style.display = "none";
}

// Save edit
async function saveEdit() {
    const updated = {
        ...allJobs.find(j => j.id === editJobId),
        status: document.getElementById("editStatus").value,
        notes: document.getElementById("editNotes").value
    };

    await fetch(`${API_URL}/${editJobId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
    });

    closeModal();
    loadJobs();
}

// Delete job
async function deleteJob(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadJobs();
}

document.getElementById("search").addEventListener("input", () => displayJobs(allJobs));
document.getElementById("filterStatus").addEventListener("change", () => displayJobs(allJobs));

loadJobs();

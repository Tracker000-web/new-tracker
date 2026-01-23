/* 1. ELEMENTS & DATA INITIALIZATION */
const menuBtn = document.getElementById("menuBtn");
const sideMenu = document.getElementById("sideMenu");
const overlay = document.getElementById("overlay");
const managerList = document.getElementById("managerList");
const managerSearch = document.getElementById("managerSearch");
const addManagerBtn = document.getElementById("addManagerBtn");
const sheetContainer = document.getElementById("sheetContainer");
const sheetTitle = document.getElementById("sheetTitle");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");
const notifyToggle = document.getElementById("notifyToggle");

const spreadsheetTemplate = ["Phone numbers", "Task", "Status", "Remarks"];

// Load Data from LocalStorage
let managers = JSON.parse(localStorage.getItem("managerData")) || [
    { id: 1, name: "Manager A", rows: [["2026-01-10", "Inventory", "Completed", "OK"]], notes: [""], timestamps: [[]], logs: [] },
    { id: 2, name: "Manager B", rows: [["2026-01-09", "Sales", "Pending", "N/A"]], notes: [""], timestamps: [[]], logs: [] },
];

let settings = JSON.parse(localStorage.getItem("dashboardSettings")) || {
    theme: "dark", 
    notifications: true,
    sideMenu: "left"
};

let currentActiveManager = null;

/* 2. CORE UTILITY FUNCTIONS */
function saveData() { localStorage.setItem("managerData", JSON.stringify(managers)); }
function saveSettings() { localStorage.setItem("dashboardSettings", JSON.stringify(settings)); }

function updateFavicon(color) {
    const favicon = document.getElementById('favicon');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect x='3' y='3' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='14' y='3' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='14' y='14' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='3' y='14' width='7' height='7' fill='${encodeURIComponent(color)}'></rect></svg>`;
    favicon.href = `data:image/svg+xml,${svg}`;
}

function applySettings() {
    document.body.className = `theme-${settings.theme}`;
    notifyToggle.checked = settings.notifications;
    sideMenu.classList.toggle("right", settings.sideMenu === "right");

    if (settings.theme === 'light' || settings.theme === 'reader') {
        updateFavicon('#000000'); 
    } else {
        updateFavicon('#FFFFFF'); 
    }
}

/* 3. SPREADSHEET & MANAGER LOGIC */

function loadSpreadsheet(manager) {
    if (!manager) return;
    
    currentActiveManager = manager; 
    localStorage.setItem("activeManagerId", manager.id); // Save ID for refresh persistence
    
    sheetTitle.textContent = `${manager.name} — Activity Log`;
    sheetContainer.innerHTML = "";
    
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    [...spreadsheetTemplate, "Notes"].forEach(text => {
        const th = document.createElement("th");
        th.textContent = text;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    manager.rows.forEach((row, rowIndex) => {
        const tr = document.createElement("tr");

        row.forEach((cell, colIndex) => {
            const td = document.createElement("td");
            td.textContent = cell;
            td.contentEditable = true;
            
            const ts = (manager.timestamps[rowIndex] && manager.timestamps[rowIndex][colIndex]) || "No edits";
            td.title = `Last updated: ${ts}`;

            td.onblur = () => {
                if (td.textContent !== row[colIndex]) {
                    const oldVal = row[colIndex];
                    row[colIndex] = td.textContent;
                    const now = new Date().toLocaleString();
                    
                    if (!manager.timestamps[rowIndex]) manager.timestamps[rowIndex] = [];
                    manager.timestamps[rowIndex][colIndex] = now;
                    
                    manager.logs.push({ col: spreadsheetTemplate[colIndex], from: oldVal, to: td.textContent, time: now });
                    td.title = `Last updated: ${now}`;
                    saveData();
                }
            };
            tr.appendChild(td);
        });

        const nTd = document.createElement("td");
        nTd.contentEditable = true;
        nTd.textContent = manager.notes[rowIndex] || "";
        nTd.onblur = () => { 
            manager.notes[rowIndex] = nTd.textContent; 
            saveData(); 
        };
        tr.appendChild(nTd);
        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    sheetContainer.appendChild(table);
}

function renderManagers(filter = "") {
    managerList.innerHTML = "";
    
    managers.filter(m => m.name.toLowerCase().includes(filter.toLowerCase()))
      .forEach(m => {
        const div = document.createElement("div");
        div.className = "manager-item";
        div.style.display = "flex";
        div.style.justifyContent = "space-between";
        div.style.alignItems = "center";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = m.name;
        nameSpan.style.flexGrow = "1";
        nameSpan.style.color = "white"; 
        nameSpan.onclick = () => { loadSpreadsheet(m); overlay.click(); };

        const actions = document.createElement("div");

        const editBtn = document.createElement("button");
        editBtn.textContent = "✎";
        editBtn.className = "action-btn";
        editBtn.onclick = (e) => {
            e.stopPropagation();
            const newName = prompt("Rename manager:", m.name);
            if (newName && newName.trim() !== "") {
                m.name = newName.trim();
                saveData();
                renderManagers(managerSearch.value);
                if(currentActiveManager && currentActiveManager.id === m.id) {
                    sheetTitle.textContent = `${m.name} — Activity Log`;
                }
            }
        };

        const delBtn = document.createElement("button");
        delBtn.textContent = "✕";
        delBtn.className = "action-btn delete";
        delBtn.onclick = (e) => {
            e.stopPropagation();
            if (confirm(`Are you sure you want to delete ${m.name}?`)) {
                managers = managers.filter(item => item.id !== m.id);
                saveData();
                renderManagers(managerSearch.value);
                if (currentActiveManager && currentActiveManager.id === m.id) {
                    location.reload(); // Refresh to clear deleted view
                }
            }
        };

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        div.appendChild(nameSpan);
        div.appendChild(actions);
        managerList.appendChild(div);
      });
}

function createNewManager() {
    const newId = Date.now(); // Use timestamp for unique ID
    const newManager = {
        id: newId,
        name: "New Manager", 
        rows: [["", "", "Pending", ""]],
        notes: [""],
        timestamps: [[]],
        logs: []
    };

    managers.push(newManager);
    saveData();
    renderManagers();
    loadSpreadsheet(newManager);
}

/* 4. CONSOLIDATED INITIALIZATION & EVENT LISTENERS */

document.addEventListener("DOMContentLoaded", () => {
    applySettings();
    renderManagers();
    
    // Recovery Logic: Try to find last viewed manager
    const lastId = localStorage.getItem("activeManagerId");
    const lastManager = managers.find(m => m.id == lastId);

    if (lastManager) {
        loadSpreadsheet(lastManager);
    } else if (managers.length > 0) {
        loadSpreadsheet(managers[0]);
    }
});

/* UI EVENT LISTENERS */
addManagerBtn.onclick = () => createNewManager();

document.getElementById("addRowBtn").onclick = () => {
    if (!currentActiveManager) {
        alert("Please select a manager first!");
        return;
    }
    currentActiveManager.rows.push(["", "", "", ""]); 
    currentActiveManager.notes.push("");
    currentActiveManager.timestamps.push([]);
    saveData();
    loadSpreadsheet(currentActiveManager);
};

menuBtn.onclick = () => { 
    sideMenu.classList.add("open");
    overlay.classList.add("active");
    menuBtn.style.display = "none";
};

overlay.onclick = () => {
    sideMenu.classList.remove("open");
    overlay.classList.remove("active");
    menuBtn.style.display = "block";
};

managerSearch.oninput = () => renderManagers(managerSearch.value);

settingsBtn.onclick = () => {
    settingsPanel.style.display = settingsPanel.style.display === "block" ? "none" : "block";
};

document.querySelectorAll(".themeBtn").forEach(btn => {
    btn.onclick = () => { 
        settings.theme = btn.dataset.theme; 
        applySettings(); 
        saveSettings(); 
    };
});

let deferredPrompt;
const installBtn = document.getElementById('installBtn');

// Check if the app is already being viewed in 'Standalone' (App) mode
if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log('User is already using the installed app.');
    if (installBtn) installBtn.style.display = 'none';
}
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Only try to show/setup the button if it actually exists in your HTML
    if (installBtn) {
        installBtn.style.display = 'block';

        installBtn.onclick = () => {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('App installed');
                }
                deferredPrompt = null;
                installBtn.style.display = 'none';
            });
        };
    }
});


fetch("http://localhost:5000/api/me")
  .then(res => res.json())
  .then(user => {
    if (user.role !== "admin") {
      document.querySelectorAll(".admin-only")
        .forEach(el => el.style.display = "none");
    }
});


fetch("/api/save-cell", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Role": currentUser.role
  },
  body: JSON.stringify({
    manager_id: 3,
    row: 4,
    col: 2,
    value: "Updated"
  })
});

  
document.getElementById("menuLeftBtn").onclick = () => { settings.sideMenu = "left"; applySettings(); saveSettings(); };
document.getElementById("menuRightBtn").onclick = () => { settings.sideMenu = "right"; applySettings(); saveSettings(); };
notifyToggle.onchange = () => { settings.notifications = notifyToggle.checked; saveSettings(); };
/* 1. ELEMENTS & DATA INITIALIZATION */
document.body.style.backgroundImage = "none";

// UI Containers
const login = document.querySelector(".login-container");
const loginForm = document.getElementById('login-form');
const app = document.getElementById("app");

// Form Inputs & Toggles
const password = document.querySelector('#password');
const togglePassword = document.querySelector('#togglePassword');
const emailInput = document.getElementById('email');

// Sidebar & Settings UI
const menuBtn = document.getElementById("menuBtn");
const sideMenu = document.getElementById("sideMenu");
const overlay = document.getElementById("overlay");
const settingsBtn = document.getElementById("settingsBtn");
const settingsPanel = document.getElementById("settingsPanel");

const managerList = document.getElementById("managerList");
const managerSearch = document.getElementById("managerSearch");
const addManagerBtn = document.getElementById("addManagerBtn");
const sheetContainer = document.getElementById("sheetContainer");
const sheetTitle = document.getElementById("sheetTitle");
const notifyToggle = document.getElementById("notifyToggle");
const settingsOverlay = document.getElementById("settingsOverlay");
const closeSettings = document.getElementById("closeSettings");
const backgrounds = [  "url('img/bg1.jpg')",
  "url('img/bg2.jpg')",
  "url('img/bg3.jpg')",
  "url('img/bg4.jpg')"
];
let isLoggedIn = false;   // ✅ track login state

const spreadsheetTemplate = ["Phone numbers", "Task", "Status", "Remarks"];

async function loadUsers() {
    try {
        // Change from 3000 to 5000
        const response = await fetch('http://127.0.0.1:5000/users'); 
        const users = await response.json();
        console.log("Data from Backend:", users);
    } catch (error) {
        console.error("Error connecting to backend:", error);
    }
}

async function addUserToDatabase(name, email) {
    const userData = { username: name, email: email };
    try {
        // Change from 3000 to 5000
        const response = await fetch('http://127.0.0.1:5000/add-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        const result = await response.json();
        console.log("Success:", result.message);
        loadUsers(); 
    } catch (error) {
        console.error("Error saving to Backend:", error);
    }
}

loadUsers();
// ... keep the rest of your UI logic below ...


// Load Data from LocalStorage
let managers = JSON.parse(localStorage.getItem("managerData")) || [
    { 
        id: 1, 
        name: "Manager A", 
        rows: [["2026-01-10", "Inventory", "Completed", "OK"]],
        widths: [],
        notes: [""], 
        timestamps: [[]], 
        logs: [] 
    },
    {   id: 2,
        name: "Manager B", 
        rows: [["2026-01-09", "Sales", "Pending", "N/A"]],
        widths: [],
        notes: [""], 
        timestamps: [[]], 
        logs: [] 
    },
];

let settings = JSON.parse(localStorage.getItem("dashboardSettings")) || {
    theme: "dark", 
    notifications: true,
    sideMenu: "left",
    bgImage: "none",
};

let currentActiveManager = null;

/* 2. CORE UTILITY FUNCTIONS */

// LOG IN FORM HANDLING
function setRandomBackground() {
  const randomBg = backgrounds[Math.floor(Math.random() * backgrounds.length)];
  document.body.style.backgroundImage = randomBg;
}

// 1. Column Naming Logic (A, B... Z, AA)
function getColumnLabel(index) {
    let label = "";
    while (index >= 0) {
        label = String.fromCharCode((index % 26) + 65) + label;
        index = Math.floor(index / 26) - 1;
    }
    return label;
}

// 2. Stretching/Resizing Logic
function initResizer(th, resizer) {
    let startX, startWidth;

    resizer.addEventListener('mousedown', (e) => {
        startX = e.pageX;
        startWidth = th.offsetWidth;
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
        resizer.classList.add('resizing');
    });

    function mouseMoveHandler(e) {
        const width = startWidth + (e.pageX - startX);
        if (width > 60) { 
            th.style.width = `${width}px`;
        }
    }

    function mouseUpHandler() {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        resizer.classList.remove('resizing');
        if (currentActiveManager) {
        // Find which column index this is
        const colIndex = Array.from(th.parentNode.children).indexOf(th);
        
        // Ensure the widths array exists
        if (!currentActiveManager.widths) currentActiveManager.widths = [];
        // Save the current pixel width
        currentActiveManager.widths[colIndex] = th.style.width || `${th.offsetWidth}px`;
        saveData(); // Save to localStorage
    } 
}}

function saveData() { localStorage.setItem("managerData", JSON.stringify(managers)); }
function saveSettings() { localStorage.setItem("dashboardSettings", JSON.stringify(settings)); }

function updateFavicon(color) {
    const favicon = document.getElementById('favicon');
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect x='3' y='3' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='14' y='3' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='14' y='14' width='7' height='7' fill='${encodeURIComponent(color)}'></rect><rect x='3' y='14' width='7' height='7' fill='${encodeURIComponent(color)}'></rect></svg>`;
    favicon.href = `data:image/svg+xml,${svg}`;
}

function applySettings() {
    // 1. Apply Theme and UI State
    document.body.className = `theme-${settings.theme}`;
    notifyToggle.checked = settings.notifications;
    sideMenu.classList.toggle("right", settings.sideMenu === "right");

    // 2. Update Favicon Color based on Theme
    if (settings.theme === 'light' || settings.theme === 'reader') {
        updateFavicon('#000000'); 
    } else {
        updateFavicon('#FFFFFF'); 
    }

    // 3. Apply Background Image Logic
    if (isLoggedIn && settings.bgImage && settings.bgImage !== "none") {

    const bgValue = settings.bgImage.includes('url') 
        ? settings.bgImage 
        : `url('${settings.bgImage}')`;

    document.body.style.backgroundImage = bgValue;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";

} else {

    document.body.style.backgroundImage = "none";
    document.body.style.backgroundColor = 
        (settings.theme === 'dark') ? "#121212" : "#f4f7f6";
}}


function getColumnLabel(index) {
    let label = "";
    while (index >= 0) {
        label = String.fromCharCode((index % 26) + 65) + label;
        index = Math.floor(index / 26) - 1;
    }
    return label;
}

function getColumnLabel(index) {
    let label = "";
    while (index >= 0) {
        label = String.fromCharCode((index % 26) + 65) + label;
        index = Math.floor(index / 26) - 1;
    }
    return label;
}

function initResizer(th, resizer) {
    let startX, startWidth;

    resizer.addEventListener('mousedown', (e) => {
        startX = e.pageX;
        startWidth = th.offsetWidth;
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
        resizer.classList.add('resizing');
    });

    function mouseMoveHandler(e) {
        const width = startWidth + (e.pageX - startX);
        if (width > 60) { 
            th.style.width = `${width}px`;
        }
    }

    function mouseUpHandler() {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        resizer.classList.remove('resizing');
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
    const totalCols = manager.rows[0] ? manager.rows[0].length : 4;

    for (let i = 0; i < totalCols; i++) {
    const th = document.createElement("th");
    th.textContent = getColumnLabel(i); // This creates A, B, C...

    // Apply saved widths if available
    if (manager.widths && manager.widths[i]) {
        th.style.width = manager.widths[i];
    }

    // Create the resizer "handle"
    const resizer = document.createElement("div");
    resizer.classList.add("resizer");
    th.appendChild(resizer);
    
    headerRow.appendChild(th);
    initResizer(th, resizer); // Makes it stretchable
    }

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
                    const cleanText = td.innerText.trim(); 
                    if (cleanText !== row[colIndex]) {
                        const oldVal = row[colIndex];

                        row[colIndex] = cleanText;
                        const now = new Date().toLocaleString();

                        if (!manager.timestamps[rowIndex]) manager.timestamps[rowIndex] = [];
                        manager.timestamps[rowIndex][colIndex] = now;
                    
                        manager.logs.push({
                            col: spreadsheetTemplate[colIndex],
                            from: oldVal,
                            to: td.textContent,
                            time: now
                        });
                        
                        td.title = `Last updated: ${now}`;
                        saveData();
                    }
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

togglePassword.addEventListener('click', function () {
    // 1. Toggle the input type
    const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
    password.setAttribute('type', type);
    
    // 2. Toggle the icon class
    // This removes bx-eye and adds bx-show (or vice versa)
    this.classList.toggle('bx-eye');
    this.classList.toggle('bx-hide'); 
});


document.addEventListener("DOMContentLoaded", () => {
    isLoggedIn = false;                          // ✅ force logged out
    document.body.style.backgroundImage = "none";
    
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

document.querySelectorAll(".bgBtn").forEach(btn => {
    btn.onclick = () => { 
        settings.bgImage = btn.dataset.bg; 
        applySettings(); 
        saveSettings(); 
    };
});

/* UI EVENT LISTENERS */
addManagerBtn.onclick = () => createNewManager();

document.getElementById("addColBtn").onclick = () => {
    if (!currentActiveManager) {
        alert("Please select a manager first!");
        return;
    }

    // Add a new empty cell to every existing row in the manager's data
    currentActiveManager.rows.forEach(row => {
        row.push(""); 
    });

    // Also add an empty timestamp slot for the new column
    currentActiveManager.timestamps.forEach(tsRow => {
        tsRow.push("");
    });

    saveData();
    loadSpreadsheet(currentActiveManager); 
};

// Update Add Row Button to match current column count
document.getElementById("addRowBtn").onclick = () => {
    if (!currentActiveManager) {
        alert("Please select a manager first!");
        return;
    }
    
    // Determine how many columns the new row needs
    const numCols = currentActiveManager.rows[0].length;
    const newRow = new Array(numCols).fill("");
    
    currentActiveManager.rows.push(newRow); 
    currentActiveManager.notes.push("");
    currentActiveManager.timestamps.push(new Array(numCols).fill(""));
    
    saveData();
    loadSpreadsheet(currentActiveManager);
};

loginForm.addEventListener('submit', function(e) {
    e.preventDefault(); // This stops the page from refreshing
    const userEmail = emailInput.value;
    const userPass = password.value;
    
    login.style.display = "none";
    app.style.display = "block";
    isLoggedIn = true;  // ✅ set logged in state 
    applySettings();   // Re-apply settings to show background if set     

    // This is where you'd normally send data to a database
    console.log("Form Submitted!");
    console.log("Email:", email);
    console.log("Password:", password);

    alert("Check your browser console (F12) to see the captured data!");
    addUserToDatabase(userEmail, userPass); // Save to MySQL
    
    loginForm.reset(); // Clear the form});
});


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

const toggleSettings = (show) => {
    const displayStyle = show ? "block" : "none";
    settingsPanel.style.display = displayStyle;
    settingsOverlay.style.display = displayStyle;
    
    // Auto-close sidebar when settings open for a cleaner look
    if (show) {
        sideMenu.classList.remove("open");
        overlay.classList.remove("active");
        menuBtn.style.display = "block";
    }
};

// Open settings modal
settingsBtn.onclick = () => toggleSettings(true);

// Close settings modal (when clicking Close button or clicking the dark background)
closeSettings.onclick = () => toggleSettings(false);
settingsOverlay.onclick = () => toggleSettings(false);

// Close settings modal with 'Escape' key for better UX
window.addEventListener('keydown', (e) => {
    if (e.key === "Escape") toggleSettings(false);
});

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

function initResizer(th, resizer) {
    let startX, startWidth;

    resizer.addEventListener('mousedown', (e) => {
        startX = e.pageX;
        startWidth = th.offsetWidth;
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
        resizer.classList.add('resizing');
    });

    function mouseMoveHandler(e) {
        const width = startWidth + (e.pageX - startX);
        if (width > 50) { // Minimum width
            th.style.width = `${width}px`;
        }
    }

    function mouseUpHandler() {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        resizer.classList.remove('resizing');
    }
}

document.getElementById("addColBtn").onclick = () => {
    if (!currentActiveManager) {
        alert("Please select a manager first!");
        return;
    }

    // Add a new empty cell to every existing row
    currentActiveManager.rows.forEach(row => {
        row.push(""); 
    });

    saveData();
    loadSpreadsheet(currentActiveManager); // Refresh table to show new column
};

console.log("Hello")


let currentUser = null; // 1. Define this at the top of your script

fetch("http://localhost:5000/api/me")
  .then(res => res.json())
  .then(user => {
    currentUser = user; // 2. Save the data here
    
    if (currentUser.role !== "admin") {
      document.querySelectorAll(".admin-only")
        .forEach(el => el.style.display = "none");
    }
});


fetch("http://localhost:5000/api/save-cell", {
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
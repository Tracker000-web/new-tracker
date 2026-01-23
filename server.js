const mysql = require('mysql2');
const express = require('express');
const cors = require('cors'); // Install this to prevent browser blocks
const app = express();

app.use(cors());
app.use(express.json());

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Benito1997!', // Replace with your MySQL password
  database: 'my_app_db'
});

// Route to get users from MySQL
app.get('/users', (req, res) => {
  connection.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});


app.post('/add-user', (req, res) => {
    const { username, email } = req.body;
    const sql = "INSERT INTO users (username, email) VALUES (?, ?)";
    
    db.query(sql, [username, email], (err, result) => {
        if (err) return res.status(500).json(err);
        return res.json({ message: "User added successfully!", id: result.insertId });
    });
});

document.getElementById("addColBtn").onclick = () => {
    if (!currentActiveManager) return;
    
    // Add an empty string to every row in the current manager
    currentActiveManager.rows.forEach(row => row.push(""));
    
    saveData();
    loadSpreadsheet(currentActiveManager);
};

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));
const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./emails.db");

// Initialize tables
db.serialize(() => {
    // Email storage
    db.run(`
      CREATE TABLE IF NOT EXISTS emails (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  
    // Admin login (default user: admin / password: secret)
    db.run(`
      CREATE TABLE IF NOT EXISTS admin (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
      )
    `);

     // Insert default admin if not exists
  db.get("SELECT * FROM admin WHERE username = ?", ["admin"], (err, row) => {
    if (!row) {
      const bcrypt = require("bcryptjs");
      const hashedPassword = bcrypt.hashSync("BBabe75c", 10);
      db.run("INSERT INTO admin (username, password) VALUES (?, ?)", [
        "admin",
        hashedPassword,
      ]);
    }
  });
});




module.exports = db;
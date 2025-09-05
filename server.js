const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const db = require("./db");

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Session setup
app.use(
  session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: false,
  })
);

// NEEDED TO SERVE LOCAL STYLES
app.use(express.static('./'));

// Middleware to check admin login
function requireLogin(req, res, next) {
  if (!req.session.admin) return res.redirect("/login");
  next();
}

// Home (email collection form)
app.get("/", (req, res) => {
  res.render("index", { message: null });
});



app.post("/subscribe", (req, res) => {
  const { email } = req.body;
  db.run("INSERT INTO emails (email) VALUES (?)", [email], (err) => {
    if (err) {
      return res.render("index", { message: "❌ Email already exists!" });
    }
    res.render("index", { message: "✅ Email subscribed successfully!" });
  });
});

// Admin login
app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM admin WHERE username = ?", [username], (err, row) => {
    if (!row) return res.render("login", { error: "Invalid credentials" });
    if (!bcrypt.compareSync(password, row.password)) {
      return res.render("login", { error: "Invalid credentials" });
    }
    req.session.admin = row.username;
    res.redirect("/dashboard");
  });
});

// Dashboard (email overview)
// Dashboard (email overview)
app.get("/dashboard", requireLogin, (req, res) => {
    db.all("SELECT * FROM emails ORDER BY created_at DESC", (err, rows) => {
      res.render("dashboard", { emails: rows, admin: req.session.admin });
    });
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

// Edit email form
app.get("/edit/:id", requireLogin, (req, res) => {
    db.get("SELECT * FROM emails WHERE id = ?", [req.params.id], (err, row) => {
      if (!row) return res.redirect("/dashboard");
      res.render("edit", { email: row });
    });
  });
  
  // Handle email update
  app.post("/edit/:id", requireLogin, (req, res) => {
    const { email } = req.body;
    db.run("UPDATE emails SET email = ? WHERE id = ?", [email, req.params.id], (err) => {
      if (err) {
        return res.send("❌ Error updating email (maybe duplicate?)");
      }
      res.redirect("/dashboard");
    });
  });
  
  // Delete email
  app.get("/delete/:id", requireLogin, (req, res) => {
    db.run("DELETE FROM emails WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.send("❌ Error deleting email");
      res.redirect("/dashboard");
    });
  });

  // about page
app.get("/about", (req, res) => {
    //res.render("login", { error: null });
    res.render('about');
  });

// needed for production hosting - if run locally port will dedault to 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
});
const express = require("express");
const initDb = require("./db/initDb");
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();

const routes = require("./routes");

const app = express();
const port = 3000;

// Middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Centralized routes
app.use(routes);

// Catch-all route to serve the frontend application
app.get("*", (req, res) => {
    res.sendFile("index.html", { root: path.join(__dirname, "public") });
});

initDb();

// Start server
app.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});

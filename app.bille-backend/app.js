import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import bodyParser from "body-parser";
import routes from "./routes/index.js";
import initDb from "./db/initDb.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use(routes);

// Catch-all
app.get("*", (req, res) => {
    res.sendFile("index.html", { root: path.join(__dirname, "public") });
});

initDb();

app.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});

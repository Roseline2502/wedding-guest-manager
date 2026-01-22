import express from "express";
import mysql from "mysql2/promise";
import QRCode from "qrcode";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files (CSS, images, etc.)
app.use(express.static("public"));
app.set("view engine", "ejs");

// ✅ Connexion MySQL (pool)
const db = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "wedding_guest_manager",
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10,
});

// Utilitaire: base URL (dev/prod)
function getBaseUrl() {
    return process.env.BASE_URL || `http://localhost:${PORT}`;
}

// 🏠 Page d’accueil
app.get("/", async (req, res) => {
    try {
        const [guests] = await db.query("SELECT * FROM guests ORDER BY id DESC");
        res.render("index", { guests });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur (DB).");
    }
});

// ✅ QR dynamique (PNG généré à la demande)
// Exemple: <img src="/qr/<%= g.qr_code %>.png">
app.get("/qr/:token.png", async (req, res) => {
    try {
        const token = req.params.token;
        const url = `${getBaseUrl()}/confirm?id=${token}`;

        res.type("png");
        const pngBuffer = await QRCode.toBuffer(url);
        res.send(pngBuffer);
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur génération QR.");
    }
});

// ✉️ Ajouter invité + générer token (on ne sauvegarde PAS le PNG)
app.post("/generate", async (req, res) => {
    try {
        const fullname = (req.body.fullname || "").trim();
        const email = (req.body.email || "").trim();

        if (!fullname || !email) {
            return res.status(400).send("Nom et email requis.");
        }

        // ✅ token solide
        const qrId = crypto.randomBytes(16).toString("hex");

        await db.query(
            "INSERT INTO guests (fullname, email, qr_code, status) VALUES (?, ?, ?, ?)",
            [fullname, email, qrId, "pending"]
        );

        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur lors de l'ajout de l'invité.");
    }
});

// ✅ Page de confirmation (accessible via QR)
app.get("/confirm", async (req, res) => {
    try {
        const { id } = req.query;
        if (!id) return res.send("Invitation non valide");

        const [rows] = await db.query("SELECT * FROM guests WHERE qr_code = ?", [id]);
        if (!rows.length) return res.send("Invitation non valide");

        res.render("confirm", { guest: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur (confirm).");
    }
});

// 🔘 Traitement confirmation
app.post("/confirm", async (req, res) => {
    try {
        const { id, response } = req.body;

        // petite validation des statuts acceptés
        const allowed = new Set(["accepted", "declined", "manual", "pending"]);
        if (!id || !response || !allowed.has(response)) {
            return res.status(400).send("Requête invalide.");
        }

        await db.query("UPDATE guests SET status = ? WHERE qr_code = ?", [response, id]);
        res.send("Merci ! Votre réponse a été enregistrée.");
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur (update).");
    }
});

// 🔒 Protection admin (simple)
function protectAdmin(req, res, next) {
    const key = req.query.key; // /admin?key=...
    if (!key || key !== process.env.ADMIN_KEY) {
        return res.status(401).send("Accès refusé");
    }
    next();
}

// 🔒 Page admin
app.get("/admin", protectAdmin, async (req, res) => {
    try {
        const [guests] = await db.query("SELECT * FROM guests ORDER BY id DESC");
        res.render("admin", { guests });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur (admin).");
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running on ${getBaseUrl()}`);
});

import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { initDb, User, Profil } from "./db.js";

const production = process.env.NODE_ENV === "production";
const SECRET = process.env.JWT_SECRET || (production ? "" : "secret-de-dev-a-changer");
if (production && SECRET.length < 32) {
  throw new Error("En production, définis JWT_SECRET avec une valeur aléatoire d au moins 32 caractères.");
}
if (production && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)) {
  throw new Error("En production, définis ADMIN_EMAIL et ADMIN_PASSWORD.");
}
const app = express();
const webOrigins = (process.env.WEB_ORIGIN || "").split(",").map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin: webOrigins.length ? webOrigins : !production }));
app.use(express.json({ limit: "8mb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

const h = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const token = (u) => jwt.sign({ id: u.id }, SECRET, { expiresIn: "7d" });
const resume = (p) => ({ id: p.id, nom: p.nom, metier: p.metier, quartier: p.quartier, competences: p.competences, certifie: p.statut === "certifie", photo: photoUrl(p) });
const VISIBLES = ["publie", "certifie", "a_revoir"];
const photoUrl = (p) => (p.photo ? `/api/photos/${p.id}?v=${new Date(p.updatedAt).getTime()}` : "");
const imageOk = (v, max) => typeof v === "string" && v.length < max && /^data:image\/(jpeg|png|webp);base64,/.test(v);
const txt = (v, max) => String(v ?? "").trim().slice(0, max);

async function auth(req, res, next) {
  try {
    const { id } = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), SECRET);
    req.user = await User.findByPk(id, { include: Profil });
    if (!req.user) throw new Error();
    next();
  } catch {
    res.status(401).json({ message: "Connexion requise" });
  }
}
const admin = (req, res, next) =>
  req.user.role === "admin" ? next() : res.status(403).json({ message: "Réservé à l'administrateur" });

// ----- Authentification -----
app.post("/api/auth/register", h(async (req, res) => {
  const { nom, email, password } = req.body || {};
  if (!nom?.trim() || !email?.includes("@") || (password || "").length < 6)
    return res.status(400).json({ message: "Renseigne ton nom, un email valide et un mot de passe de 6 caractères minimum." });
  const mail = email.toLowerCase().trim();
  if (await User.findOne({ where: { email: mail } }))
    return res.status(409).json({ message: "Un compte existe déjà avec cet email." });
  const user = await User.create({ email: mail, hash: await bcrypt.hash(password, 10) });
  const profil = await Profil.create({ nom: txt(nom, 80), UserId: user.id });
  res.status(201).json({ token: token(user), nom: profil.nom, role: user.role });
}));

app.post("/api/auth/login", h(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ where: { email: String(email || "").toLowerCase().trim() }, include: Profil });
  if (!user || !(await bcrypt.compare(password || "", user.hash)))
    return res.status(401).json({ message: "Email ou mot de passe incorrect." });
  res.json({ token: token(user), nom: user.Profil.nom, role: user.role });
}));

// ----- Mon profil -----
app.get("/api/moi", auth, (req, res) => res.json(req.user.Profil));

app.put("/api/moi", auth, h(async (req, res) => {
  const b = req.body || {};
  const p = req.user.Profil;
  const instantane = () => JSON.stringify([p.nom, p.metier, p.quartier, p.bio, p.whatsapp, p.competences, p.experiences, p.photo || "", p.realisations || []]);
  const avant = instantane();
  p.nom = txt(b.nom, 80) || p.nom;
  p.metier = txt(b.metier, 80);
  p.quartier = txt(b.quartier, 60);
  p.bio = txt(b.bio, 500);
  p.whatsapp = txt(b.whatsapp, 20).replace(/\D/g, "");
  p.competences = (Array.isArray(b.competences) ? b.competences : []).map((c) => txt(c, 40)).filter(Boolean).slice(0, 15);
  p.experiences = (Array.isArray(b.experiences) ? b.experiences : [])
    .map((e) => ({ poste: txt(e.poste, 80), lieu: txt(e.lieu, 80), periode: txt(e.periode, 40) }))
    .filter((e) => e.poste).slice(0, 10);
  if (typeof b.photo === "string") p.photo = b.photo === "" ? "" : imageOk(b.photo, 700000) ? b.photo : p.photo;
  p.realisations = (Array.isArray(b.realisations) ? b.realisations : [])
    .map((r) => ({
      titre: txt(r.titre, 80),
      description: txt(r.description, 300),
      lien: /^https?:\/\//i.test(txt(r.lien, 200)) ? txt(r.lien, 200) : "",
      image: imageOk(r.image, 450000) ? r.image : ""
    }))
    .filter((r) => r.titre).slice(0, 6);
  // Les modifications sont visibles tout de suite. Si le profil était certifié, la certification est à revalider.
  if (p.statut !== "masque") {
    if (!p.metier) p.statut = "brouillon";
    else if (p.statut === "certifie" && instantane() !== avant) p.statut = "a_revoir";
    else if (p.statut === "brouillon") p.statut = "publie";
  }
  await p.save();
  res.json(p);
}));

// ----- Public : profils validés uniquement -----
app.get("/api/profils", h(async (req, res) => {
  const q = String(req.query.q || "").toLowerCase().trim();
  const tous = await Profil.findAll({ where: { statut: VISIBLES }, order: [["id", "ASC"]] });
  res.json(tous
    .filter((p) => !q || [p.nom, p.metier, p.quartier, ...p.competences].some((t) => t.toLowerCase().includes(q)))
    .map(resume));
}));

app.get("/api/profils/:id", h(async (req, res) => {
  const p = await Profil.findOne({ where: { id: Number(req.params.id) || 0, statut: VISIBLES } });
  if (!p) return res.status(404).json({ message: "Profil introuvable" });
  res.json({
    id: p.id, nom: p.nom, metier: p.metier, quartier: p.quartier, bio: p.bio, whatsapp: p.whatsapp,
    competences: p.competences, experiences: p.experiences, realisations: p.realisations || [],
    photo: photoUrl(p), certifie: p.statut === "certifie"
  });
}));

app.get("/api/photos/:id", h(async (req, res) => {
  const p = await Profil.findOne({ where: { id: Number(req.params.id) || 0, statut: VISIBLES } });
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s.exec(p?.photo || "");
  if (!m) return res.status(404).end();
  res.set("Content-Type", m[1]);
  res.set("Cache-Control", "public, max-age=604800, immutable");
  res.send(Buffer.from(m[2], "base64"));
}));

// ----- Administration -----
app.get("/api/admin/profils", auth, admin, h(async (req, res) => {
  const liste = await Profil.findAll({ where: { statut: [...VISIBLES, "masque"] }, include: User, order: [["updatedAt", "DESC"]] });
  res.json(liste.map((p) => ({ ...resume(p), statut: p.statut, bio: p.bio, whatsapp: p.whatsapp, experiences: p.experiences, email: p.User?.email || "",
    complet: Boolean(p.metier && p.bio && p.whatsapp && p.competences.length) })));
}));

app.patch("/api/admin/profils/:id", auth, admin, h(async (req, res) => {
  const { statut } = req.body || {};
  if (!["certifie", "publie", "masque"].includes(statut)) return res.status(400).json({ message: "Statut invalide" });
  const p = await Profil.findByPk(Number(req.params.id) || 0);
  if (!p) return res.status(404).json({ message: "Profil introuvable" });
  p.statut = statut;
  await p.save();
  res.json({ id: p.id, statut: p.statut });
}));

app.post("/api/admin/certifier", auth, admin, h(async (req, res) => {
  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter(Boolean);
  const [n] = await Profil.update({ statut: "certifie" }, { where: { id: ids, statut: ["publie", "a_revoir"] } });
  res.json({ certifies: n });
}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Erreur du serveur" });
});

const PORT = process.env.PORT || 3001;
initDb().then(() => app.listen(PORT, () => console.log(`API prête sur http://localhost:${PORT}`)));

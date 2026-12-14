import "dotenv/config";
import fs from "fs";
import { fileURLToPath } from "url";
import { Sequelize, DataTypes as T } from "sequelize";
import bcrypt from "bcryptjs";
import { profils as seed } from "./data.js";

const dossier = fileURLToPath(new URL("../data", import.meta.url));
fs.mkdirSync(dossier, { recursive: true });

export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, { logging: false })
  : new Sequelize({ dialect: "sqlite", storage: `${dossier}/dev.sqlite`, logging: false });

export const User = sequelize.define("User", {
  email: { type: T.STRING, allowNull: false, unique: true },
  hash: { type: T.STRING, allowNull: false },
  role: { type: T.STRING, defaultValue: "membre" }
});

export const Profil = sequelize.define("Profil", {
  nom: { type: T.STRING, allowNull: false },
  metier: { type: T.STRING, defaultValue: "" },
  quartier: { type: T.STRING, defaultValue: "" },
  bio: { type: T.TEXT, defaultValue: "" },
  whatsapp: { type: T.STRING, defaultValue: "" },
  competences: { type: T.JSON, defaultValue: [] },
  experiences: { type: T.JSON, defaultValue: [] },
  photo: { type: T.TEXT, defaultValue: "" },
  realisations: { type: T.JSON, defaultValue: [] },
  // brouillon, publie, certifie, a_revoir, masque
  statut: { type: T.STRING, defaultValue: "brouillon" }
});

User.hasOne(Profil);
Profil.belongsTo(User);

export async function initDb() {
  await sequelize.sync();
  // Ajout des nouvelles colonnes sur une base existante
  const qi = sequelize.getQueryInterface();
  const cols = await qi.describeTable("Profils");
  if (!cols.photo) await qi.addColumn("Profils", "photo", { type: T.TEXT });
  if (!cols.realisations) await qi.addColumn("Profils", "realisations", { type: T.JSON });
  // Migration des anciens statuts (validation avant publication)
  await Profil.update({ statut: "certifie" }, { where: { statut: "valide" } });
  await Profil.update({ statut: "publie" }, { where: { statut: "en_attente" } });
  await Profil.update({ statut: "masque" }, { where: { statut: "refuse" } });
  if (!(await Profil.count())) {
    await Profil.bulkCreate(seed.map(({ id, ...p }, i) => ({ ...p, statut: i < 4 ? "certifie" : "publie" })));
  }
  if (!(await User.count({ where: { role: "admin" } }))) {
    const email = (process.env.ADMIN_EMAIL || "admin@temple.local").toLowerCase();
    const u = await User.create({ email, hash: await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin1234", 10), role: "admin" });
    await Profil.create({ nom: "Administrateur", UserId: u.id });
    console.log(`Compte administrateur créé : ${email}`);
  }
}

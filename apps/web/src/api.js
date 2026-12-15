import { reactive } from "vue";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function apiUrl(url) {
  if (/^(?:data:|https?:\/\/)/i.test(url)) return url;
  return API_BASE + (url.startsWith("/") ? url : "/" + url);
}

export const session = reactive({
  token: localStorage.getItem("token") || "",
  nom: localStorage.getItem("nom") || "",
  role: localStorage.getItem("role") || ""
});

export function connecter({ token, nom, role }) {
  Object.assign(session, { token, nom, role });
  localStorage.setItem("token", token);
  localStorage.setItem("nom", nom);
  localStorage.setItem("role", role);
}

export function deconnecter() {
  Object.assign(session, { token: "", nom: "", role: "" });
  ["token", "nom", "role"].forEach((k) => localStorage.removeItem(k));
}

export async function api(url, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (session.token) headers.Authorization = `Bearer ${session.token}`;
  const r = await fetch(apiUrl(url), { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && session.token) deconnecter();
  if (!r.ok) throw new Error(data.message || "Une erreur est survenue.");
  return data;
}

export const initiales = (nom) => nom.split(" ").map((m) => m[0]).slice(0, 2).join("").toUpperCase();

// Redimensionne une image côté navigateur et renvoie une image JPEG en base64.
export async function redimensionner(fichier, cote, carre = false, qualite = 0.82) {
  const bmp = await createImageBitmap(fichier);
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height, w, h;
  if (carre) {
    const m = Math.min(bmp.width, bmp.height);
    sx = (bmp.width - m) / 2; sy = (bmp.height - m) / 2; sw = m; sh = m; w = cote; h = cote;
  } else {
    const k = Math.min(1, cote / Math.max(bmp.width, bmp.height));
    w = Math.round(bmp.width * k); h = Math.round(bmp.height * k);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d").drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", qualite);
}
